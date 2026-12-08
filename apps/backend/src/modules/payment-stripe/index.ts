import crypto from "crypto";
import {
  AbstractPaymentProvider,
  MedusaError,
  ModuleProvider,
  Modules,
  PaymentActions,
  PaymentSessionStatus,
} from "@medusajs/framework/utils";
import type {
  AuthorizePaymentInput,
  AuthorizePaymentOutput,
  CancelPaymentInput,
  CancelPaymentOutput,
  CapturePaymentInput,
  CapturePaymentOutput,
  DeletePaymentInput,
  DeletePaymentOutput,
  GetPaymentStatusInput,
  GetPaymentStatusOutput,
  InitiatePaymentInput,
  InitiatePaymentOutput,
  ProviderWebhookPayload,
  RefundPaymentInput,
  RefundPaymentOutput,
  RetrievePaymentInput,
  RetrievePaymentOutput,
  UpdatePaymentInput,
  UpdatePaymentOutput,
  WebhookActionResult,
} from "@medusajs/framework/types";
import { Pool } from "pg";

export interface StripeProviderOptions {
  secret_key?: string;
  webhook_secret?: string;
  capture_method?: "automatic" | "manual";
  supported_currencies?: string[];
}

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

function toMinorUnits(amount: number, currency: string): number {
  const zeroDecimal = new Set(["jpy", "krw", "vnd", "clp", "bif", "djf", "gnf"]);
  if (zeroDecimal.has(currency.toLowerCase())) {
    return Math.round(amount);
  }
  return Math.max(50, Math.round(amount * 100));
}

function verifyStripeSignatureHeader(rawBody: string, sigHeader: string, secret: string): boolean {
  if (!sigHeader || !secret) return false;
  const parts = sigHeader.split(",").reduce<Record<string, string>>((acc, item) => {
    const [k, v] = item.trim().split("=");
    if (k && v) acc[k] = v;
    return acc;
  }, {});
  const t = parts.t;
  const v1 = parts.v1;
  if (!t || !v1) return false;

  const expected = crypto.createHmac("sha256", secret).update(`${t}.${rawBody}`).digest("hex");
  const a = Buffer.from(v1, "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export class StripePaymentProviderService extends AbstractPaymentProvider<StripeProviderOptions> {
  static identifier = "stripe";
  protected options: StripeProviderOptions;

  constructor(container: any, options: StripeProviderOptions) {
    super(container, options);
    this.options = {
      secret_key: options.secret_key || process.env.STRIPE_SECRET_KEY || "",
      webhook_secret: options.webhook_secret || process.env.STRIPE_WEBHOOK_SECRET || "",
      capture_method: options.capture_method || "automatic",
      supported_currencies: options.supported_currencies || ["usd", "aed", "gbp", "eur", "inr"],
    };
  }

  private async resolveSecretKey(tenantId?: string): Promise<string> {
    if (tenantId) {
      try {
        const db = getPool();
        const res = await db.query(
          "SELECT key_secret FROM payment_gateway_credentials WHERE provider_id = 'stripe' AND COALESCE(tenant_id, 'ten_flagship') = $1 AND is_enabled = true LIMIT 1",
          [tenantId]
        );
        if (res.rows[0]?.key_secret) {
          return String(res.rows[0].key_secret).trim();
        }
      } catch {
        // Fallback to provider/platform env secret
      }
    }
    return String(this.options.secret_key || process.env.STRIPE_SECRET_KEY || "").trim();
  }

  private async stripeFormRequest<T>(
    secretKey: string,
    path: string,
    method: "GET" | "POST",
    params?: Record<string, string>
  ): Promise<T> {
    const res = await fetch(`https://api.stripe.com/v1${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${secretKey}`,
        ...(params ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
      },
      body: params ? new URLSearchParams(params).toString() : undefined,
    });
    const json: any = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        json?.error?.message || `Stripe API HTTP ${res.status}`
      );
    }
    return json as T;
  }

  async initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    const currency = String(input.currency_code || "usd").toLowerCase();
    const numericAmount = Number(input.amount || 0);
    const tenantId = String((input.context as any)?.tenant_id || (input.data as any)?.tenant_id || "").trim();
    const secretKey = await this.resolveSecretKey(tenantId || undefined);
    const sessionId = `pi_sim_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;

    if (!secretKey) {
      return {
        id: sessionId,
        data: {
          ...(input.data || {}),
          provider_id: "stripe",
          payment_intent_id: sessionId,
          client_secret: `${sessionId}_secret_sandbox`,
          amount: numericAmount,
          currency,
          mode: "sandbox_simulated",
          status: "requires_payment_method",
        },
      };
    }

    const minorAmount = toMinorUnits(numericAmount, currency);
    const pi = await this.stripeFormRequest<any>(secretKey, "/payment_intents", "POST", {
      amount: String(minorAmount),
      currency,
      "automatic_payment_methods[enabled]": "true",
      capture_method: this.options.capture_method || "automatic",
      ...(tenantId ? { "metadata[tenant_id]": tenantId } : {}),
    });

    return {
      id: pi.id,
      data: {
        ...(input.data || {}),
        provider_id: "stripe",
        payment_intent_id: pi.id,
        client_secret: pi.client_secret,
        amount: numericAmount,
        currency,
        status: pi.status,
      },
    };
  }

  async authorizePayment(input: AuthorizePaymentInput): Promise<AuthorizePaymentOutput> {
    const data = input.data || {};
    const piId = String(data.payment_intent_id || data.id || "");
    if (!piId) {
      return { status: PaymentSessionStatus.ERROR, data: { ...data, error: "Missing payment_intent_id" } };
    }
    if (piId.startsWith("pi_sim_")) {
      return {
        status: PaymentSessionStatus.CAPTURED,
        data: { ...data, status: "succeeded", captured_at: new Date().toISOString() },
      };
    }

    try {
      const secretKey = await this.resolveSecretKey(String(data.tenant_id || ""));
      const pi = await this.stripeFormRequest<any>(secretKey, `/payment_intents/${piId}`, "GET");
      if (pi.status === "succeeded") {
        return { status: PaymentSessionStatus.CAPTURED, data: { ...data, ...pi } };
      }
      if (pi.status === "requires_capture") {
        return { status: PaymentSessionStatus.AUTHORIZED, data: { ...data, ...pi } };
      }
      if (pi.status === "canceled") {
        return { status: PaymentSessionStatus.CANCELED, data: { ...data, ...pi } };
      }
      return { status: PaymentSessionStatus.PENDING, data: { ...data, ...pi } };
    } catch (err: any) {
      return { status: PaymentSessionStatus.ERROR, data: { ...data, error: err?.message } };
    }
  }

  async capturePayment(input: CapturePaymentInput): Promise<CapturePaymentOutput> {
    const data = input.data || {};
    const piId = String(data.payment_intent_id || "");
    if (piId && !piId.startsWith("pi_sim_")) {
      const secretKey = await this.resolveSecretKey(String(data.tenant_id || ""));
      if (secretKey && data.status === "requires_capture") {
        await this.stripeFormRequest(secretKey, `/payment_intents/${piId}/capture`, "POST");
      }
    }
    return { data: { ...data, status: "succeeded", captured: true } };
  }

  async refundPayment(input: RefundPaymentInput): Promise<RefundPaymentOutput> {
    const data = input.data || {};
    const piId = String(data.payment_intent_id || "");
    if (!piId) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "Missing Stripe payment_intent_id for refund.");
    }
    if (piId.startsWith("pi_sim_")) {
      return {
        data: {
          ...data,
          refund_id: `re_sim_${Date.now()}`,
          refund_amount: Number(input.amount || 0),
        },
      };
    }
    const secretKey = await this.resolveSecretKey(String(data.tenant_id || ""));
    const currency = String(data.currency || "usd").toLowerCase();
    const refund = await this.stripeFormRequest<any>(secretKey, "/refunds", "POST", {
      payment_intent: piId,
      ...(input.amount ? { amount: String(toMinorUnits(Number(input.amount), currency)) } : {}),
    });
    return { data: { ...data, refund_id: refund.id, refund_status: refund.status } };
  }

  async cancelPayment(input: CancelPaymentInput): Promise<CancelPaymentOutput> {
    const data = input.data || {};
    const piId = String(data.payment_intent_id || "");
    if (piId && !piId.startsWith("pi_sim_")) {
      try {
        const secretKey = await this.resolveSecretKey(String(data.tenant_id || ""));
        if (secretKey) await this.stripeFormRequest(secretKey, `/payment_intents/${piId}/cancel`, "POST");
      } catch {}
    }
    return { data: { ...data, status: "canceled" } };
  }

  async deletePayment(input: DeletePaymentInput): Promise<DeletePaymentOutput> {
    return { data: input.data };
  }

  async getPaymentStatus(input: GetPaymentStatusInput): Promise<GetPaymentStatusOutput> {
    const data = input.data || {};
    if (String(data.payment_intent_id || "").startsWith("pi_sim_")) {
      return { status: PaymentSessionStatus.CAPTURED, data };
    }
    if (data.status === "succeeded") return { status: PaymentSessionStatus.CAPTURED, data };
    if (data.status === "requires_capture") return { status: PaymentSessionStatus.AUTHORIZED, data };
    if (data.status === "canceled") return { status: PaymentSessionStatus.CANCELED, data };
    return { status: PaymentSessionStatus.PENDING, data };
  }

  async retrievePayment(input: RetrievePaymentInput): Promise<RetrievePaymentOutput> {
    return { data: input.data || {} };
  }

  async updatePayment(input: UpdatePaymentInput): Promise<UpdatePaymentOutput> {
    return { data: { ...(input.data || {}), amount: Number(input.amount) } };
  }

  async getWebhookActionAndData(webhookData: ProviderWebhookPayload["payload"]): Promise<WebhookActionResult> {
    const { data, rawData, headers } = webhookData;
    const rawStr = typeof rawData === "string" ? rawData : JSON.stringify(data || {});
    const hdr = (headers || {}) as Record<string, string>;
    const sig = hdr["stripe-signature"] || hdr["Stripe-Signature"] || "";
    const webhookSecret = String(this.options.webhook_secret || process.env.STRIPE_WEBHOOK_SECRET || "").trim();

    if (webhookSecret && sig && !verifyStripeSignatureHeader(rawStr, sig, webhookSecret)) {
      throw new MedusaError(MedusaError.Types.UNAUTHORIZED, "Invalid Stripe webhook signature.");
    }

    const evt = typeof data === "object" && data !== null ? (data as any) : JSON.parse(rawStr || "{}");
    const eventId = String(evt.id || `evt_stripe_${Date.now()}`);
    const eventType = String(evt.type || "unknown");
    const obj = evt?.data?.object || {};
    const sessionId = String(obj?.metadata?.session_id || obj?.id || "");
    const amount = Number(obj?.amount_received || obj?.amount || 0) / 100;

    try {
      const db = getPool();
      await db.query(
        `INSERT INTO payment_event_inbox (id, provider_id, event_id, event_type, entity_id, payload, status, received_at, created_at, updated_at)
         VALUES ($1, 'stripe', $2, $3, $4, $5, 'received', NOW(), NOW(), NOW())
         ON CONFLICT (provider_id, event_id) DO UPDATE
         SET attempts = payment_event_inbox.attempts + 1, updated_at = NOW()`,
        [`pei_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`, eventId, eventType, sessionId || null, JSON.stringify(evt)]
      );
    } catch {}

    if (eventType === "payment_intent.succeeded") {
      return { action: PaymentActions.SUCCESSFUL, data: { session_id: sessionId, amount } };
    }
    if (eventType === "payment_intent.payment_failed") {
      return { action: PaymentActions.FAILED, data: { session_id: sessionId, amount } };
    }
    return { action: PaymentActions.NOT_SUPPORTED };
  }
}

export default ModuleProvider(Modules.PAYMENT, {
  services: [StripePaymentProviderService],
});
