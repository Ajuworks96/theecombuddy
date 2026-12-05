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

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const handle = String((req.params as any)?.handle || "").trim().toLowerCase();
    if (!handle) {
      return res.status(400).json({ error: "Policy handle is required" });
    }

    const tenantId = (req as any).store_tenant_id || "ten_flagship";
    const db = getPool();
    const q = await db.query(
      "SELECT handle, title, content, updated_at FROM store_policies WHERE handle = $1 AND is_published = true AND COALESCE(tenant_id, 'ten_flagship') = $2 LIMIT 1",
      [handle, tenantId]
    );

    if (q.rows.length === 0) {
      return res.status(200).json({ policy: null });
    }

    const row = q.rows[0];
    return res.status(200).json({
      policy: {
        handle: row.handle,
        title: row.title,
        content: row.content,
        updated_at: new Date(row.updated_at).toISOString(),
      },
    });
  } catch (err: any) {
    console.warn("[store/policies] GET warning:", err?.message || err);
    return res.status(200).json({ policy: null });
  }
};
