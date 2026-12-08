import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { Pool } from "pg";
import crypto from "crypto";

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

async function logNotification(
  db: Pool,
  entry: {
    tenant_id?: string;
    channel: string;
    recipient: string;
    order_id?: string;
    event_type: string;
    status: string;
    provider_response?: string;
  }
) {
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS notification_logs (
        id VARCHAR(64) PRIMARY KEY,
        tenant_id VARCHAR(64) NOT NULL DEFAULT 'ten_flagship',
        channel VARCHAR(32) NOT NULL,
        recipient VARCHAR(255) NOT NULL,
        order_id VARCHAR(128),
        event_type VARCHAR(64) NOT NULL,
        status VARCHAR(32) NOT NULL,
        provider_response TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE notification_logs ADD COLUMN IF NOT EXISTS tenant_id VARCHAR(64) NOT NULL DEFAULT 'ten_flagship';
    `);
    await db.query(
      `INSERT INTO notification_logs (id, tenant_id, channel, recipient, order_id, event_type, status, provider_response, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())`,
      [
        `ntf_${crypto.randomBytes(8).toString("hex")}`,
        entry.tenant_id || "ten_flagship",
        entry.channel,
        entry.recipient,
        entry.order_id || null,
        entry.event_type,
        entry.status,
        (entry.provider_response || "").slice(0, 500),
      ]
    );
  } catch {}
}

function normalizePhone(phone?: string): string {
  if (!phone) return "";
  const digits = phone.replace(/[^\d]/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const db = getPool();
  const tenantId = (req as any).store_tenant_id || "ten_flagship";
  const storeName = (req as any).store_tenant_name || "The Ecom Buddy";
  const body = (req.body || {}) as Record<string, any>;

  const orderId = String(body.order_id || "").trim();
  const displayId = body.display_id ? `#${body.display_id}` : orderId;
  const email = String(body.email || "").trim();
  const phone = normalizePhone(body.phone);
  const customerName = String(body.customer_name || "Valued Customer").trim();
  const currency = String(body.currency || "INR").toUpperCase();
  const total = Number(body.total || 0);
  const trackingUrl = String(body.tracking_url || "").trim();
  const eventType = String(body.event_type || "order_confirmed").trim();
  const awbCode = String(body.awb_code || "").trim();
  const courierName = String(body.courier_name || "").trim();
  const items: Array<{ title: string; quantity: number; unit_price: number }> = Array.isArray(
    body.items
  )
    ? body.items
    : [];

  const result: { email: string; whatsapp: string } = {
    email: "skipped",
    whatsapp: "skipped",
  };

  let configs: Record<string, any> = {};
  try {
    const resCfg = await db.query(
      "SELECT provider, config, is_enabled FROM merchant_integrations WHERE is_enabled = true AND COALESCE(tenant_id, 'ten_flagship') = $1",
      [tenantId]
    );
    for (const r of resCfg.rows) {
      configs[r.provider] = r.config || {};
    }
  } catch {
    return res.status(200).json({ ok: true, result });
  }

  const currencySym =
    currency === "INR" ? "₹" : currency === "USD" ? "$" : currency === "GBP" ? "£" : currency === "EUR" ? "€" : `${currency} `;

  // 1. Send Order Confirmation / Dispatch Email via Resend
  if (configs.email_resend?.api_key && email) {
    try {
      const cfg = configs.email_resend;
      const itemsHtml = items
        .map(
          (it) =>
            `<tr><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;">${it.title} × ${it.quantity}</td><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;text-align:right;font-weight:600;">${currencySym}${(
              it.unit_price * it.quantity
            ).toLocaleString()}</td></tr>`
        )
        .join("");

      const isDispatch = eventType === "order_dispatched";
      const subject = isDispatch
        ? `Your Order ${displayId} Has Shipped! (AWB: ${awbCode})`
        : `Order Confirmed ${displayId} — Thank You for Shopping With Us`;

      const html = `
        <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;">
          <div style="background:#1F4B2C;color:#ffffff;padding:24px 28px;">
            <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;opacity:0.85;">${cfg.from_name || storeName}</div>
            <h1 style="margin:8px 0 0;font-size:22px;">${isDispatch ? `Order ${displayId} Dispatched` : `Order ${displayId} Confirmed`}</h1>
          </div>
          <div style="padding:24px 28px;color:#1f2937;font-size:14px;line-height:1.6;">
            <p>Hi <strong>${customerName}</strong>,</p>
            <p>${
              isDispatch
                ? `Great news! Your order <strong>${displayId}</strong> has been handed over to <strong>${courierName || "our courier partner"}</strong> with tracking AWB <strong>${awbCode}</strong>.`
                : `Thank you for your order! We have received your order <strong>${displayId}</strong> and our studio warehouse is preparing it for dispatch.`
            }</p>
            ${
              itemsHtml
                ? `<table style="width:100%;border-collapse:collapse;margin:16px 0;">${itemsHtml}<tr><td style="padding:12px 0;font-weight:700;">Grand Total</td><td style="padding:12px 0;text-align:right;font-weight:700;color:#1F4B2C;font-size:16px;">${currencySym}${total.toLocaleString()}</td></tr></table>`
                : ""
            }
            ${
              trackingUrl
                ? `<div style="margin:24px 0;"><a href="${trackingUrl}" style="display:inline-block;background:#1F4B2C;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:999px;font-weight:600;font-size:13px;">Track Your Order →</a></div>`
                : ""
            }
            <p style="font-size:12px;color:#6b7280;margin-top:24px;">If you have any questions, simply reply to this email.</p>
          </div>
        </div>
      `;

      const sendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cfg.api_key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: `${cfg.from_name || storeName} <${cfg.from_email || "onboarding@resend.dev"}>`,
          to: [email],
          subject,
          html,
        }),
      });
      const respText = await sendRes.text();
      result.email = sendRes.ok ? "sent" : "failed";
      await logNotification(db, {
        tenant_id: tenantId,
        channel: "email",
        recipient: email,
        order_id: orderId,
        event_type: eventType,
        status: result.email,
        provider_response: respText,
      });
    } catch (err: any) {
      result.email = "failed";
      await logNotification(db, {
        tenant_id: tenantId,
        channel: "email",
        recipient: email,
        order_id: orderId,
        event_type: eventType,
        status: "failed",
        provider_response: err?.message,
      });
    }
  }

  // 2. Send Order Confirmation / Dispatch WhatsApp via Meta WhatsApp Cloud API
  if (configs.whatsapp_cloud?.phone_number_id && configs.whatsapp_cloud?.access_token && phone) {
    try {
      const cfg = configs.whatsapp_cloud;
      const isDispatch = eventType === "order_dispatched";
      const messageText = isDispatch
        ? `Hi ${customerName}! Your order ${displayId} has been shipped via ${courierName || "Courier"}.\nAWB Tracking: ${awbCode}${trackingUrl ? `\nTrack live: ${trackingUrl}` : ""}`
        : `Hi ${customerName}! Thank you for your order ${displayId} (${currencySym}${total.toLocaleString()}). Your order is confirmed and being prepared for dispatch.${trackingUrl ? `\nView order: ${trackingUrl}` : ""}`;

      const payload = cfg.template_name
        ? {
            messaging_product: "whatsapp",
            to: phone,
            type: "template",
            template: {
              name: cfg.template_name,
              language: { code: "en" },
              components: [
                {
                  type: "body",
                  parameters: [
                    { type: "text", text: customerName },
                    { type: "text", text: displayId },
                    { type: "text", text: `${currencySym}${total.toLocaleString()}` },
                  ],
                },
              ],
            },
          }
        : {
            messaging_product: "whatsapp",
            to: phone,
            type: "text",
            text: { body: messageText },
          };

      const waRes = await fetch(
        `https://graph.facebook.com/v20.0/${encodeURIComponent(cfg.phone_number_id)}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${cfg.access_token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );
      const waText = await waRes.text();
      result.whatsapp = waRes.ok ? "sent" : "failed";
      await logNotification(db, {
        tenant_id: tenantId,
        channel: "whatsapp",
        recipient: phone,
        order_id: orderId,
        event_type: eventType,
        status: result.whatsapp,
        provider_response: waText,
      });
    } catch (err: any) {
      result.whatsapp = "failed";
      await logNotification(db, {
        tenant_id: tenantId,
        channel: "whatsapp",
        recipient: phone,
        order_id: orderId,
        event_type: eventType,
        status: "failed",
        provider_response: err?.message,
      });
    }
  }

  return res.status(200).json({ ok: true, result });
};

