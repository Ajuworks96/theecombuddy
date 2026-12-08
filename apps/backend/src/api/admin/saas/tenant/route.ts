import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import crypto from "crypto";
import { promises as dns } from "dns";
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

async function provisionVercelCustomDomain(domain: string): Promise<{
  attached: boolean;
  verified: boolean;
  challenges: any[];
  error?: string;
}> {
  const token = String(process.env.VERCEL_API_TOKEN || process.env.VERCEL_TOKEN || "").trim();
  const projectId = String(process.env.VERCEL_STOREFRONT_PROJECT_ID || "prj_j16YrPgZyfW56ucXms3Abzu2jxkW").trim();
  const teamId = String(process.env.VERCEL_TEAM_ID || "team_IcVSZHAfza9jg33SHb1Sj70N").trim();

  if (!token) {
    return { attached: false, verified: false, challenges: [] };
  }

  try {
    const addRes = await fetch(
      `https://api.vercel.com/v10/projects/${encodeURIComponent(projectId)}/domains?teamId=${encodeURIComponent(teamId)}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: domain }),
      }
    );
    const addJson: any = await addRes.json().catch(() => ({}));
    if (addRes.ok || addRes.status === 409) {
      const verRes = await fetch(
        `https://api.vercel.com/v9/projects/${encodeURIComponent(projectId)}/domains/${encodeURIComponent(domain)}/verify?teamId=${encodeURIComponent(teamId)}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const verJson: any = await verRes.json().catch(() => ({}));
      return {
        attached: true,
        verified: Boolean(verJson?.verified ?? addJson?.verified),
        challenges: verJson?.verification || addJson?.verification || [],
      };
    }
    return {
      attached: false,
      verified: false,
      challenges: [],
      error: addJson?.error?.message || `Vercel API HTTP ${addRes.status}`,
    };
  } catch (err: any) {
    return { attached: false, verified: false, challenges: [], error: err?.message };
  }
}

async function resolveTenantForUser(req: MedusaRequest, db: Pool) {
  const userId = (req as any).auth_context?.actor_id;
  if (!userId) return null;

  const mapRes = await db.query(
    `SELECT u.tenant_id, u.role, t.*, p.name AS plan_name, p.custom_domain_allowed, p.features AS plan_features
     FROM saas_tenant_users u
     JOIN saas_tenants t ON t.id = u.tenant_id
     LEFT JOIN saas_plans p ON p.id = t.plan_id
     WHERE u.user_id = $1
     LIMIT 1`,
    [userId]
  );

  if (mapRes.rows.length > 0) {
    return mapRes.rows[0];
  }

  const fallbackId = (req as any).tenant_id || "ten_flagship";
  const flRes = await db.query(
    `SELECT t.*, p.name AS plan_name, p.custom_domain_allowed, p.features AS plan_features
     FROM saas_tenants t
     LEFT JOIN saas_plans p ON p.id = t.plan_id
     WHERE t.id = $1
     LIMIT 1`,
    [fallbackId]
  );
  if (flRes.rows.length === 0) return null;
  return { ...flRes.rows[0], tenant_id: flRes.rows[0].id, role: "super_admin" };
}

async function resolvePlatformRazorpay(db: Pool): Promise<{ keyId: string; keySecret: string; source: string }> {
  try {
    const res = await db.query("SELECT config FROM saas_platform_settings WHERE id = 'primary' LIMIT 1");
    const cfg = res.rows[0]?.config || {};
    if (cfg.razorpay_key_id && cfg.razorpay_key_secret) {
      return {
        keyId: String(cfg.razorpay_key_id).trim(),
        keySecret: String(cfg.razorpay_key_secret).trim(),
        source: "platform_settings",
      };
    }
  } catch {
    // Fallback below
  }
  return {
    keyId: (process.env.PLATFORM_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || "").trim(),
    keySecret: (process.env.PLATFORM_RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_SECRET || "").trim(),
    source: "environment",
  };
}

async function verifyDnsForDomain(domain: string) {
  const cnameRecords: string[] = [];
  const aRecords: string[] = [];

  const withTimeout = <T,>(promise: Promise<T>, ms = 3500): Promise<T | null> =>
    Promise.race([
      promise.catch(() => null),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
    ]);

  const [cnames, ips] = await Promise.all([
    withTimeout(dns.resolveCname(domain)),
    withTimeout(dns.resolve4(domain)),
  ]);

  if (Array.isArray(cnames)) cnameRecords.push(...cnames);
  if (Array.isArray(ips)) aRecords.push(...ips);

  const normalizedCnames = cnameRecords.map((c) => c.toLowerCase().replace(/\.$/, ""));
  const pointsToVercel =
    normalizedCnames.some(
      (c) =>
        c.includes("vercel-dns.com") ||
        c.includes("theecombuddy.com") ||
        c.endsWith(".vercel.app")
    ) || aRecords.some((ip) => ip === "76.76.21.21" || ip === "72.60.202.170");

  return {
    verified: pointsToVercel,
    cname_records: cnameRecords,
    a_records: aRecords,
    expected_cname: "cname.vercel-dns.com",
    expected_a: "76.76.21.21",
  };
}

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const db = getPool();
    const tenant = await resolveTenantForUser(req, db);
    if (!tenant) {
      return res.status(401).json({ message: "Unauthorized merchant session" });
    }

    const salesChannelId = tenant.sales_channel_id;
    let productsCount = 0;
    let ordersCount = 0;

    if (salesChannelId) {
      const [pCountRes, oCountRes] = await Promise.all([
        db.query(
          `SELECT COUNT(DISTINCT psc.product_id)::int AS cnt
           FROM product_sales_channel psc
           JOIN product p ON p.id = psc.product_id
           WHERE psc.sales_channel_id = $1 AND p.deleted_at IS NULL`,
          [salesChannelId]
        ),
        db.query(
          `SELECT COUNT(*)::int AS cnt
           FROM public."order"
           WHERE sales_channel_id = $1 AND deleted_at IS NULL`,
          [salesChannelId]
        ),
      ]);
      productsCount = Number(pCountRes.rows[0]?.cnt || 0);
      ordersCount = Number(oCountRes.rows[0]?.cnt || 0);
    }

    const [invoicesRes, plansRes, rzp] = await Promise.all([
      db.query(
        "SELECT * FROM saas_platform_invoices WHERE tenant_id = $1 ORDER BY created_at DESC LIMIT 25",
        [tenant.id]
      ),
      db.query("SELECT * FROM saas_plans ORDER BY sort_order ASC"),
      resolvePlatformRazorpay(db),
    ]);

    return res.status(200).json({
      tenant: {
        id: tenant.id,
        slug: tenant.slug,
        store_name: tenant.store_name,
        owner_email: tenant.owner_email,
        owner_name: tenant.owner_name,
        role: tenant.role,
        sales_channel_id: tenant.sales_channel_id,
        publishable_api_key: tenant.publishable_api_key,
        custom_domain: tenant.custom_domain,
        plan_id: tenant.plan_id,
        plan_name: tenant.plan_name || tenant.plan_id,
        custom_domain_allowed: Boolean(tenant.custom_domain_allowed || tenant.id === "ten_flagship"),
        subscription_status: tenant.subscription_status,
        product_limit: Number(tenant.product_limit || 25),
        monthly_price_inr: Number(tenant.monthly_price_inr || 999),
        trial_ends_at: tenant.trial_ends_at,
        current_period_end: tenant.current_period_end,
        created_at: tenant.created_at,
      },
      usage: {
        products_count: productsCount,
        products_limit: Number(tenant.product_limit || 25),
        orders_count: ordersCount,
      },
      invoices: invoicesRes.rows,
      plans: plansRes.rows,
      platform_razorpay: {
        configured: Boolean(rzp.keyId && rzp.keySecret),
        key_id: rzp.keyId || null,
      },
    });
  } catch (err: any) {
    console.error("[admin/saas/tenant] GET error:", err?.message || err);
    return res.status(500).json({ message: "Failed to load tenant billing & domain profile" });
  }
};

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const db = getPool();
    const tenant = await resolveTenantForUser(req, db);
    if (!tenant) {
      return res.status(401).json({ message: "Unauthorized merchant session" });
    }

    const body = (req.body || {}) as Record<string, any>;
    const action = String(body.action || "").trim();

    // 1. Update / Verify Custom Domain
    if (action === "update_domain" || action === "verify_domain") {
      const rawDomain = String(body.custom_domain ?? tenant.custom_domain ?? "")
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\//i, "")
        .replace(/\/.*$/, "")
        .replace(/:\d+$/, "");

      if (!rawDomain) {
        const cleared = await db.query(
          "UPDATE saas_tenants SET custom_domain = NULL, updated_at = NOW() WHERE id = $1 RETURNING *",
          [tenant.id]
        );
        return res.status(200).json({
          success: true,
          domain: null,
          dns_verified: false,
          message: "Custom domain removed. Storefront remains live on your subdomain & path URL.",
          tenant: cleared.rows[0],
        });
      }

      if (!/^[a-z0-9][a-z0-9.-]{2,250}\.[a-z]{2,}$/.test(rawDomain)) {
        return res.status(400).json({
          message: "Enter a valid domain name such as shop.yourbrand.com or yourbrand.in",
        });
      }

      if (tenant.id !== "ten_flagship" && !tenant.custom_domain_allowed && tenant.plan_id === "starter") {
        return res.status(403).json({
          message: "Custom domain mapping requires Growth or Scale plan. Upgrade your plan below first.",
        });
      }

      const dupRes = await db.query(
        "SELECT id FROM saas_tenants WHERE LOWER(custom_domain) = $1 AND id <> $2 LIMIT 1",
        [rawDomain, tenant.id]
      );
      if (dupRes.rows.length > 0) {
        return res.status(409).json({
          message: `Domain '${rawDomain}' is already connected to another merchant store.`,
        });
      }

      const [dnsCheck, vercelAttach] = await Promise.all([
        verifyDnsForDomain(rawDomain),
        provisionVercelCustomDomain(rawDomain),
      ]);
      const isVerified = Boolean(dnsCheck.verified || vercelAttach.verified);
      const updated = await db.query(
        "UPDATE saas_tenants SET custom_domain = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
        [rawDomain, tenant.id]
      );

      return res.status(200).json({
        success: true,
        domain: rawDomain,
        dns_verified: isVerified,
        vercel_edge_attached: vercelAttach.attached,
        ssl_challenges: vercelAttach.challenges,
        dns_details: dnsCheck,
        message: isVerified
          ? `DNS & Edge SSL verified for ${rawDomain}!`
          : `Saved ${rawDomain}. Point your CNAME record to ${dnsCheck.expected_cname} (or A record to ${dnsCheck.expected_a}) and click Verify DNS.`,
        tenant: updated.rows[0],
      });
    }

    // 2. Create Razorpay Order for SaaS Plan Upgrade
    if (action === "create_upgrade_order") {
      const planId = String(body.plan_id || "").trim().toLowerCase();
      const planRes = await db.query("SELECT * FROM saas_plans WHERE id = $1 LIMIT 1", [planId]);
      if (planRes.rows.length === 0) {
        return res.status(400).json({ message: "Selected SaaS plan was not found." });
      }
      const plan = planRes.rows[0];
      const rzp = await resolvePlatformRazorpay(db);
      if (!rzp.keyId || !rzp.keySecret) {
        return res.status(400).json({
          message: "Platform Razorpay billing keys are not configured yet. Ask the Super Admin to add Razorpay keys in Super Admin settings.",
        });
      }

      const amountPaise = Math.max(100, Number(plan.monthly_price_inr) * 100);
      const authHeader = "Basic " + Buffer.from(`${rzp.keyId}:${rzp.keySecret}`).toString("base64");
      const orderResp = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: "INR",
          receipt: `saas_${tenant.slug.slice(0, 14)}_${Date.now()}`,
          notes: {
            tenant_id: tenant.id,
            plan_id: plan.id,
            store_name: tenant.store_name,
          },
        }),
      });

      const orderJson: any = await orderResp.json().catch(() => ({}));
      if (!orderResp.ok || !orderJson.id) {
        return res.status(502).json({
          message: orderJson?.error?.description || "Failed to initiate Razorpay subscription order.",
        });
      }

      return res.status(200).json({
        order_id: orderJson.id,
        amount: orderJson.amount,
        currency: orderJson.currency || "INR",
        key_id: rzp.keyId,
        plan,
      });
    }

    // 3. Verify Razorpay Payment & Activate SaaS Plan
    if (action === "verify_upgrade_payment") {
      const planId = String(body.plan_id || "").trim().toLowerCase();
      const razorpayOrderId = String(body.razorpay_order_id || "").trim();
      const razorpayPaymentId = String(body.razorpay_payment_id || "").trim();
      const razorpaySignature = String(body.razorpay_signature || "").trim();

      if (!planId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        return res.status(400).json({ message: "Missing Razorpay verification parameters." });
      }

      const rzp = await resolvePlatformRazorpay(db);
      if (!rzp.keySecret) {
        return res.status(500).json({ message: "Platform Razorpay secret missing." });
      }

      const expectedSig = crypto
        .createHmac("sha256", rzp.keySecret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex");

      const sigBuf = Buffer.from(razorpaySignature, "utf8");
      const expBuf = Buffer.from(expectedSig, "utf8");
      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return res.status(400).json({ message: "Invalid Razorpay payment signature." });
      }

      const planRes = await db.query("SELECT * FROM saas_plans WHERE id = $1 LIMIT 1", [planId]);
      if (planRes.rows.length === 0) {
        return res.status(404).json({ message: "Plan not found." });
      }
      const plan = planRes.rows[0];

      const updated = await db.query(
        `UPDATE saas_tenants
         SET plan_id = $1,
             product_limit = $2,
             monthly_price_inr = $3,
             subscription_status = 'active',
             current_period_end = NOW() + INTERVAL '30 days',
             updated_at = NOW()
         WHERE id = $4
         RETURNING *`,
        [plan.id, plan.product_limit, plan.monthly_price_inr, tenant.id]
      );

      const invoiceId = `inv_${crypto.randomBytes(6).toString("hex")}`;
      const invRes = await db.query(
        `INSERT INTO saas_platform_invoices
          (id, tenant_id, plan_id, amount_inr, currency, payment_ref, status, period_start, period_end, created_at)
         VALUES ($1, $2, $3, $4, 'INR', $5, 'paid', NOW(), NOW() + INTERVAL '30 days', NOW())
         RETURNING *`,
        [invoiceId, tenant.id, plan.id, plan.monthly_price_inr, razorpayPaymentId]
      );

      return res.status(200).json({
        success: true,
        message: `Upgraded ${tenant.store_name} to ${plan.name} plan!`,
        tenant: updated.rows[0],
        invoice: invRes.rows[0],
      });
    }

    // 4. Create International Stripe Checkout / Payment Link for USD SaaS Plan Upgrade
    if (action === "create_stripe_upgrade") {
      const planId = String(body.plan_id || "").trim().toLowerCase();
      const planRes = await db.query("SELECT * FROM saas_plans WHERE id = $1 LIMIT 1", [planId]);
      if (planRes.rows.length === 0) {
        return res.status(400).json({ message: "Selected SaaS plan was not found." });
      }
      const plan = planRes.rows[0];
      const stripeKey = String(process.env.STRIPE_SECRET_KEY || "").trim();
      if (!stripeKey) {
        return res.status(400).json({
          message: "Global Stripe subscription billing key (STRIPE_SECRET_KEY) is not configured yet.",
        });
      }

      const merchantBase = String(process.env.MERCHANT_URL || "https://the-ecom-buddy-merchant.vercel.app").replace(/\/$/, "");
      const usdCents = Math.max(100, Number(plan.monthly_price_usd || 49) * 100);
      const formParams = new URLSearchParams({
        mode: "subscription",
        "line_items[0][price_data][currency]": "usd",
        "line_items[0][price_data][unit_amount]": String(usdCents),
        "line_items[0][price_data][recurring][interval]": "month",
        "line_items[0][price_data][product_data][name]": `The Ecom Buddy — ${plan.name} Plan`,
        "line_items[0][quantity]": "1",
        success_url: `${merchantBase}/billing?stripe_status=success&plan_id=${plan.id}`,
        cancel_url: `${merchantBase}/billing?stripe_status=canceled`,
        "metadata[tenant_id]": tenant.id,
        "metadata[plan_id]": plan.id,
        "subscription_data[metadata][tenant_id]": tenant.id,
        "subscription_data[metadata][plan_id]": plan.id,
      });

      const sRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formParams.toString(),
      });
      const sJson: any = await sRes.json().catch(() => ({}));
      if (!sRes.ok || !sJson.url) {
        return res.status(502).json({
          message: sJson?.error?.message || "Unable to create Stripe global subscription checkout session.",
        });
      }

      return res.status(200).json({
        checkout_url: sJson.url,
        session_id: sJson.id,
        currency: "USD",
        amount_usd: Number(plan.monthly_price_usd || 49),
      });
    }

    return res.status(400).json({ message: "Unsupported action." });
  } catch (err: any) {
    console.error("[admin/saas/tenant] POST error:", err?.message || err);
    return res.status(500).json({ message: "Failed to process tenant SaaS operation" });
  }
};
