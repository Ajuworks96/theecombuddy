import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { Pool } from "pg";

let pool: Pool | null = null;
function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString:
        process.env.DATABASE_URL ||
        "postgres://postgres:password@localhost:5432/medusa_ecom_buddy",
      max: 5,
    });
  }
  return pool;
}

async function resolveRazorpayCredentials(tenantId: string) {
  try {
    const db = getPool();
    const res = await db.query(
      "SELECT mode, key_id, key_secret, is_enabled FROM payment_gateway_credentials WHERE provider_id = 'razorpay' AND COALESCE(tenant_id, 'ten_flagship') = $1 AND is_enabled = true LIMIT 1",
      [tenantId]
    );
    if (res.rows.length > 0 && res.rows[0].key_id && res.rows[0].key_secret) {
      return {
        mode: res.rows[0].mode as "live" | "test",
        key_id: String(res.rows[0].key_id),
        key_secret: String(res.rows[0].key_secret),
      };
    }
  } catch {
    // Table may not exist yet, fallback to env
  }

  if (tenantId === "ten_flagship") {
    const envKey = process.env.RAZORPAY_KEY_ID || "";
    const envSecret = process.env.RAZORPAY_KEY_SECRET || "";
    if (envKey && envSecret && !envKey.includes("placeholder") && !envSecret.includes("placeholder")) {
      return {
        mode: envKey.startsWith("rzp_live_") ? ("live" as const) : ("test" as const),
        key_id: envKey,
        key_secret: envSecret,
      };
    }
  }
  return null;
}

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const tenantId = (req as any).store_tenant_id || "ten_flagship";
  const creds = await resolveRazorpayCredentials(tenantId);
  return res.status(200).json({
    configured: Boolean(creds),
    mode: creds?.mode || null,
    key_id: creds?.key_id || null,
  });
};

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const tenantId = (req as any).store_tenant_id || "ten_flagship";
    const body = (req.body || {}) as Record<string, any>;
    const cartId = String(body.cart_id || "").trim();

    if (!cartId) {
      return res.status(400).json({ message: "cart_id is required" });
    }

    const creds = await resolveRazorpayCredentials(tenantId);
    if (!creds) {
      return res.status(400).json({
        message:
          "Razorpay is not configured yet. Please enter your Razorpay Key ID & Key Secret in Merchant Dashboard → Settings → Payment Gateways.",
      });
    }

    const pubKey = String(req.headers["x-publishable-api-key"] || "");
    const port = process.env.PORT || "9000";
    const cartRes = await fetch(
      `http://127.0.0.1:${port}/store/carts/${encodeURIComponent(cartId)}`,
      {
        headers: {
          "Content-Type": "application/json",
          ...(pubKey ? { "x-publishable-api-key": pubKey } : {}),
        },
      }
    );

    if (!cartRes.ok) {
      return res.status(404).json({ message: "Shopping cart not found or expired." });
    }

    const cartJson = (await cartRes.json()) as any;
    const cart = cartJson.cart;
    if (!cart || !cart.total || Number(cart.total) <= 0) {
      return res.status(400).json({ message: "Cart total must be greater than zero." });
    }

    const currency = String(cart.currency_code || "inr").toUpperCase();
    const zeroDecimal = new Set(["JPY", "KRW", "VND", "CLP", "PYG"]);
    const amountSmallest = zeroDecimal.has(currency)
      ? Math.round(Number(cart.total))
      : Math.round(Number(cart.total) * 100);

    const authHeader = `Basic ${Buffer.from(`${creds.key_id}:${creds.key_secret}`).toString("base64")}`;
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountSmallest,
        currency,
        receipt: cartId.slice(-40),
        notes: {
          cart_id: cartId,
          customer_email: cart.email || "",
        },
      }),
    });

    const rzpJson = (await rzpRes.json().catch(() => ({}))) as any;
    if (!rzpRes.ok || !rzpJson.id) {
      return res.status(400).json({
        message:
          rzpJson?.error?.description ||
          `Failed to create Razorpay order (HTTP ${rzpRes.status})`,
      });
    }

    return res.status(200).json({
      razorpay_order_id: rzpJson.id,
      amount: rzpJson.amount,
      currency: rzpJson.currency,
      key_id: creds.key_id,
      mode: creds.mode,
      cart_total: cart.total,
    });
  } catch (err: any) {
    console.error("[store/razorpay/create-order] error:", err?.message || err);
    return res.status(500).json({ message: err?.message || "Failed to initialize Razorpay order" });
  }
};
