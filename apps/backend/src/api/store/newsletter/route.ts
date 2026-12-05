import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import crypto from "crypto";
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

async function ensureNewsletterTable(): Promise<void> {
  if (schemaReady) return;
  const db = getPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id VARCHAR(64) PRIMARY KEY,
      tenant_id VARCHAR(64) NOT NULL DEFAULT 'ten_flagship',
      email VARCHAR(255) NOT NULL,
      consent BOOLEAN NOT NULL DEFAULT true,
      status VARCHAR(20) NOT NULL DEFAULT 'subscribed',
      source VARCHAR(50) DEFAULT 'storefront',
      unsubscribe_token VARCHAR(64) UNIQUE NOT NULL,
      subscribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      unsubscribed_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS tenant_id VARCHAR(64) NOT NULL DEFAULT 'ten_flagship';
    ALTER TABLE newsletter_subscribers DROP CONSTRAINT IF EXISTS newsletter_subscribers_email_key;
    CREATE UNIQUE INDEX IF NOT EXISTS newsletter_subscribers_tenant_email_idx ON newsletter_subscribers (tenant_id, email);
  `);
  schemaReady = true;
}

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureNewsletterTable();
    const db = getPool();
    const tenantId = (req as any).store_tenant_id || "ten_flagship";
    const body = (req.body || {}) as Record<string, any>;
    const { email, consent, source = "storefront" } = body;

    if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: "A valid email address is required" });
    }

    if (consent !== true) {
      return res.status(400).json({
        error: "Explicit subscriber consent is required to join store communications",
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await db.query(
      "SELECT id, status, unsubscribe_token FROM newsletter_subscribers WHERE email = $1 AND COALESCE(tenant_id, 'ten_flagship') = $2",
      [cleanEmail, tenantId]
    );

    if (existing.rows.length > 0) {
      const sub = existing.rows[0];
      if (sub.status === "subscribed") {
        return res.status(200).json({
          success: true,
          message: "You are already subscribed to store updates.",
          email: cleanEmail,
        });
      }

      await db.query(
        "UPDATE newsletter_subscribers SET status = 'subscribed', consent = true, unsubscribed_at = NULL, updated_at = NOW() WHERE id = $1",
        [sub.id]
      );
      return res.status(200).json({
        success: true,
        message: "Welcome back! Your subscription has been reactivated.",
        email: cleanEmail,
      });
    }

    const id = `sub_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
    const unsubscribeToken = crypto.randomBytes(24).toString("hex");

    await db.query(
      `INSERT INTO newsletter_subscribers (id, tenant_id, email, consent, status, source, unsubscribe_token, subscribed_at, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'subscribed', $5, $6, NOW(), NOW(), NOW())`,
      [id, tenantId, cleanEmail, true, String(source || "storefront").slice(0, 50), unsubscribeToken]
    );

    return res.status(201).json({
      success: true,
      message: "Thank you for subscribing! Your email has been added to our updates list.",
      email: cleanEmail,
    });
  } catch (err: any) {
    console.error("[store/newsletter] POST error:", err?.message || err);
    return res.status(500).json({ error: "Failed to process newsletter subscription" });
  }
};

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureNewsletterTable();
    const token = String((req.query as any)?.token || "").trim();
    if (!token) {
      return res.status(400).json({ error: "Unsubscribe token is required" });
    }

    const db = getPool();
    const result = await db.query(
      "UPDATE newsletter_subscribers SET status = 'unsubscribed', unsubscribed_at = NOW(), updated_at = NOW() WHERE unsubscribe_token = $1 RETURNING email",
      [token]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Invalid or expired unsubscribe token" });
    }

    return res.status(200).json({
      success: true,
      message: "You have been successfully unsubscribed from store communications.",
      email: result.rows[0].email,
    });
  } catch (err: any) {
    console.error("[store/newsletter] GET error:", err?.message || err);
    return res.status(500).json({ error: "Failed to process unsubscribe request" });
  }
};
