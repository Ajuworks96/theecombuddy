import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { Pool } from "pg";
import crypto from "crypto";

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
  } catch {}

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

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const tenantId = (req as any).store_tenant_id || "ten_flagship";
    const body = (req.body || {}) as Record<string, any>;
    const cartId = String(body.cart_id || "").trim();
    const razorpayOrderId = String(body.razorpay_order_id || "").trim();
    const razorpayPaymentId = String(body.razorpay_payment_id || "").trim();
    const razorpaySignature = String(body.razorpay_signature || "").trim();

    if (!cartId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({
        message: "Missing required Razorpay verification fields.",
      });
    }

    const creds = await resolveRazorpayCredentials(tenantId);
    if (!creds) {
      return res.status(400).json({
        message: "Razorpay gateway credentials are not active on this server.",
      });
    }

    // 1. Cryptographic HMAC-SHA256 signature verification
    const expectedSig = crypto
      .createHmac("sha256", creds.key_secret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");

    const bufA = Buffer.from(expectedSig, "utf8");
    const bufB = Buffer.from(razorpaySignature, "utf8");
    const sigValid = bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);

    if (!sigValid) {
      return res.status(400).json({
        message: "Cryptographic Razorpay payment signature verification failed.",
      });
    }

    // 2. Verify live payment status directly with Razorpay REST API
    const authHeader = `Basic ${Buffer.from(`${creds.key_id}:${creds.key_secret}`).toString("base64")}`;
    const payRes = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpayPaymentId)}`, {
      method: "GET",
      headers: { Authorization: authHeader },
    });

    const payment = (await payRes.json().catch(() => ({}))) as any;
    if (!payRes.ok || !payment.id) {
      return res.status(400).json({
        message: payment?.error?.description || "Unable to verify payment status with Razorpay.",
      });
    }

    if (payment.order_id && payment.order_id !== razorpayOrderId) {
      return res.status(400).json({
        message: "Razorpay payment order ID mismatch.",
      });
    }

    // Auto-capture if payment is authorized but not yet captured
    let finalStatus = payment.status;
    if (payment.status === "authorized") {
      const capRes = await fetch(
        `https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpayPaymentId)}/capture`,
        {
          method: "POST",
          headers: {
            Authorization: authHeader,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: payment.amount,
            currency: payment.currency,
          }),
        }
      );
      if (capRes.ok) {
        const capJson = (await capRes.json().catch(() => ({}))) as any;
        finalStatus = capJson.status || "captured";
      }
    }

    if (finalStatus !== "captured" && finalStatus !== "authorized") {
      return res.status(400).json({
        message: `Payment was not successful (status: ${finalStatus}).`,
      });
    }

    // 3. Record durable payment audit event in PostgreSQL inbox
    try {
      const db = getPool();
      await db.query(
        `INSERT INTO payment_event_inbox (id, tenant_id, provider_id, event_id, event_type, entity_id, status, payload, received_at, processed_at)
         VALUES ($1, $2, 'razorpay', $3, 'payment.verified', $4, 'completed', $5::jsonb, NOW(), NOW())
         ON CONFLICT (id) DO NOTHING`,
        [
          `evt_rzp_${razorpayPaymentId}`,
          tenantId,
          razorpayPaymentId,
          cartId,
          JSON.stringify({
            cart_id: cartId,
            razorpay_order_id: razorpayOrderId,
            razorpay_payment_id: razorpayPaymentId,
            amount: payment.amount,
            currency: payment.currency,
            method: payment.method,
            status: finalStatus,
          }),
        ]
      );
    } catch {
      // Non-fatal if inbox schema differs
    }

    return res.status(200).json({
      verified: true,
      razorpay_payment_id: razorpayPaymentId,
      razorpay_order_id: razorpayOrderId,
      status: finalStatus,
      method: payment.method || "online",
    });
  } catch (err: any) {
    console.error("[store/razorpay/verify] error:", err?.message || err);
    return res.status(500).json({ message: err?.message || "Payment verification error" });
  }
};

