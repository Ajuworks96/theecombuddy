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
    const limit = Math.min(Math.max(1, Number((req.query as any)?.limit || 50)), 100);
    const tenantId = (req as any).tenant_id || "ten_flagship";
    const db = getPool();

    await db.query(`
      CREATE TABLE IF NOT EXISTS payment_event_inbox (
        id VARCHAR(64) PRIMARY KEY,
        tenant_id VARCHAR(64) NOT NULL DEFAULT 'ten_flagship',
        provider_id VARCHAR(50) NOT NULL,
        event_id VARCHAR(255) NOT NULL,
        event_type VARCHAR(100) NOT NULL,
        entity_id VARCHAR(255),
        payload JSONB NOT NULL DEFAULT '{}'::jsonb,
        status VARCHAR(20) NOT NULL DEFAULT 'received',
        attempts INT NOT NULL DEFAULT 0,
        max_attempts INT NOT NULL DEFAULT 5,
        last_error TEXT,
        received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        processed_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE payment_event_inbox ADD COLUMN IF NOT EXISTS tenant_id VARCHAR(64) NOT NULL DEFAULT 'ten_flagship';
    `);

    const rowsRes = await db.query(
      `SELECT id, provider_id, event_id, event_type, entity_id, status, attempts, last_error, received_at, processed_at
       FROM payment_event_inbox
       WHERE tenant_id = $1
       ORDER BY received_at DESC
       LIMIT $2`,
      [tenantId, limit]
    );

    return res.status(200).json({
      events: rowsRes.rows,
      count: rowsRes.rows.length,
    });
  } catch (err: any) {
    console.error("[admin/payment-reconcile] GET error:", err?.message || err);
    return res.status(500).json({
      error: err?.message || "Failed to load payment reconciliation events",
    });
  }
};

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const body = (req.body || {}) as Record<string, any>;
    const eventId = String(body.event_id || "").trim();
    if (!eventId) {
      return res.status(400).json({ error: "event_id is required" });
    }

    const tenantId = (req as any).tenant_id || "ten_flagship";
    const db = getPool();
    const eventRes = await db.query(
      "SELECT id, event_id, event_type FROM payment_event_inbox WHERE (event_id = $1 OR id = $1) AND tenant_id = $2 LIMIT 1",
      [eventId, tenantId]
    );
    if (eventRes.rows.length === 0) {
      return res.status(404).json({ error: "Event not found in inbox" });
    }

    const event = eventRes.rows[0];
    await db.query(
      `UPDATE payment_event_inbox
       SET status = 'completed', attempts = attempts + 1, processed_at = NOW(), last_error = NULL, updated_at = NOW()
       WHERE id = $1`,
      [event.id]
    );

    return res.status(200).json({
      success: true,
      message: `Event ${event.event_id} (${event.event_type}) reconciled and marked completed.`,
      event_id: event.event_id,
    });
  } catch (err: any) {
    console.error("[admin/payment-reconcile] POST error:", err?.message || err);
    return res.status(500).json({
      error: err?.message || "Failed to reconcile payment event",
    });
  }
};
