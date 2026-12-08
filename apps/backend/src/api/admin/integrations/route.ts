import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { Pool } from "pg";

let schemaReady = false;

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

async function ensureIntegrationTables(): Promise<void> {
  if (schemaReady) return;
  const db = getPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS merchant_integrations (
      tenant_id VARCHAR(64) NOT NULL DEFAULT 'ten_flagship',
      provider VARCHAR(64) NOT NULL,
      config JSONB NOT NULL DEFAULT '{}'::jsonb,
      is_enabled BOOLEAN NOT NULL DEFAULT false,
      status VARCHAR(40) NOT NULL DEFAULT 'not_configured',
      last_verified_at TIMESTAMPTZ,
      verification_error TEXT,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (tenant_id, provider)
    );
    ALTER TABLE merchant_integrations ADD COLUMN IF NOT EXISTS tenant_id VARCHAR(64) NOT NULL DEFAULT 'ten_flagship';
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
    CREATE INDEX IF NOT EXISTS idx_notification_logs_created ON notification_logs (created_at DESC);
  `);
  schemaReady = true;
}

function maskSecret(val?: string): string | null {
  if (!val || val.length < 6) return val ? "******" : null;
  return `${val.slice(0, 6)}******${val.slice(-3)}`;
}

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureIntegrationTables();
    const db = getPool();
    const tenantId = (req as any).tenant_id || "ten_flagship";

    const rowsRes = await db.query(
      "SELECT provider, config, is_enabled, status, last_verified_at, verification_error, updated_at FROM merchant_integrations WHERE COALESCE(tenant_id, 'ten_flagship') = $1",
      [tenantId]
    );
    const map: Record<string, any> = {};
    for (const r of rowsRes.rows) {
      const cfg = r.config || {};
      map[r.provider] = {
        provider: r.provider,
        is_enabled: r.is_enabled,
        status: r.status,
        last_verified_at: r.last_verified_at,
        verification_error: r.verification_error,
        // Return non-sensitive fields + masked secrets only
        from_email: cfg.from_email || null,
        from_name: cfg.from_name || null,
        api_key_masked: maskSecret(cfg.api_key),
        phone_number_id: cfg.phone_number_id || null,
        business_phone: cfg.business_phone || null,
        template_name: cfg.template_name || null,
        access_token_masked: maskSecret(cfg.access_token),
        email: cfg.email || null,
        pickup_location: cfg.pickup_location || null,
        pickup_locations: cfg.pickup_locations || [],
        mode: cfg.mode || null,
        api_token_masked: maskSecret(cfg.api_token),
      };
    }

    const logsRes = await db.query(
      "SELECT id, channel, recipient, order_id, event_type, status, provider_response, created_at FROM notification_logs WHERE COALESCE(tenant_id, 'ten_flagship') = $1 ORDER BY created_at DESC LIMIT 20",
      [tenantId]
    );

    return res.status(200).json({
      integrations: {
        email_resend: map.email_resend || {
          provider: "email_resend",
          is_enabled: false,
          status: "not_configured",
        },
        whatsapp_cloud: map.whatsapp_cloud || {
          provider: "whatsapp_cloud",
          is_enabled: false,
          status: "not_configured",
        },
        shiprocket: map.shiprocket || {
          provider: "shiprocket",
          is_enabled: false,
          status: "not_configured",
        },
        delhivery: map.delhivery || {
          provider: "delhivery",
          is_enabled: false,
          status: "not_configured",
        },
      },
      notification_logs: logsRes.rows,
    });
  } catch (err: any) {
    console.error("[admin/integrations] GET error:", err?.message || err);
    return res.status(500).json({ message: "Failed to load integrations" });
  }
};

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureIntegrationTables();
    const db = getPool();
    const tenantId = (req as any).tenant_id || "ten_flagship";
    const body = (req.body || {}) as Record<string, any>;
    const provider = String(body.provider || "").trim();

    // ------------------------------------------------------------------
    // 1. EMAIL NOTIFICATIONS (RESEND API)
    // ------------------------------------------------------------------
    if (provider === "email_resend") {
      if (body.action === "test_email") {
        const testTo = String(body.test_email || "").trim();
        if (!testTo) {
          return res.status(400).json({ message: "test_email address is required" });
        }
        const existing = await db.query(
          "SELECT config FROM merchant_integrations WHERE provider = 'email_resend' AND COALESCE(tenant_id, 'ten_flagship') = $1 LIMIT 1",
          [tenantId]
        );
        const cfg = existing.rows[0]?.config;
        if (!cfg?.api_key) {
          return res.status(400).json({ message: "Save your Resend API Key first." });
        }
        const sendRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${cfg.api_key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: `${cfg.from_name || "The Ecom Buddy"} <${cfg.from_email || "onboarding@resend.dev"}>`,
            to: [testTo],
            subject: "Order Email Integration Verified — The Ecom Buddy",
            html: `<div style="font-family:sans-serif;max-width:520px;margin:auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;"><h2 style="color:#1F4B2C;margin-top:0;">Email Integration Live!</h2><p>Your store's automatic Order Confirmation emails are verified and ready to send via Resend.</p></div>`,
          }),
        });
        const sendJson = (await sendRes.json().catch(() => ({}))) as any;
        if (!sendRes.ok) {
          return res.status(400).json({
            message: sendJson?.message || `Resend test email failed (HTTP ${sendRes.status})`,
          });
        }
        return res.status(200).json({
          success: true,
          message: `Test order confirmation email sent to ${testTo}!`,
          id: sendJson.id,
        });
      }

      const apiKey = String(body.api_key || "").trim();
      const fromEmail = String(body.from_email || "onboarding@resend.dev").trim();
      const fromName = String(body.from_name || "The Ecom Buddy").trim();

      if (!apiKey || !apiKey.startsWith("re_")) {
        return res.status(400).json({
          message: "Valid Resend API Key (starting with re_) is required.",
        });
      }

      const verifyRes = await fetch("https://api.resend.com/domains", {
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      if (!verifyRes.ok) {
        const errJson = (await verifyRes.json().catch(() => ({}))) as any;
        return res.status(400).json({
          message: errJson?.message || `Resend API key rejected (HTTP ${verifyRes.status}).`,
        });
      }

      const cfg = { api_key: apiKey, from_email: fromEmail, from_name: fromName };
      await db.query(
        `INSERT INTO merchant_integrations (tenant_id, provider, config, is_enabled, status, last_verified_at, verification_error, updated_at)
         VALUES ($1, 'email_resend', $2::jsonb, true, 'live_verified', NOW(), NULL, NOW())
         ON CONFLICT (tenant_id, provider) DO UPDATE SET
           config = EXCLUDED.config, is_enabled = true, status = 'live_verified',
           last_verified_at = NOW(), verification_error = NULL, updated_at = NOW()`,
        [tenantId, JSON.stringify(cfg)]
      );

      return res.status(200).json({
        success: true,
        message: "Resend Email API key verified & activated! Order Confirmation emails are now LIVE.",
      });
    }

    // ------------------------------------------------------------------
    // 2. WHATSAPP BUSINESS CLOUD API (META OFFICIAL)
    // ------------------------------------------------------------------
    if (provider === "whatsapp_cloud") {
      const phoneNumberId = String(body.phone_number_id || "").trim();
      const accessToken = String(body.access_token || "").trim();
      const businessPhone = String(body.business_phone || "").trim();
      const templateName = String(body.template_name || "").trim();

      if (!phoneNumberId || !accessToken) {
        return res.status(400).json({
          message: "WhatsApp Phone Number ID and Permanent Access Token are required.",
        });
      }

      const verifyRes = await fetch(
        `https://graph.facebook.com/v20.0/${encodeURIComponent(phoneNumberId)}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      const verifyJson = (await verifyRes.json().catch(() => ({}))) as any;
      if (!verifyRes.ok) {
        return res.status(400).json({
          message:
            verifyJson?.error?.message ||
            `Meta WhatsApp Cloud API verification failed (HTTP ${verifyRes.status}).`,
        });
      }

      const cfg = {
        phone_number_id: phoneNumberId,
        access_token: accessToken,
        business_phone: businessPhone || verifyJson.display_phone_number || "",
        template_name: templateName || "",
      };

      await db.query(
        `INSERT INTO merchant_integrations (tenant_id, provider, config, is_enabled, status, last_verified_at, verification_error, updated_at)
         VALUES ($1, 'whatsapp_cloud', $2::jsonb, true, 'live_verified', NOW(), NULL, NOW())
         ON CONFLICT (tenant_id, provider) DO UPDATE SET
           config = EXCLUDED.config, is_enabled = true, status = 'live_verified',
           last_verified_at = NOW(), verification_error = NULL, updated_at = NOW()`,
        [tenantId, JSON.stringify(cfg)]
      );

      return res.status(200).json({
        success: true,
        message: "WhatsApp Business Cloud API verified & activated! Automatic order alerts are LIVE.",
      });
    }

    // ------------------------------------------------------------------
    // 3. SHIPROCKET COURIER INTEGRATION
    // ------------------------------------------------------------------
    if (provider === "shiprocket") {
      const email = String(body.email || "").trim();
      const password = String(body.password || "").trim();
      const pickupLocation = String(body.pickup_location || "Primary").trim();

      if (!email || !password) {
        return res.status(400).json({
          message: "Shiprocket API User Email and Password are required.",
        });
      }

      const authRes = await fetch("https://apiv2.shiprocket.in/v1/external/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const authJson = (await authRes.json().catch(() => ({}))) as any;
      if (!authRes.ok || !authJson.token) {
        return res.status(400).json({
          message:
            authJson?.message ||
            `Shiprocket authentication failed (HTTP ${authRes.status}). Create an API User in Shiprocket → Settings → API.`,
        });
      }

      // Fetch merchant's pickup locations from Shiprocket
      let pickupLocations: string[] = [];
      try {
        const locRes = await fetch(
          "https://apiv2.shiprocket.in/v1/external/settings/company/pickup",
          {
            headers: { Authorization: `Bearer ${authJson.token}` },
          }
        );
        if (locRes.ok) {
          const locJson = (await locRes.json().catch(() => ({}))) as any;
          pickupLocations = (locJson?.data?.shipping_address || [])
            .map((a: any) => a.pickup_location)
            .filter(Boolean);
        }
      } catch {}

      const cfg = {
        email,
        password,
        pickup_location: pickupLocations[0] || pickupLocation,
        pickup_locations: pickupLocations,
      };

      await db.query(
        `INSERT INTO merchant_integrations (tenant_id, provider, config, is_enabled, status, last_verified_at, verification_error, updated_at)
         VALUES ($1, 'shiprocket', $2::jsonb, true, 'live_verified', NOW(), NULL, NOW())
         ON CONFLICT (tenant_id, provider) DO UPDATE SET
           config = EXCLUDED.config, is_enabled = true, status = 'live_verified',
           last_verified_at = NOW(), verification_error = NULL, updated_at = NOW()`,
        [tenantId, JSON.stringify(cfg)]
      );

      return res.status(200).json({
        success: true,
        pickup_locations: pickupLocations,
        message: "Shiprocket verified & connected! You can now dispatch orders & auto-track AWB.",
      });
    }

    // ------------------------------------------------------------------
    // 4. DELHIVERY COURIER INTEGRATION
    // ------------------------------------------------------------------
    if (provider === "delhivery") {
      const apiToken = String(body.api_token || "").trim();
      const mode = body.mode === "staging" ? "staging" : "live";
      const pickupLocation = String(body.pickup_location || "Primary Warehouse").trim();

      if (!apiToken) {
        return res.status(400).json({
          message: "Delhivery API Token is required (from Delhivery One → Settings → API Setup).",
        });
      }

      const baseHost =
        mode === "staging" ? "https://staging-express.delhivery.com" : "https://track.delhivery.com";
      const verifyRes = await fetch(
        `${baseHost}/c/api/pin-codes/json/?filter_codes=110001`,
        {
          headers: { Authorization: `Token ${apiToken}` },
        }
      );

      if (verifyRes.status === 401 || verifyRes.status === 403) {
        return res.status(400).json({
          message: `Delhivery rejected this API Token (HTTP ${verifyRes.status}). Check your token and Live/Staging mode.`,
        });
      }

      const cfg = {
        api_token: apiToken,
        mode,
        pickup_location: pickupLocation,
      };

      await db.query(
        `INSERT INTO merchant_integrations (tenant_id, provider, config, is_enabled, status, last_verified_at, verification_error, updated_at)
         VALUES ($1, 'delhivery', $2::jsonb, true, $3, NOW(), NULL, NOW())
         ON CONFLICT (tenant_id, provider) DO UPDATE SET
           config = EXCLUDED.config, is_enabled = true, status = EXCLUDED.status,
           last_verified_at = NOW(), verification_error = NULL, updated_at = NOW()`,
        [tenantId, JSON.stringify(cfg), mode === "live" ? "live_verified" : "sandbox_verified"]
      );

      return res.status(200).json({
        success: true,
        message: `Delhivery (${mode.toUpperCase()}) verified & connected! Auto-AWB & live tracking ready.`,
      });
    }

    return res.status(400).json({ message: `Unknown integration provider: ${provider}` });
  } catch (err: any) {
    console.error("[admin/integrations] POST error:", err?.message || err);
    return res.status(500).json({ message: err?.message || "Failed to save integration" });
  }
};

