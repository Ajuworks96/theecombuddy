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

function maskSecret(val?: string | null): string | null {
  if (!val) return null;
  const s = String(val).trim();
  if (s.length <= 8) return "••••••••";
  return `${s.slice(0, 6)}••••${s.slice(-4)}`;
}

async function assertSuperAdmin(req: MedusaRequest, db: Pool): Promise<{ ok: boolean; userId?: string }> {
  const userId = (req as any).auth_context?.actor_id;
  if (!userId) return { ok: false };

  const middlewareRole = (req as any).tenant_role;
  if (middlewareRole === "super_admin") {
    return { ok: true, userId };
  }

  const res = await db.query("SELECT role FROM saas_tenant_users WHERE user_id = $1 LIMIT 1", [userId]);
  if (res.rows.length > 0) {
    return { ok: res.rows[0].role === "super_admin", userId };
  }

  // Flagship unmapped Medusa owner fallback is super_admin
  return { ok: true, userId };
}

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const db = getPool();
    const auth = await assertSuperAdmin(req, db);
    if (!auth.ok) {
      return res.status(403).json({ message: "Forbidden: Super Admin privileges required." });
    }

    const [tenantsRes, productCountsRes, orderCountsRes, invoicesRes, plansRes, settingsRes] =
      await Promise.all([
        db.query(
          `SELECT t.*, p.name AS plan_name
           FROM saas_tenants t
           LEFT JOIN saas_plans p ON p.id = t.plan_id
           ORDER BY t.created_at DESC`
        ),
        db.query(
          `SELECT psc.sales_channel_id, COUNT(DISTINCT psc.product_id)::int AS cnt
           FROM product_sales_channel psc
           JOIN product p ON p.id = psc.product_id
           WHERE p.deleted_at IS NULL
           GROUP BY psc.sales_channel_id`
        ),
        db.query(
          `SELECT sales_channel_id, COUNT(*)::int AS cnt
           FROM public."order"
           WHERE deleted_at IS NULL AND sales_channel_id IS NOT NULL
           GROUP BY sales_channel_id`
        ),
        db.query(
          `SELECT i.*, t.store_name, t.slug
           FROM saas_platform_invoices i
           LEFT JOIN saas_tenants t ON t.id = i.tenant_id
           ORDER BY i.created_at DESC
           LIMIT 50`
        ),
        db.query("SELECT * FROM saas_plans ORDER BY sort_order ASC"),
        db.query("SELECT config, updated_at FROM saas_platform_settings WHERE id = 'primary' LIMIT 1"),
      ]);

    const pMap = new Map<string, number>();
    for (const r of productCountsRes.rows) {
      pMap.set(r.sales_channel_id, Number(r.cnt || 0));
    }
    const oMap = new Map<string, number>();
    for (const r of orderCountsRes.rows) {
      oMap.set(r.sales_channel_id, Number(r.cnt || 0));
    }

    let activeTenants = 0;
    let trialingTenants = 0;
    let suspendedTenants = 0;
    let mrrInr = 0;
    let totalProducts = 0;
    let totalOrders = 0;

    const tenants = tenantsRes.rows.map((t: any) => {
      const productsCount = pMap.get(t.sales_channel_id) || 0;
      const ordersCount = oMap.get(t.sales_channel_id) || 0;
      totalProducts += productsCount;
      totalOrders += ordersCount;

      if (t.subscription_status === "active") {
        activeTenants++;
        mrrInr += Number(t.monthly_price_inr || 0);
      } else if (t.subscription_status === "trialing") {
        trialingTenants++;
      } else if (t.subscription_status === "suspended") {
        suspendedTenants++;
      }

      return {
        ...t,
        products_count: productsCount,
        orders_count: ordersCount,
      };
    });

    const totalRevenueInr = invoicesRes.rows
      .filter((i: any) => i.status === "paid")
      .reduce((acc: number, i: any) => acc + Number(i.amount_inr || 0), 0);

    const cfg = settingsRes.rows[0]?.config || {};
    const dbKeyId = cfg.razorpay_key_id ? String(cfg.razorpay_key_id) : null;
    const dbKeySecret = cfg.razorpay_key_secret ? String(cfg.razorpay_key_secret) : null;
    const envKeyId = (process.env.PLATFORM_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || "").trim() || null;
    const effectiveKeyId = dbKeyId || envKeyId;

    return res.status(200).json({
      kpis: {
        total_tenants: tenants.length,
        active_tenants: activeTenants,
        trialing_tenants: trialingTenants,
        suspended_tenants: suspendedTenants,
        mrr_inr: mrrInr,
        total_revenue_inr: totalRevenueInr,
        total_platform_orders: totalOrders,
        total_platform_products: totalProducts,
      },
      tenants,
      invoices: invoicesRes.rows,
      plans: plansRes.rows,
      platform_razorpay: {
        configured: Boolean(effectiveKeyId),
        source: dbKeyId ? "platform_settings" : envKeyId ? "environment" : "none",
        mode: effectiveKeyId?.startsWith("rzp_live_") ? "live" : effectiveKeyId ? "test" : "unconfigured",
        key_id_masked: maskSecret(effectiveKeyId),
        key_secret_masked: maskSecret(dbKeySecret || process.env.PLATFORM_RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_SECRET || null),
        updated_at: settingsRes.rows[0]?.updated_at || null,
      },
    });
  } catch (err: any) {
    console.error("[admin/saas/super-admin] GET error:", err?.message || err);
    return res.status(500).json({ message: "Failed to load Super Admin dashboard" });
  }
};

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const db = getPool();
    const auth = await assertSuperAdmin(req, db);
    if (!auth.ok) {
      return res.status(403).json({ message: "Forbidden: Super Admin privileges required." });
    }

    const body = (req.body || {}) as Record<string, any>;
    const action = String(body.action || "").trim();

    if (action === "update_tenant") {
      const tenantId = String(body.tenant_id || "").trim();
      if (!tenantId) {
        return res.status(400).json({ message: "Missing tenant_id." });
      }

      const nextStatus = body.subscription_status ? String(body.subscription_status).trim() : null;
      const nextPlanId = body.plan_id ? String(body.plan_id).trim().toLowerCase() : null;

      if (tenantId === "ten_flagship" && nextStatus === "suspended") {
        return res.status(400).json({ message: "Cannot suspend the primary flagship tenant." });
      }

      if (nextStatus && !["active", "trialing", "suspended", "past_due"].includes(nextStatus)) {
        return res.status(400).json({ message: "Invalid subscription_status value." });
      }

      let planOverride: { product_limit?: number; monthly_price_inr?: number } = {};
      if (nextPlanId) {
        const pRes = await db.query("SELECT * FROM saas_plans WHERE id = $1 LIMIT 1", [nextPlanId]);
        if (pRes.rows.length === 0) {
          return res.status(400).json({ message: "Invalid plan_id specified." });
        }
        planOverride = {
          product_limit: Number(pRes.rows[0].product_limit),
          monthly_price_inr: Number(pRes.rows[0].monthly_price_inr),
        };
      }

      const updates: string[] = [];
      const values: any[] = [];

      if (nextStatus) {
        values.push(nextStatus);
        updates.push(`subscription_status = $${values.length}`);
      }
      if (nextPlanId) {
        values.push(nextPlanId);
        updates.push(`plan_id = $${values.length}`);
        values.push(planOverride.product_limit);
        updates.push(`product_limit = $${values.length}`);
        values.push(planOverride.monthly_price_inr);
        updates.push(`monthly_price_inr = $${values.length}`);
      }

      if (updates.length === 0) {
        return res.status(400).json({ message: "No fields provided to update." });
      }

      updates.push("updated_at = NOW()");
      values.push(tenantId);

      const updated = await db.query(
        `UPDATE saas_tenants SET ${updates.join(", ")} WHERE id = $${values.length} RETURNING *`,
        values
      );
      if (updated.rows.length === 0) {
        return res.status(404).json({ message: "Tenant not found." });
      }

      return res.status(200).json({
        success: true,
        message: `Updated ${updated.rows[0].store_name}`,
        tenant: updated.rows[0],
      });
    }

    if (action === "save_platform_razorpay") {
      const keyId = String(body.key_id || "").trim();
      const keySecret = String(body.key_secret || "").trim();

      if (!keyId.startsWith("rzp_") || !keySecret) {
        return res.status(400).json({
          message: "Provide a valid Razorpay Key ID (starting with rzp_) and Key Secret.",
        });
      }

      // Live ping check against Razorpay API
      const authHeader = "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const verifyResp = await fetch("https://api.razorpay.com/v1/orders?count=1", {
        method: "GET",
        headers: { Authorization: authHeader },
      });

      if (!verifyResp.ok) {
        return res.status(400).json({
          message: `Razorpay credential verification failed (HTTP ${verifyResp.status}). Double-check Key ID and Key Secret.`,
        });
      }

      const config = {
        razorpay_key_id: keyId,
        razorpay_key_secret: keySecret,
        verified_at: new Date().toISOString(),
      };

      await db.query(
        `INSERT INTO saas_platform_settings (id, config, updated_at)
         VALUES ('primary', $1::jsonb, NOW())
         ON CONFLICT (id) DO UPDATE SET config = $1::jsonb, updated_at = NOW()`,
        [JSON.stringify(config)]
      );

      return res.status(200).json({
        success: true,
        message: "Platform Razorpay billing credentials verified & saved.",
        platform_razorpay: {
          configured: true,
          source: "platform_settings",
          mode: keyId.startsWith("rzp_live_") ? "live" : "test",
          key_id_masked: maskSecret(keyId),
          key_secret_masked: maskSecret(keySecret),
        },
      });
    }

    return res.status(400).json({ message: "Unsupported action." });
  } catch (err: any) {
    console.error("[admin/saas/super-admin] POST error:", err?.message || err);
    return res.status(500).json({ message: "Failed to process Super Admin operation" });
  }
};
