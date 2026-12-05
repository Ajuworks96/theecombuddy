import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import crypto from "crypto";
import { Pool } from "pg";

const GUEST_ORDER_SECRET =
  process.env.GUEST_ORDER_SECRET ||
  process.env.JWT_SECRET ||
  "supersecret_ecom_buddy_jwt_token_development_only";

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

async function ensureOtpTable(): Promise<void> {
  if (schemaReady) return;
  const db = getPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS order_otp_challenges (
      order_id VARCHAR(128) PRIMARY KEY,
      otp_hash VARCHAR(128) NOT NULL,
      email VARCHAR(255) NOT NULL,
      attempts INT NOT NULL DEFAULT 0,
      expires_at BIGINT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  schemaReady = true;
}

function verifyGuestToken(token: string, orderId: string): boolean {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return false;
    const [payloadB64, signature] = parts;
    const expectedSig = crypto
      .createHmac("sha256", GUEST_ORDER_SECRET)
      .update(payloadB64)
      .digest("base64url");
    if (signature !== expectedSig) return false;
    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf-8"));
    if (!payload || payload.order_id !== orderId) return false;
    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp === "number" && payload.exp < now) return false;
    return true;
  } catch {
    return false;
  }
}

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureOtpTable();
    const db = getPool();
    const orderId = String((req.params as any)?.id || "").trim();
    const body = (req.body || {}) as Record<string, any>;
    const action = String(body.action || "").trim();

    if (!orderId) {
      return res.status(400).json({ error: "Order ID is required" });
    }

    // Load order record directly from PostgreSQL
    const orderRes = await db.query(
      'SELECT id, customer_id, email, status, display_id FROM public.order WHERE id = $1 AND deleted_at IS NULL LIMIT 1',
      [orderId]
    );
    if (orderRes.rows.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }
    const order = orderRes.rows[0];

    // ------------------------------------------------------------------
    // 1. REQUEST OTP
    // ------------------------------------------------------------------
    if (action === "request_otp") {
      const email = String(body.email || "").trim().toLowerCase();
      if (!email || !email.includes("@")) {
        return res.status(400).json({ error: "Valid email address is required" });
      }
      if (String(order.email || "").trim().toLowerCase() !== email) {
        return res.status(403).json({
          error: "The provided email address does not match order records.",
        });
      }

      const otpNumber = crypto.randomInt(100000, 999999).toString();
      const otpHash = crypto.createHash("sha256").update(otpNumber).digest("hex");
      const expiresAt = Date.now() + 600000; // 10 minutes

      await db.query(
        `INSERT INTO order_otp_challenges (order_id, otp_hash, email, attempts, expires_at, updated_at)
         VALUES ($1, $2, $3, 0, $4, NOW())
         ON CONFLICT (order_id) DO UPDATE SET
           otp_hash = EXCLUDED.otp_hash,
           email = EXCLUDED.email,
           attempts = 0,
           expires_at = EXCLUDED.expires_at,
           updated_at = NOW()`,
        [orderId, otpHash, email, expiresAt]
      );

      // Dispatch 6-digit OTP via configured Resend integration when enabled
      let emailDispatched = false;
      try {
        const tenantId = (req as any).store_tenant_id || "ten_flagship";
        const storeName = (req as any).store_tenant_name || "The Ecom Buddy";
        const cfgRes = await db.query(
          "SELECT config FROM merchant_integrations WHERE provider = 'email_resend' AND COALESCE(tenant_id, 'ten_flagship') = $1 AND is_enabled = true LIMIT 1",
          [tenantId]
        );
        const cfg = cfgRes.rows[0]?.config;
        if (cfg?.api_key) {
          const disp = order.display_id ? `#${order.display_id}` : orderId;
          const sendRes = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${cfg.api_key}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from: `${cfg.from_name || storeName} <${cfg.from_email || "onboarding@resend.dev"}>`,
              to: [email],
              subject: `Your Verification Code for Order ${disp}`,
              html: `<div style="font-family:sans-serif;max-width:520px;padding:24px;border:1px solid #e5e7eb;border-radius:12px;"><h2 style="margin-top:0;color:#1F4B2C;">Order Verification Code</h2><p>Use this 6-digit code to access or claim order <strong>${disp}</strong>:</p><div style="font-size:28px;font-weight:700;letter-spacing:6px;background:#f8fafc;padding:14px 22px;display:inline-block;border-radius:8px;margin:12px 0;">${otpNumber}</div><p style="font-size:12px;color:#6b7280;">Valid for 10 minutes. Do not share this code.</p></div>`,
            }),
          });
          emailDispatched = sendRes.ok;
        }
      } catch {}

      return res.status(200).json({
        success: true,
        email_dispatched: emailDispatched,
        message: `Verification code sent to ${email}. Valid for 10 minutes.`,
      });
    }

    // ------------------------------------------------------------------
    // 2. VERIFY OTP
    // ------------------------------------------------------------------
    if (action === "verify_otp") {
      const email = String(body.email || "").trim().toLowerCase();
      const code = String(body.code || "").trim();
      if (!email || code.length !== 6) {
        return res.status(400).json({ error: "A 6-digit verification code and email are required." });
      }

      const challengeRes = await db.query(
        "SELECT order_id, otp_hash, email, attempts, expires_at FROM order_otp_challenges WHERE order_id = $1 LIMIT 1",
        [orderId]
      );
      if (challengeRes.rows.length === 0) {
        return res.status(400).json({
          error: "No active verification code found. Please request a new code.",
        });
      }
      const record = challengeRes.rows[0];
      if (Date.now() > Number(record.expires_at)) {
        await db.query("DELETE FROM order_otp_challenges WHERE order_id = $1", [orderId]);
        return res.status(400).json({
          error: "Verification code has expired. Please request a new code.",
        });
      }
      if (String(record.email).toLowerCase() !== email) {
        return res.status(403).json({ error: "Email mismatch for this verification challenge." });
      }

      const submittedHash = crypto.createHash("sha256").update(code).digest("hex");
      if (submittedHash !== record.otp_hash) {
        const nextAttempts = Number(record.attempts || 0) + 1;
        if (nextAttempts >= 5) {
          await db.query("DELETE FROM order_otp_challenges WHERE order_id = $1", [orderId]);
          return res.status(429).json({
            error: "Maximum verification attempts exceeded. Please request a new code.",
          });
        }
        await db.query(
          "UPDATE order_otp_challenges SET attempts = $1, updated_at = NOW() WHERE order_id = $2",
          [nextAttempts, orderId]
        );
        return res.status(401).json({
          error: `Invalid verification code. ${5 - nextAttempts} attempts remaining.`,
        });
      }

      await db.query("DELETE FROM order_otp_challenges WHERE order_id = $1", [orderId]);
      return res.status(200).json({
        success: true,
        verified: true,
        message: "Order access verified successfully.",
      });
    }

    // ------------------------------------------------------------------
    // 3. CLAIM GUEST ORDER INTO AUTHENTICATED CUSTOMER ACCOUNT
    // ------------------------------------------------------------------
    if (action === "claim") {
      const authHeader = String(req.headers["authorization"] || "");
      const publishableKey = String(req.headers["x-publishable-api-key"] || "");
      if (!authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Customer Bearer authorization required" });
      }

      // Verify customer identity via local Medusa store API
      const port = process.env.PORT || 9000;
      const meRes = await fetch(`http://127.0.0.1:${port}/store/customers/me`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: authHeader,
          ...(publishableKey ? { "x-publishable-api-key": publishableKey } : {}),
        },
      });
      if (!meRes.ok) {
        return res.status(401).json({ error: "Invalid customer session" });
      }
      const meData = (await meRes.json()) as any;
      const customer = meData?.customer;
      if (!customer?.id || !customer?.email) {
        return res.status(404).json({ error: "Customer profile not found" });
      }

      if (order.customer_id === customer.id) {
        return res.status(200).json({
          success: true,
          message: "Order is already linked to your account.",
          order_id: orderId,
        });
      }

      let proofValid = false;
      const guestToken = body.guest_token ? String(body.guest_token).trim() : "";
      const code = body.code ? String(body.code).trim() : "";

      if (guestToken && verifyGuestToken(guestToken, orderId)) {
        proofValid = true;
      } else if (code) {
        const cRes = await db.query(
          "SELECT otp_hash, expires_at FROM order_otp_challenges WHERE order_id = $1 LIMIT 1",
          [orderId]
        );
        if (cRes.rows.length > 0) {
          const cRow = cRes.rows[0];
          const submittedHash = crypto.createHash("sha256").update(code).digest("hex");
          if (submittedHash === cRow.otp_hash && Date.now() <= Number(cRow.expires_at)) {
            proofValid = true;
            await db.query("DELETE FROM order_otp_challenges WHERE order_id = $1", [orderId]);
          }
        }
      }

      if (!proofValid) {
        return res.status(401).json({
          error:
            "Access denied: claiming a guest order requires valid cryptographic proof of ownership (guest token or verification code).",
        });
      }

      const orderEmail = String(order.email || "").trim().toLowerCase();
      const customerEmail = String(customer.email || "").trim().toLowerCase();
      if (orderEmail !== customerEmail) {
        return res.status(403).json({
          error: "Access denied: the email on this order does not match your authenticated account email.",
        });
      }

      await db.query(
        'UPDATE public.order SET customer_id = $1, updated_at = NOW() WHERE id = $2',
        [customer.id, orderId]
      );

      return res.status(200).json({
        success: true,
        message: "Order successfully linked to your customer account.",
        order_id: orderId,
        customer_id: customer.id,
      });
    }

    return res.status(400).json({ error: "Invalid action specified." });
  } catch (err: any) {
    console.error("[store/orders/otp] error:", err?.message || err);
    return res.status(500).json({ error: err?.message || "Failed to process order verification." });
  }
};
