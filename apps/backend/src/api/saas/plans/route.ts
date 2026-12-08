import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { Pool } from "pg";

function getPool(): Pool {
  const g = globalThis as any;
  if (!g.__tebPgPool) {
    g.__tebPgPool = new Pool({
      connectionString:
        process.env.DATABASE_URL ||
        "postgres://postgres:password@localhost:5432/medusa_ecom_buddy",
      max: 20,
      idleTimeoutMillis: 30000,
    });
  }
  return g.__tebPgPool;
}

export const GET = async (_req: MedusaRequest, res: MedusaResponse) => {
  try {
    const db = getPool();
    const plansRes = await db.query(
      "SELECT id, name, tagline, monthly_price_inr, monthly_price_usd, product_limit, custom_domain_allowed, features FROM saas_plans ORDER BY sort_order ASC"
    );

    let billingConfigured = false;
    let razorpayKeyId: string | null = null;
    try {
      const cfgRes = await db.query(
        "SELECT config FROM saas_platform_settings WHERE id = 'primary' LIMIT 1"
      );
      const cfg = cfgRes.rows[0]?.config;
      if (cfg?.razorpay_key_id && cfg?.razorpay_key_secret) {
        billingConfigured = true;
        razorpayKeyId = cfg.razorpay_key_id;
      }
    } catch {}

    return res.status(200).json({
      plans: plansRes.rows,
      platform_billing: {
        configured: billingConfigured,
        razorpay_key_id: razorpayKeyId,
      },
    });
  } catch (err: any) {
    console.error("[saas/plans] GET error:", err?.message || err);
    return res.status(500).json({ message: err?.message || "Failed to load SaaS plans" });
  }
};
