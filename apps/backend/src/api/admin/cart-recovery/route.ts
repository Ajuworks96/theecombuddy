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
    const tenantId = (req as any).tenant_id || "ten_flagship";
    const listRes = await db.query(
      `SELECT id, cart_id, email, phone, customer_name, currency, cart_total, checkout_url, status, channel, provider_response, created_at, updated_at
       FROM cart_recovery_events
       WHERE tenant_id = $1
       ORDER BY updated_at DESC
       LIMIT 50`,
      [tenantId]
    );
    return res.status(200).json({ events: listRes.rows });
  } catch (err: any) {
    return res.status(200).json({ events: [], notice: err?.message });
  }
};
