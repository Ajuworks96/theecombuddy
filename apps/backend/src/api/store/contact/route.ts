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

async function ensureContactTable(): Promise<void> {
  if (schemaReady) return;
  const db = getPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS contact_submissions (
      id VARCHAR(64) PRIMARY KEY,
      tenant_id VARCHAR(64) NOT NULL DEFAULT 'ten_flagship',
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(50),
      subject VARCHAR(255),
      message TEXT NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'new',
      ip_address VARCHAR(45),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      resolved_at TIMESTAMPTZ
    );
    ALTER TABLE contact_submissions ADD COLUMN IF NOT EXISTS tenant_id VARCHAR(64) NOT NULL DEFAULT 'ten_flagship';
  `);
  schemaReady = true;
}

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureContactTable();
    const db = getPool();
    const tenantId = (req as any).store_tenant_id || "ten_flagship";
    const storeName = (req as any).store_tenant_name || "The Ecom Buddy";
    const body = (req.body || {}) as Record<string, any>;
    const { name, email, phone, subject, message } = body;

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({ error: "Please enter your full name (at least 2 characters)." });
    }

    if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }

    if (!message || typeof message !== "string" || message.trim().length < 10) {
      return res.status(400).json({ error: "Please enter a message with at least 10 characters." });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = typeof phone === "string" ? phone.trim().slice(0, 50) : null;
    const cleanSubject = typeof subject === "string" && subject.trim()
      ? subject.trim().slice(0, 255)
      : "Customer Inquiry";
    const cleanMessage = message.trim();
    const clientIp =
      String(req.headers["x-forwarded-for"] || req.headers["x-real-ip"] || "")
        .split(",")[0]
        .trim()
        .slice(0, 45) || "unknown";

    const id = `cnt_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
    await db.query(
      `INSERT INTO contact_submissions (id, tenant_id, name, email, phone, subject, message, status, ip_address, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'new', $8, NOW())`,
      [id, tenantId, cleanName, cleanEmail, cleanPhone, cleanSubject, cleanMessage, clientIp]
    );

    // Best-effort merchant alert via Resend if configured
    try {
      const cfgRes = await db.query(
        "SELECT config FROM merchant_integrations WHERE provider = 'email_resend' AND COALESCE(tenant_id, 'ten_flagship') = $1 AND is_enabled = true LIMIT 1",
        [tenantId]
      );
      const cfg = cfgRes.rows[0]?.config;
      if (cfg?.api_key && cfg?.from_email) {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${cfg.api_key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: `${cfg.from_name || storeName} <${cfg.from_email}>`,
            to: [cfg.from_email],
            reply_to: cleanEmail,
            subject: `[Store Inquiry] ${cleanSubject} — ${cleanName}`,
            html: `<div style="font-family:sans-serif;max-width:540px;padding:20px;border:1px solid #e5e7eb;border-radius:12px;"><h2 style="margin-top:0;">New Customer Inquiry</h2><p><strong>From:</strong> ${cleanName} (${cleanEmail})</p>${cleanPhone ? `<p><strong>Phone:</strong> ${cleanPhone}</p>` : ""}<p style="white-space:pre-wrap;background:#f8fafc;padding:12px;border-radius:8px;">${cleanMessage.replace(/</g, "&lt;")}</p></div>`,
          }),
        }).catch(() => {});
      }
    } catch {}

    return res.status(201).json({
      success: true,
      message: "Thank you for contacting us! Our team has received your message and will respond shortly.",
      inquiryId: id,
    });
  } catch (err: any) {
    console.error("[store/contact] POST error:", err?.message || err);
    return res.status(500).json({ error: "Failed to submit your message. Please try again." });
  }
};
