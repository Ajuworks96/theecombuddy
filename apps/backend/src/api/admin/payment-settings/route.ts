import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { Pool } from "pg";

let pool: Pool | null = null;
let schemaReady = false;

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

async function ensurePaymentTables(): Promise<void> {
  if (schemaReady) return;
  const db = getPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS payment_gateway_credentials (
      provider_id VARCHAR(64) NOT NULL,
      tenant_id VARCHAR(64) NOT NULL DEFAULT 'ten_flagship',
      mode VARCHAR(20) NOT NULL DEFAULT 'test',
      key_id VARCHAR(255) NOT NULL DEFAULT '',
      key_secret VARCHAR(255) NOT NULL DEFAULT '',
      webhook_secret VARCHAR(255) NOT NULL DEFAULT '',
      is_enabled BOOLEAN NOT NULL DEFAULT false,
      status VARCHAR(40) NOT NULL DEFAULT 'not_configured',
      last_verified_at TIMESTAMPTZ,
      verification_error TEXT,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (tenant_id, provider_id)
    );
    ALTER TABLE payment_gateway_credentials ADD COLUMN IF NOT EXISTS tenant_id VARCHAR(64) NOT NULL DEFAULT 'ten_flagship';
  `);
  schemaReady = true;
}

async function getStoredRazorpay(db: Pool, tenantId: string) {
  const res = await db.query(
    "SELECT provider_id, mode, key_id, key_secret, webhook_secret, is_enabled, status, last_verified_at, verification_error FROM payment_gateway_credentials WHERE provider_id = 'razorpay' AND COALESCE(tenant_id, 'ten_flagship') = $1 LIMIT 1",
    [tenantId]
  );
  if (res.rows.length > 0 && res.rows[0].key_id && res.rows[0].key_secret) {
    return res.rows[0];
  }
  if (tenantId === "ten_flagship") {
    const envKey = process.env.RAZORPAY_KEY_ID || "";
    const envSecret = process.env.RAZORPAY_KEY_SECRET || "";
    if (envKey && envSecret && !envKey.includes("placeholder") && !envSecret.includes("placeholder")) {
      const mode = envKey.startsWith("rzp_live_") ? "live" : "test";
      return {
        provider_id: "razorpay",
        mode,
        key_id: envKey,
        key_secret: envSecret,
        webhook_secret: process.env.RAZORPAY_WEBHOOK_SECRET || "",
        is_enabled: true,
        status: mode === "live" ? "live_verified" : "sandbox_verified",
        last_verified_at: null,
        verification_error: null,
      };
    }
  }
  return null;
}

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensurePaymentTables();
    const db = getPool();
    const tenantId = (req as any).tenant_id || "ten_flagship";

    const rzp = await getStoredRazorpay(db, tenantId);

    const inboxCounts: Record<string, number> = {
      received: 0,
      processing: 0,
      completed: 0,
      failed: 0,
    };
    let recentEvents: any[] = [];
    try {
      const inboxRes = await db.query(
        "SELECT status, COUNT(*)::int as count FROM payment_event_inbox WHERE COALESCE(tenant_id, 'ten_flagship') = $1 GROUP BY status",
        [tenantId]
      );
      for (const r of inboxRes.rows) {
        inboxCounts[r.status] = r.count;
      }
      const evRes = await db.query(
        "SELECT id, provider_id, event_id, event_type, entity_id, status, received_at, processed_at, last_error FROM payment_event_inbox WHERE COALESCE(tenant_id, 'ten_flagship') = $1 ORDER BY received_at DESC LIMIT 15",
        [tenantId]
      );
      recentEvents = evRes.rows;
    } catch {
      // Table may not exist yet
    }

    const gateways = [
      {
        id: "razorpay",
        name: "Razorpay Payments",
        provider_id: "pp_razorpay_razorpay",
        environment: rzp?.mode === "live" ? "live" : "sandbox",
        status: rzp?.is_enabled
          ? rzp.status || (rzp.mode === "live" ? "live_verified" : "sandbox_verified")
          : "not_configured",
        key_id_masked: rzp?.key_id
          ? `${rzp.key_id.slice(0, 12)}******`
          : null,
        has_webhook_secret: Boolean(rzp?.webhook_secret),
        is_enabled: Boolean(rzp?.is_enabled),
        last_verified_at: rzp?.last_verified_at || null,
        supported_currencies: ["INR", "USD", "AED", "GBP", "EUR"],
        notes:
          "Genuine Razorpay Checkout for UPI, Cards, NetBanking & International Multi-Currency orders.",
      },
      {
        id: "cod",
        name: "Cash on Delivery (COD)",
        provider_id: "pp_system_default",
        environment: "production",
        status: "live_verified",
        key_id_masked: "Built-in Post-Purchase Flow",
        is_enabled: true,
        supported_currencies: ["INR"],
        notes:
          "Active for domestic deliveries across India (INR). Confirmed upon order dispatch.",
      },
    ];

    return res.status(200).json({
      gateways,
      reconciliation: {
        total_inbox: Object.values(inboxCounts).reduce((a, b) => a + b, 0),
        pending: (inboxCounts.received || 0) + (inboxCounts.processing || 0),
        completed: inboxCounts.completed || 0,
        failed: inboxCounts.failed || 0,
      },
      events: recentEvents,
    });
  } catch (err: any) {
    console.error("[admin/payment-settings] GET error:", err?.message || err);
    return res.status(500).json({ message: "Failed to load payment gateway settings" });
  }
};

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensurePaymentTables();
    const db = getPool();
    const body = (req.body || {}) as Record<string, any>;

    const keyId = String(body.key_id || "").trim();
    const keySecret = String(body.key_secret || "").trim();
    const webhookSecret = String(body.webhook_secret || "").trim();
    const requestedMode = body.mode === "live" ? "live" : "test";

    if (!keyId || !keySecret) {
      return res.status(400).json({
        message: "Both Razorpay Key ID and Key Secret are required.",
      });
    }

    if (!keyId.startsWith("rzp_live_") && !keyId.startsWith("rzp_test_")) {
      return res.status(400).json({
        message: "Invalid Razorpay Key ID format. Must start with rzp_live_ or rzp_test_.",
      });
    }

    const detectedMode = keyId.startsWith("rzp_live_") ? "live" : "test";
    if (requestedMode === "live" && detectedMode !== "live") {
      return res.status(400).json({
        message: "Live mode requires a live key starting with rzp_live_.",
      });
    }

    // Live cryptographic authentication probe directly against Razorpay REST API
    const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
    let verifyRes: Response;
    try {
      verifyRes = await fetch("https://api.razorpay.com/v1/orders?count=1", {
        method: "GET",
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/json",
        },
      });
    } catch (netErr: any) {
      return res.status(502).json({
        message: `Could not reach Razorpay API for verification: ${netErr.message}`,
      });
    }

    if (!verifyRes.ok) {
      const errJson = (await verifyRes.json().catch(() => ({}))) as any;
      const errDesc =
        errJson?.error?.description ||
        `Razorpay rejected credentials (HTTP ${verifyRes.status}). Please double-check your Key ID and Key Secret.`;
      return res.status(400).json({ message: errDesc });
    }

    const verifiedStatus = detectedMode === "live" ? "live_verified" : "sandbox_verified";
    const tenantId = (req as any).tenant_id || "ten_flagship";

    await db.query(
      `INSERT INTO payment_gateway_credentials
        (tenant_id, provider_id, mode, key_id, key_secret, webhook_secret, is_enabled, status, last_verified_at, verification_error, updated_at)
       VALUES ($1, 'razorpay', $2, $3, $4, $5, true, $6, NOW(), NULL, NOW())
       ON CONFLICT (tenant_id, provider_id) DO UPDATE SET
         mode = EXCLUDED.mode,
         key_id = EXCLUDED.key_id,
         key_secret = EXCLUDED.key_secret,
         webhook_secret = EXCLUDED.webhook_secret,
         is_enabled = true,
         status = EXCLUDED.status,
         last_verified_at = NOW(),
         verification_error = NULL,
         updated_at = NOW()`,
      [tenantId, detectedMode, keyId, keySecret, webhookSecret, verifiedStatus]
    );

    return res.status(200).json({
      success: true,
      mode: detectedMode,
      status: verifiedStatus,
      key_id_masked: `${keyId.slice(0, 12)}******`,
      message:
        detectedMode === "live"
          ? "Razorpay LIVE credentials verified against api.razorpay.com and activated for checkout!"
          : "Razorpay Test/Sandbox credentials verified against api.razorpay.com and activated for checkout!",
    });
  } catch (err: any) {
    console.error("[admin/payment-settings] POST error:", err?.message || err);
    return res.status(500).json({ message: "Failed to save Razorpay credentials" });
  }
};

