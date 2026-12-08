import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import crypto from "crypto";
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

function verifyHmacHex(raw: string, sig: string, secret: string): boolean {
  if (!sig || !secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex");
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function verifyStripeSig(raw: string, header: string, secret: string): boolean {
  if (!header || !secret) return false;
  const parts = header.split(",").reduce<Record<string, string>>((acc, item) => {
    const [k, v] = item.trim().split("=");
    if (k && v) acc[k] = v;
    return acc;
  }, {});
  if (!parts.t || !parts.v1) return false;
  return verifyHmacHex(`${parts.t}.${raw}`, parts.v1, secret);
}

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const db = getPool();
  const rawBody =
    typeof (req as any).rawBody === "string"
      ? (req as any).rawBody
      : JSON.stringify(req.body || {});
  const body = (req.body || {}) as Record<string, any>;

  const rzpSig = String(req.headers["x-razorpay-signature"] || "");
  const stripeSig = String(req.headers["stripe-signature"] || "");

  try {
    // 1. Handle Stripe SaaS Subscription Webhooks
    if (stripeSig || String(body?.type || "").startsWith("checkout.session.") || String(body?.type || "").startsWith("invoice.")) {
      const secret = String(process.env.STRIPE_WEBHOOK_SECRET || "").trim();
      if (secret && !verifyStripeSig(rawBody, stripeSig, secret)) {
        return res.status(401).json({ message: "Invalid Stripe subscription webhook signature" });
      }

      const evtType = String(body.type || "");
      const obj = body?.data?.object || {};
      const meta = obj?.metadata || obj?.subscription_details?.metadata || {};
      const tenantId = String(meta?.tenant_id || "").trim();
      const planId = String(meta?.plan_id || "growth").trim().toLowerCase();

      if (tenantId && (evtType === "checkout.session.completed" || evtType === "invoice.paid")) {
        const planRes = await db.query("SELECT * FROM saas_plans WHERE id = $1 LIMIT 1", [planId]);
        const plan = planRes.rows[0];
        if (plan) {
          await db.query(
            `UPDATE saas_tenants
             SET plan_id = $1,
                 product_limit = $2,
                 monthly_price_inr = $3,
                 subscription_status = 'active',
                 current_period_end = NOW() + INTERVAL '30 days',
                 updated_at = NOW()
             WHERE id = $4`,
            [plan.id, plan.product_limit, plan.monthly_price_inr, tenantId]
          );
          const invRef = String(obj.payment_intent || obj.id || `stripe_${Date.now()}`);
          await db.query(
            `INSERT INTO saas_platform_invoices
              (id, tenant_id, plan_id, amount_inr, currency, payment_ref, status, period_start, period_end, created_at)
             VALUES ($1, $2, $3, $4, 'USD', $5, 'paid', NOW(), NOW() + INTERVAL '30 days', NOW())
             ON CONFLICT DO NOTHING`,
            [`inv_${crypto.randomBytes(6).toString("hex")}`, tenantId, plan.id, plan.monthly_price_usd || plan.monthly_price_inr, invRef]
          );
        }
      } else if (tenantId && evtType === "invoice.payment_failed") {
        await db.query(
          "UPDATE saas_tenants SET subscription_status = 'past_due', updated_at = NOW() WHERE id = $1",
          [tenantId]
        );
      }

      return res.status(200).json({ received: true, provider: "stripe" });
    }

    // 2. Handle Razorpay SaaS Subscription / Payment Webhooks
    const rzpSecret = String(process.env.PLATFORM_RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_WEBHOOK_SECRET || "").trim();
    if (rzpSecret && rzpSig && !verifyHmacHex(rawBody, rzpSig, rzpSecret)) {
      return res.status(401).json({ message: "Invalid Razorpay subscription webhook signature" });
    }

    const evt = String(body.event || "");
    const payEntity = body?.payload?.payment?.entity || body?.payload?.subscription?.entity || {};
    const notes = payEntity?.notes || {};
    const tenantId = String(notes?.tenant_id || "").trim();
    const planId = String(notes?.plan_id || "growth").trim().toLowerCase();

    if (tenantId && (evt === "payment.captured" || evt === "subscription.charged" || evt === "subscription.activated")) {
      const planRes = await db.query("SELECT * FROM saas_plans WHERE id = $1 LIMIT 1", [planId]);
      const plan = planRes.rows[0];
      if (plan) {
        await db.query(
          `UPDATE saas_tenants
           SET plan_id = $1,
               product_limit = $2,
               monthly_price_inr = $3,
               subscription_status = 'active',
               current_period_end = NOW() + INTERVAL '30 days',
               updated_at = NOW()
           WHERE id = $4`,
          [plan.id, plan.product_limit, plan.monthly_price_inr, tenantId]
        );
        await db.query(
          `INSERT INTO saas_platform_invoices
            (id, tenant_id, plan_id, amount_inr, currency, payment_ref, status, period_start, period_end, created_at)
           VALUES ($1, $2, $3, $4, 'INR', $5, 'paid', NOW(), NOW() + INTERVAL '30 days', NOW())
           ON CONFLICT DO NOTHING`,
          [`inv_${crypto.randomBytes(6).toString("hex")}`, tenantId, plan.id, plan.monthly_price_inr, String(payEntity.id || `rzp_${Date.now()}`)]
        );
      }
    }

    return res.status(200).json({ received: true, provider: "razorpay" });
  } catch (err: any) {
    console.error("[saas/webhook] error:", err?.message || err);
    return res.status(500).json({ message: "Failed to process subscription webhook" });
  }
};
