import { defineMiddlewares } from "@medusajs/framework/http";
import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import crypto from "crypto";
import { Pool } from "pg";

const GUEST_ORDER_SECRET =
  process.env.GUEST_ORDER_SECRET ||
  process.env.JWT_SECRET ||
  (process.env.NODE_ENV === "production"
    ? ""
    : "supersecret_ecom_buddy_jwt_token_development_only");

let saasSchemaReady = false;

function getDbPool(): Pool {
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

async function ensureSaasBootstrap(): Promise<void> {
  if (saasSchemaReady) return;
  const db = getDbPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS saas_plans (
      id VARCHAR(32) PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      tagline VARCHAR(255),
      monthly_price_inr INTEGER NOT NULL,
      monthly_price_usd INTEGER NOT NULL,
      product_limit INTEGER NOT NULL,
      custom_domain_allowed BOOLEAN NOT NULL DEFAULT false,
      features JSONB NOT NULL DEFAULT '[]'::jsonb,
      sort_order INTEGER NOT NULL DEFAULT 1
    );

    INSERT INTO saas_plans (id, name, tagline, monthly_price_inr, monthly_price_usd, product_limit, custom_domain_allowed, features, sort_order)
    VALUES
      ('starter', 'Starter', 'Launch your D2C brand with built-in payments & auto Geo-IP', 999, 19, 25, false, '["Subdomain Storefront (<slug>.theecombuddy.com)", "Up to 25 Products", "Razorpay + COD Checkout", "Auto Geo-IP 5 Currencies", "0% Platform Transaction Fee"]'::jsonb, 1),
      ('growth', 'Growth', 'Scale with custom domain SSL, automated courier & WhatsApp', 2499, 49, 250, true, '["Custom Domain + Free SSL", "Up to 250 Products", "Resend Email + WhatsApp Alerts", "Shiprocket & Delhivery Auto-Tracking", "Reviews & Discount Engine", "0% Platform Transaction Fee"]'::jsonb, 2),
      ('scale', 'Scale', 'Unlimited catalog & enterprise multi-currency commerce', 5999, 99, 100000, true, '["Custom Domain + Priority SSL", "Unlimited Products", "All Courier & Marketing Integrations", "Live Analytics + CSV Reports", "Priority Support"]'::jsonb, 3)
    ON CONFLICT (id) DO NOTHING;

    CREATE TABLE IF NOT EXISTS saas_tenants (
      id VARCHAR(64) PRIMARY KEY,
      slug VARCHAR(64) UNIQUE NOT NULL,
      store_name VARCHAR(255) NOT NULL,
      owner_email VARCHAR(255) NOT NULL,
      owner_name VARCHAR(255) NOT NULL DEFAULT '',
      owner_user_id VARCHAR(128),
      sales_channel_id VARCHAR(128) NOT NULL,
      publishable_api_key_id VARCHAR(128),
      publishable_api_key VARCHAR(255) NOT NULL,
      custom_domain VARCHAR(255) UNIQUE,
      plan_id VARCHAR(32) NOT NULL DEFAULT 'starter',
      subscription_status VARCHAR(32) NOT NULL DEFAULT 'trialing',
      product_limit INTEGER NOT NULL DEFAULT 25,
      monthly_price_inr INTEGER NOT NULL DEFAULT 999,
      trial_ends_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '14 days'),
      current_period_end TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS saas_tenant_users (
      user_id VARCHAR(128) PRIMARY KEY,
      email VARCHAR(255) NOT NULL,
      tenant_id VARCHAR(64) NOT NULL,
      role VARCHAR(32) NOT NULL DEFAULT 'tenant_owner',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS saas_platform_invoices (
      id VARCHAR(64) PRIMARY KEY,
      tenant_id VARCHAR(64) NOT NULL,
      plan_id VARCHAR(32) NOT NULL,
      amount_inr INTEGER NOT NULL,
      currency VARCHAR(10) NOT NULL DEFAULT 'INR',
      payment_ref VARCHAR(255),
      status VARCHAR(32) NOT NULL DEFAULT 'paid',
      period_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      period_end TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS saas_platform_settings (
      id VARCHAR(32) PRIMARY KEY DEFAULT 'primary',
      config JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE IF EXISTS staff_roles
      ADD COLUMN IF NOT EXISTS permissions JSONB NOT NULL DEFAULT '[]'::jsonb;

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
    CREATE INDEX IF NOT EXISTS idx_cart_recovery_tenant_created ON cart_recovery_events (tenant_id, created_at DESC);
  `);

  // Seed Flagship Tenant automatically using existing default sales channel & publishable key
  const existingFlagship = await db.query("SELECT id FROM saas_tenants WHERE id = 'ten_flagship' LIMIT 1");
  if (existingFlagship.rows.length === 0) {
    const scRes = await db.query("SELECT id FROM sales_channel WHERE deleted_at IS NULL ORDER BY created_at ASC LIMIT 1");
    const pkRes = await db.query("SELECT id, token FROM api_key WHERE type = 'publishable' AND deleted_at IS NULL ORDER BY created_at ASC LIMIT 1");
    const userRes = await db.query('SELECT id, email, first_name FROM public."user" WHERE deleted_at IS NULL ORDER BY created_at ASC LIMIT 1');

    const scId = scRes.rows[0]?.id || "sc_01M7PQ9YTFW5VV9XEKFS0ANHG8";
    const pkId = pkRes.rows[0]?.id || "apk_01M7PQ9YXDMQ95X9JG6ARMPTQ3";
    const pkToken =
      pkRes.rows[0]?.token ||
      process.env.MEDUSA_PUBLISHABLE_KEY ||
      "pk_c5e101863d87c3cf1ff6999886522c2d01e083f41a2accb40270328cb0e415e1";
    const ownerUser = userRes.rows[0];

    await db.query(
      `INSERT INTO saas_tenants (id, slug, store_name, owner_email, owner_name, owner_user_id, sales_channel_id, publishable_api_key_id, publishable_api_key, plan_id, subscription_status, product_limit, monthly_price_inr)
       VALUES ('ten_flagship', 'flagship', 'The Ecom Buddy', $1, $2, $3, $4, $5, $6, 'scale', 'active', 100000, 0)
       ON CONFLICT (id) DO NOTHING`,
      [
        ownerUser?.email || "admin@theecombuddy.com",
        ownerUser?.first_name || "The Ecom Buddy Admin",
        ownerUser?.id || null,
        scId,
        pkId,
        pkToken,
      ]
    );

    if (ownerUser?.id) {
      await db.query(
        `INSERT INTO saas_tenant_users (user_id, email, tenant_id, role)
         VALUES ($1, $2, 'ten_flagship', 'super_admin')
         ON CONFLICT (user_id) DO NOTHING`,
        [ownerUser.id, ownerUser.email || "admin@theecombuddy.com"]
      );
    }
  }

  saasSchemaReady = true;
}

export function verifyGuestOrderToken(
  token: string,
  orderId: string
): { valid: boolean; error?: string; payload?: any } {
  try {
    if (!token || typeof token !== "string") {
      return { valid: false, error: "Missing or invalid token format" };
    }
    const parts = token.split(".");
    if (parts.length !== 2) return { valid: false, error: "Malformed guest token" };
    const [payloadB64, signature] = parts;
    const expectedSig = crypto
      .createHmac("sha256", GUEST_ORDER_SECRET)
      .update(payloadB64)
      .digest("base64url");
    if (signature !== expectedSig) return { valid: false, error: "Invalid guest token signature" };
    const payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf-8"));
    if (!payload || payload.order_id !== orderId) {
      return { valid: false, error: "Token not authorized for this order" };
    }
    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp === "number" && payload.exp < now) {
      return { valid: false, error: "Guest token has expired" };
    }
    return { valid: true, payload };
  } catch {
    return { valid: false, error: "Guest token verification exception" };
  }
}

export function createGuestOrderToken(orderId: string, email: string, ttlSeconds = 3600): string {
  const now = Math.floor(Date.now() / 1000);
  const payload = { order_id: orderId, email: email.toLowerCase().trim(), exp: now + ttlSeconds, iat: now };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto.createHmac("sha256", GUEST_ORDER_SECRET).update(payloadB64).digest("base64url");
  return `${payloadB64}.${signature}`;
}

export default defineMiddlewares({
  routes: [
    // 1. Storefront Tenant Context & Suspension Enforcement
    {
      matcher: "/store/*",
      middlewares: [
        async (req: MedusaRequest, res: MedusaResponse, next: any) => {
          try {
            await ensureSaasBootstrap();
            const db = getDbPool();
            const pubKey = String(req.headers["x-publishable-api-key"] || "").trim();
            const explicitTenantId = String(req.headers["x-tenant-id"] || (req.query as any)?.tenant_id || "").trim();

            let tenant: any = null;
            if (pubKey) {
              const tRes = await db.query(
                "SELECT id, slug, store_name, sales_channel_id, publishable_api_key, subscription_status FROM saas_tenants WHERE publishable_api_key = $1 LIMIT 1",
                [pubKey]
              );
              tenant = tRes.rows[0] || null;
            }
            if (!tenant && explicitTenantId) {
              const tRes = await db.query(
                "SELECT id, slug, store_name, sales_channel_id, publishable_api_key, subscription_status FROM saas_tenants WHERE id = $1 OR slug = $1 LIMIT 1",
                [explicitTenantId]
              );
              tenant = tRes.rows[0] || null;
            }

            if (tenant && tenant.subscription_status === "suspended") {
              return res.status(403).json({
                message: "This storefront has been temporarily suspended.",
                type: "tenant_suspended",
              });
            }

            (req as any).store_tenant_id = tenant?.id || "ten_flagship";
            (req as any).store_sales_channel_id = tenant?.sales_channel_id || null;
            (req as any).store_tenant_name = tenant?.store_name || "The Ecom Buddy";
          } catch {
            (req as any).store_tenant_id = "ten_flagship";
          }
          return next();
        },
      ],
    },

    // 2. Merchant Admin Tenant Context, Data Isolation & Plan Quota Enforcement
    {
      matcher: "/admin/*",
      middlewares: [
        async (req: MedusaRequest, res: MedusaResponse, next: any) => {
          const authContext = (req as any).auth_context;
          if (!authContext || authContext.actor_type !== "user" || !authContext.actor_id) {
            return next();
          }

          const userId = authContext.actor_id;

          try {
            await ensureSaasBootstrap();
            const db = getDbPool();

            // Resolve user's SaaS tenant & role
            const mapRes = await db.query(
              `SELECT u.tenant_id, u.role, t.slug, t.store_name, t.sales_channel_id, t.publishable_api_key, t.plan_id, t.subscription_status, t.product_limit
               FROM saas_tenant_users u
               JOIN saas_tenants t ON t.id = u.tenant_id
               WHERE u.user_id = $1
               LIMIT 1`,
              [userId]
            );

            let tenantRow = mapRes.rows[0];
            if (!tenantRow) {
              // Auto-map existing admin account cleanly to flagship super_admin
              const flRes = await db.query(
                "SELECT id as tenant_id, slug, store_name, sales_channel_id, publishable_api_key, plan_id, subscription_status, product_limit FROM saas_tenants WHERE id = 'ten_flagship' LIMIT 1"
              );
              tenantRow = flRes.rows[0]
                ? { ...flRes.rows[0], role: "super_admin" }
                : { tenant_id: "ten_flagship", role: "super_admin", sales_channel_id: null, product_limit: 100000, subscription_status: "active" };
            }

            const tenantRole = tenantRow.role || "tenant_owner";
            const tenantId = tenantRow.tenant_id || "ten_flagship";
            const salesChannelId = tenantRow.sales_channel_id || null;

            (req as any).tenant_id = tenantId;
            (req as any).tenant_sales_channel_id = salesChannelId;
            (req as any).tenant_role = tenantRole;
            (req as any).tenant_info = tenantRow;

            const rawPath = ((req as any).originalUrl || req.url || req.path || "").split("?")[0];
            const path = rawPath.replace(/\/+$/, "") || "/";
            const method = req.method.toUpperCase();

            // Enforce multi-tenant sales_channel isolation on native Medusa endpoints
            if (salesChannelId && !path.startsWith("/admin/saas")) {
              // Products list -> enforce via BOTH req.query AND req.filterableFields.id
              if (path === "/admin/products" && method === "GET") {
                (req.query as any).sales_channel_id = [salesChannelId];
                const scProds = await db.query(
                  "SELECT product_id FROM product_sales_channel WHERE sales_channel_id = $1",
                  [salesChannelId]
                );
                const allowedIds = scProds.rows.map((r: any) => String(r.product_id));
                const ff = ((req as any).filterableFields = (req as any).filterableFields || {});
                if (Array.isArray(ff.id)) {
                  const allowedSet = new Set(allowedIds);
                  const filtered = ff.id.filter((pid: string) => allowedSet.has(pid));
                  ff.id = filtered.length > 0 ? filtered : ["__no_tenant_products__"];
                } else {
                  ff.id = allowedIds.length > 0 ? allowedIds : ["__no_tenant_products__"];
                }
                delete ff.sales_channel_id;
              }

              // Product create -> check plan product quota + force tenant's sales_channel
              if (path === "/admin/products" && method === "POST") {
                const countRes = await db.query(
                  `SELECT COUNT(DISTINCT psc.product_id)::int as cnt
                   FROM product_sales_channel psc
                   JOIN product p ON p.id = psc.product_id
                   WHERE psc.sales_channel_id = $1 AND p.deleted_at IS NULL`,
                  [salesChannelId]
                );
                const currentCount = Number(countRes.rows[0]?.cnt || 0);
                const limit = Number(tenantRow.product_limit || 25);
                if (currentCount >= limit) {
                  return res.status(403).json({
                    message: `Plan limit reached (${currentCount}/${limit} products). Upgrade your SaaS plan in Billing & Domains to add more products.`,
                    type: "plan_limit_reached",
                  });
                }
                if (req.body && typeof req.body === "object") {
                  (req.body as any).sales_channels = [{ id: salesChannelId }];
                }
              }

              // Single product guard
              const prodMatch = path.match(/^\/admin\/products\/([^/?]+)/);
              if (prodMatch && prodMatch[1]) {
                const prodId = prodMatch[1];
                const ownRes = await db.query(
                  "SELECT 1 FROM product_sales_channel WHERE product_id = $1 AND sales_channel_id = $2 LIMIT 1",
                  [prodId, salesChannelId]
                );
                if (ownRes.rows.length === 0) {
                  return res.status(403).json({
                    message: "Forbidden: Product does not belong to your store.",
                    type: "forbidden",
                  });
                }
              }

              // Orders list -> enforce via BOTH req.query AND req.filterableFields.sales_channel_id
              if (path === "/admin/orders" && method === "GET") {
                (req.query as any).sales_channel_id = [salesChannelId];
                const ff = ((req as any).filterableFields = (req as any).filterableFields || {});
                ff.sales_channel_id = [salesChannelId];
              }

              // Single order guard
              const ordMatch = path.match(/^\/admin\/orders\/([^/?]+)/);
              if (ordMatch && ordMatch[1]) {
                const ordId = ordMatch[1];
                const ownOrd = await db.query(
                  'SELECT sales_channel_id FROM public.order WHERE id = $1 AND deleted_at IS NULL LIMIT 1',
                  [ordId]
                );
                if (ownOrd.rows.length > 0 && ownOrd.rows[0].sales_channel_id && ownOrd.rows[0].sales_channel_id !== salesChannelId) {
                  return res.status(403).json({
                    message: "Forbidden: Order does not belong to your store.",
                    type: "forbidden",
                  });
                }
              }
            }

            // Preserve staff_roles RBAC check
            const roleRes = await db.query(
              "SELECT role, permissions FROM staff_roles WHERE user_id = $1",
              [userId]
            );
            const staffRole = roleRes.rows.length > 0 ? roleRes.rows[0].role : "store_owner";
            (req as any).staff_role = staffRole;

            if (staffRole === "store_manager") {
              if (
                path.startsWith("/admin/api-keys") ||
                path.startsWith("/admin/users") ||
                path.includes("/payments/credentials")
              ) {
                return res.status(403).json({
                  message: "Forbidden: Store managers are not permitted to manage API keys or staff roles.",
                  type: "forbidden",
                });
              }
            } else if (staffRole === "operations_staff") {
              if (
                path.startsWith("/admin/api-keys") ||
                path.startsWith("/admin/users") ||
                path.startsWith("/admin/settings")
              ) {
                return res.status(403).json({
                  message: "Forbidden: Operations staff cannot access system settings or credentials.",
                  type: "forbidden",
                });
              }
              if (
                (path.startsWith("/admin/products") ||
                  path.startsWith("/admin/collections") ||
                  path.startsWith("/admin/categories")) &&
                method !== "GET"
              ) {
                return res.status(403).json({
                  message: "Forbidden: Operations staff have read-only access to catalog products and inventory.",
                  type: "forbidden",
                });
              }
            }
          } catch (err: any) {
            console.warn("[middlewares] SaaS tenant middleware notice:", err?.message);
          }

          return next();
        },
      ],
    },

    // 3. Guest & Customer Single-Order Ownership Guard
    {
      matcher: "/store/orders/:id",
      method: ["GET"],
      middlewares: [
        async (req: MedusaRequest, res: MedusaResponse, next: any) => {
          const orderId = req.params.id;
          const authContext = (req as any).auth_context;
          if (authContext) {
            const actorType = authContext.actor_type;
            const actorId = authContext.actor_id;

            if (actorType === "user" || (actorId && String(actorId).startsWith("usr_"))) {
              return next();
            }

            if (actorType === "customer" || (actorId && String(actorId).startsWith("cus_"))) {
              try {
                const pool = getDbPool();
                const orderCheck = await pool.query(
                  'SELECT customer_id, email FROM public.order WHERE id = $1 AND deleted_at IS NULL',
                  [orderId]
                );
                if (orderCheck.rows.length === 0) {
                  return res.status(404).json({ message: "Order record not found", type: "not_found" });
                }
                const orderOwnerId = orderCheck.rows[0].customer_id;
                if (!orderOwnerId || orderOwnerId !== actorId) {
                  return res.status(403).json({
                    message: "Access denied: you do not have permission to access another customer's order",
                    type: "forbidden",
                  });
                }
                return next();
              } catch {
                return res.status(500).json({ message: "Failed to verify order ownership", type: "internal_error" });
              }
            }
          }

          const headerToken = req.headers["x-guest-order-token"] as string | undefined;
          let cookieToken: string | undefined;
          const cookieHeader = req.headers["cookie"];
          if (cookieHeader) {
            const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)teb_guest_order_${orderId}=([^;]+)`));
            if (match) cookieToken = decodeURIComponent(match[1]);
          }

          const token = headerToken || cookieToken;
          if (!token) {
            return res.status(401).json({
              message: "Access denied: guest order access requires a valid guest order token or customer authentication",
              type: "unauthorized",
            });
          }

          const verification = verifyGuestOrderToken(token, orderId);
          if (!verification.valid) {
            return res.status(401).json({
              message: `Unauthorized guest order access: ${verification.error}`,
              type: "unauthorized",
            });
          }

          const originalJson = res.json.bind(res);
          res.json = (body: any) => {
            if (body && body.order) {
              if (body.order.shipping_address?.phone) {
                const phone = String(body.order.shipping_address.phone);
                if (phone.length > 5) {
                  body.order.shipping_address.phone = phone.slice(0, 3) + "******" + phone.slice(-3);
                }
              }
              if (Array.isArray(body.order.payment_collections)) {
                body.order.payment_collections.forEach((pc: any) => {
                  delete pc.raw_amount;
                  if (Array.isArray(pc.payments)) {
                    pc.payments.forEach((p: any) => {
                      delete p.raw_amount;
                      delete p.data;
                    });
                  }
                });
              }
            }
            return originalJson(body);
          };

          return next();
        },
      ],
    },
  ],
});
