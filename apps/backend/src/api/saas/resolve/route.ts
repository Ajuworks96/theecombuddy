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

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const db = getPool();
    const slug = String((req.query as any)?.slug || "").trim().toLowerCase();
    const rawHost = String((req.query as any)?.host || "").trim().toLowerCase().split(":")[0];
    const pk = String((req.query as any)?.pk || "").trim();

    let row: any = null;

    if (slug) {
      const q = await db.query(
        "SELECT id, slug, store_name, publishable_api_key, sales_channel_id, custom_domain, plan_id, subscription_status, trial_ends_at FROM saas_tenants WHERE slug = $1 OR id = $1 LIMIT 1",
        [slug]
      );
      row = q.rows[0] || null;
    } else if (rawHost) {
      // 1. Exact custom domain match (or without www.)
      const noWww = rawHost.replace(/^www\./, "");
      const q = await db.query(
        "SELECT id, slug, store_name, publishable_api_key, sales_channel_id, custom_domain, plan_id, subscription_status, trial_ends_at FROM saas_tenants WHERE LOWER(custom_domain) IN ($1, $2) LIMIT 1",
        [rawHost, noWww]
      );
      row = q.rows[0] || null;

      // 2. Wildcard subdomain match (<slug>.theecombuddy.com)
      if (!row && rawHost.endsWith(".theecombuddy.com")) {
        const sub = rawHost.replace(/\.theecombuddy\.com$/, "");
        if (sub && sub !== "www" && sub !== "api" && sub !== "admin") {
          const sq = await db.query(
            "SELECT id, slug, store_name, publishable_api_key, sales_channel_id, custom_domain, plan_id, subscription_status, trial_ends_at FROM saas_tenants WHERE slug = $1 LIMIT 1",
            [sub]
          );
          row = sq.rows[0] || null;
        }
      }
    } else if (pk) {
      const q = await db.query(
        "SELECT id, slug, store_name, publishable_api_key, sales_channel_id, custom_domain, plan_id, subscription_status, trial_ends_at FROM saas_tenants WHERE publishable_api_key = $1 LIMIT 1",
        [pk]
      );
      row = q.rows[0] || null;
    }

    if (!row && !slug) {
      // Default to flagship store on root platform host
      const fl = await db.query(
        "SELECT id, slug, store_name, publishable_api_key, sales_channel_id, custom_domain, plan_id, subscription_status, trial_ends_at FROM saas_tenants WHERE id = 'ten_flagship' LIMIT 1"
      );
      row = fl.rows[0] || null;
    }

    if (!row) {
      return res.status(404).json({ tenant: null, message: "Store not found" });
    }

    return res.status(200).json({ tenant: row });
  } catch (err: any) {
    console.error("[saas/resolve] GET error:", err?.message || err);
    return res.status(500).json({ tenant: null, message: "Failed to resolve tenant" });
  }
};
