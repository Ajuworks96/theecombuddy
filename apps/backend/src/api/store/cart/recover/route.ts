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

function normalizePhone(phone?: string): string {
  if (!phone) return "";
  const digits = phone.replace(/[^\d]/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const db = getPool();
    const tenantId = (req as any).store_tenant_id || "ten_flagship";
    const storeName = (req as any).store_tenant_name || "The Ecom Buddy";
    const body = (req.body || {}) as Record<string, any>;

    const cartId = String(body.cart_id || `cart_${crypto.randomBytes(6).toString("hex")}`).trim();
    const email = String(body.email || "").trim().toLowerCase() || null;
    const phone = normalizePhone(body.phone);
    const customerName = String(body.customer_name || "Shopper").trim();
    const currency = String(body.currency || "INR").toUpperCase();
    const cartTotal = Number(body.cart_total || 0);
    const checkoutUrl = String(body.checkout_url || "").trim() || null;
    const sendNow = Boolean(body.send_now);

    if (!email && !phone) {
      return res.status(400).json({ message: "Email or phone is required to save checkout recovery." });
    }

    await db.query(`
      CREATE TABLE IF NOT EXISTS cart_recovery_events (
        id VARCHAR(64) PRIMARY KEY,
        tenant_id VARCHAR(64) NOT NULL DEFAULT 'ten_flagship',
        cart_id VARCHAR(128) NOT NULL,
        email VARCHAR(255),
        phone VARCHAR(64),
        customer_name VARCHAR(255),
        currency VARCHAR(12) NOT NULL DEFAULT 'INR',
        cart_total NUMERIC(12, 2) NOT NULL DEFAULT 0,
        checkout_url TEXT,
        status VARCHAR(32) NOT NULL DEFAULT 'queued',
        channel VARCHAR(32) NOT NULL DEFAULT 'whatsapp',
        provider_response TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    let status = "captured";
    let providerResponse = "Saved abandoned checkout contact for follow-up";

    // Optionally dispatch live Meta WhatsApp Cloud reminder when configured and send_now=true
    if (sendNow && phone) {
      const waRes = await db.query(
        "SELECT config FROM merchant_integrations WHERE provider = 'whatsapp_meta' AND is_enabled = true AND COALESCE(tenant_id, 'ten_flagship') = $1 LIMIT 1",
        [tenantId]
      );
      const waCfg = waRes.rows[0]?.config;
      if (waCfg?.phone_number_id && waCfg?.access_token) {
        try {
          const resp = await fetch(
            `https://graph.facebook.com/v20.0/${waCfg.phone_number_id}/messages`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${waCfg.access_token}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                messaging_product: "whatsapp",
                to: phone,
                type: "text",
                text: {
                  body: `Hi ${customerName}, your bag at ${storeName} (${currency} ${cartTotal.toFixed(
                    currency === "INR" ? 0 : 2
                  )}) is waiting.${checkoutUrl ? ` Complete direct checkout here: ${checkoutUrl}` : ""}`,
                },
              }),
            }
          );
          const json: any = await resp.json().catch(() => ({}));
          status = resp.ok ? "sent" : "failed";
          providerResponse = JSON.stringify(json).slice(0, 450);
        } catch (err: any) {
          status = "failed";
          providerResponse = err?.message || "WhatsApp Cloud API network error";
        }
      } else {
        status = "queued_preview";
        providerResponse = "Configure Meta WhatsApp Cloud credentials in Merchant Console -> Integrations to send automatically.";
      }
    }

    const existingRes = await db.query(
      "SELECT id FROM cart_recovery_events WHERE tenant_id = $1 AND cart_id = $2 LIMIT 1",
      [tenantId, cartId]
    );

    let eventId = existingRes.rows[0]?.id;
    if (eventId) {
      await db.query(
        `UPDATE cart_recovery_events
         SET email = COALESCE($1, email),
             phone = COALESCE(NULLIF($2, ''), phone),
             customer_name = COALESCE($3, customer_name),
             currency = $4,
             cart_total = $5,
             checkout_url = COALESCE($6, checkout_url),
             status = $7,
             provider_response = $8,
             updated_at = NOW()
         WHERE id = $9`,
        [email, phone, customerName, currency, cartTotal, checkoutUrl, status, providerResponse, eventId]
      );
    } else {
      eventId = `rec_${crypto.randomBytes(8).toString("hex")}`;
      await db.query(
        `INSERT INTO cart_recovery_events
          (id, tenant_id, cart_id, email, phone, customer_name, currency, cart_total, checkout_url, status, channel, provider_response, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'whatsapp', $11, NOW(), NOW())`,
        [eventId, tenantId, cartId, email, phone || null, customerName, currency, cartTotal, checkoutUrl, status, providerResponse]
      );
    }

    return res.status(200).json({
      success: true,
      id: eventId,
      status,
      provider_response: providerResponse,
    });
  } catch (err: any) {
    console.error("[store/cart/recover] error:", err?.message || err);
    return res.status(500).json({ message: "Failed to save cart recovery event" });
  }
};
