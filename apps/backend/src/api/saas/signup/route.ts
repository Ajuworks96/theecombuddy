import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils";
import {
  createApiKeysWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  createProductsWorkflow,
} from "@medusajs/core-flows";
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

const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "www",
  "saas",
  "platform",
  "app",
  "super-admin",
  "merchant",
  "storefront",
  "flagship",
  "support",
  "help",
  "billing",
  "pricing",
  "start",
  "static",
  "media",
]);

function buildTenantTheme(
  storeName: string,
  slug: string,
  override?: Record<string, any>
) {
  const now = new Date().toISOString();
  const presetId = String(override?.presetId || "velora");
  const presetName = String(override?.presetName || "Velora Minimal Luxury");
  const baseHeroImg =
    override?.heroSlide?.desktopImageUrl ||
    "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=90";

  return {
    id: `theme_${slug}_v1`,
    version: 1,
    status: "published",
    presetId,
    presetName,
    updatedAt: now,
    publishedAt: now,
    identity: {
      storeName,
      tagline: String(override?.tagline || "Curated Direct-to-Consumer Storefront"),
      logoUrl: "/images/logo.svg",
      faviconUrl: "/favicon.ico",
      contactEmail: `support@${slug}.theecombuddy.com`,
      contactPhone: "+91 98765 00000",
      contactAddress: "India • Worldwide Shipping",
      businessHours: "Mon - Sat: 9:00 AM - 7:00 PM IST",
      socialLinks: override?.instagramUrl ? { instagram: String(override.instagramUrl) } : {},
    },
    typography: {
      displayFont: override?.typography?.displayFont || "Playfair Display",
      bodyFont: override?.typography?.bodyFont || "Plus Jakarta Sans",
      monoFont: "JetBrains Mono",
      headingWeight: "semibold",
      bodySize: "base",
    },
    colors: {
      brandPrimary: "#C28E5C",
      brandPrimaryHover: "#A67545",
      brandAccent: "#1C1917",
      brandAccentHover: "#292524",
      surfaceBase: "#FAFAF9",
      surfaceSubtle: "#F5F5F4",
      surfaceMuted: "#E7E5E4",
      surfaceInverted: "#1C1917",
      textPrimary: "#1C1917",
      textSecondary: "#57534E",
      textMuted: "#A8A29E",
      textInverted: "#FAFAF9",
      borderSubtle: "#E7E5E4",
      borderStrong: "#D6D3D1",
      headerBg: "#FAFAF9",
      headerText: "#1C1917",
      footerBg: "#1C1917",
      footerText: "#D6D3D1",
      ...(override?.colors || {}),
    },
    styling: {
      borderRadius: "md",
      buttonStyle: "rounded",
      cardStyle: "tactile",
      headerStyle: "floating",
      heroStyle: "editorial_fullbleed",
      productAspect: "portrait",
      gridColumns: 4,
      ...(override?.styling || {}),
    },
    announcement: {
      enabled: true,
      text: String(
        override?.announcementText ||
          `WELCOME TO ${storeName.toUpperCase()} • COMPLIMENTARY SHIPPING & EASY RETURNS`
      ),
      bgColor: override?.colors?.brandPrimary || "#C28E5C",
      textColor: "#FFFFFF",
      closeable: true,
      linkUrl: "/products",
    },
    navigation: {
      menuItems: [
        { id: "nav_home", href: "/", label: "Home" },
        { id: "nav_products", href: "/products", label: "Products" },
        { id: "nav_collections", href: "/collections", label: "Collections" },
        { id: "nav_offers", href: "/offers", label: "Offers", badge: "NEW" },
        { id: "nav_contact", href: "/contact", label: "Contacts" },
      ],
      showSearch: true,
      showAccount: true,
      showCart: true,
      showCurrencyPicker: true,
    },
    heroSlider: {
      autoplay: true,
      autoplaySpeed: 5000,
      showArrows: true,
      showDots: true,
      slides: [
        {
          id: `slide_${slug}_1`,
          isActive: true,
          displayOrder: 1,
          heading: String(override?.heroSlide?.heading || `${storeName} Signature Collection`),
          subheading: String(override?.heroSlide?.subheading || "curated direct-to-consumer"),
          description: String(
            override?.heroSlide?.description ||
              `Discover thoughtfully crafted essentials directly from ${storeName}, complete with multi-currency pricing and express doorstep delivery.`
          ),
          ctaLabel: String(override?.heroSlide?.ctaLabel || "Shop Collection"),
          ctaDestination: "/products",
          desktopImageUrl: baseHeroImg,
          mobileImageUrl: baseHeroImg,
          textAlignment: "left",
          overlayColor: "#1C1917",
          overlayOpacity: 25,
          textColor: override?.colors?.textPrimary || "#15251B",
          buttonBgColor: override?.colors?.brandPrimary || "#27593B",
          buttonTextColor: "#FFFFFF",
          badge: String(override?.heroSlide?.badge || "Official Storefront"),
        },
        {
          id: `slide_${slug}_2`,
          isActive: true,
          displayOrder: 2,
          heading: "Crafted for Everyday Living",
          subheading: "timeless design • authentic quality",
          description: "Direct checkout with UPI, Cards, International currencies, and Cash on Delivery.",
          ctaLabel: "Explore All",
          ctaDestination: "/products",
          desktopImageUrl:
            "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1000&q=90",
          mobileImageUrl:
            "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=85",
          textAlignment: "left",
          overlayColor: "#1C1917",
          overlayOpacity: 0,
          textColor: "#15251B",
          buttonBgColor: "#27593B",
          buttonTextColor: "#FFFFFF",
          badge: "Featured Release",
        },
      ],
    },
    sections: [
      { id: "sec_hero", type: "hero_slider", title: "Seasonal Campaign", isEnabled: true, displayOrder: 1, config: {} },
      { id: "sec_trust", type: "trust_benefits", title: "Store Guarantees", isEnabled: true, displayOrder: 2, config: {} },
      { id: "sec_products", type: "featured_products", title: "Signature Products", isEnabled: true, displayOrder: 3, config: { limit: 8 } },
      { id: "sec_promo", type: "promotional_banner", title: "Seasonal Archive", isEnabled: true, displayOrder: 4, config: {} },
      {
        id: "sec_editorial",
        type: "editorial_story",
        title: "Our Story",
        isEnabled: true,
        displayOrder: 5,
        config: override?.editorialStory
          ? {
              headline: override.editorialStory.headline,
              paragraph: override.editorialStory.paragraph,
              mainImage: baseHeroImg,
            }
          : {},
      },
      { id: "sec_newsletter", type: "newsletter", title: "Stay Updated", isEnabled: true, displayOrder: 6, config: {} },
    ],
    footer: {
      tagline: `${storeName} — Curated products powered by The Ecom Buddy.`,
      copyrightText: `© ${new Date().getFullYear()} ${storeName}. All rights reserved.`,
      columns: [
        {
          id: "col_shop",
          title: "Catalog",
          links: [
            { id: "l1", label: "All Products", href: "/products" },
            { id: "l2", label: "Offers", href: "/offers" },
          ],
        },
        {
          id: "col_care",
          title: "Customer Care",
          links: [
            { id: "l3", label: "Track Order", href: "/account/orders" },
            { id: "l4", label: "Returns & Refunds", href: "/returns-and-refunds" },
            { id: "l5", label: "Shipping Policy", href: "/shipping-policy" },
            { id: "l6", label: "Contact Us", href: "/contact" },
          ],
        },
        {
          id: "col_legal",
          title: "Company",
          links: [
            { id: "l7", label: "About Us", href: "/about" },
            { id: "l8", label: "Privacy Policy", href: "/privacy-policy" },
            { id: "l9", label: "Terms of Service", href: "/terms-and-conditions" },
          ],
        },
      ],
      showNewsletter: true,
      newsletterTitle: `Join ${storeName}`,
      newsletterSubtitle: "Receive exclusive launches and patron offers.",
      showPaymentIcons: true,
    },
    domain: {
      primaryDomain: `${slug}.theecombuddy.com`,
      sslStatus: "active",
    },
  };
}

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const db = getPool();
    const body = (req.body || {}) as Record<string, any>;

    const storeName = String(body.store_name || "").trim();
    const rawSlug = String(body.slug || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    const ownerName = String(body.owner_name || "").trim() || storeName;
    const ownerEmail = String(body.owner_email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const requestedPlan = String(body.plan_id || "starter").trim().toLowerCase();
    const seedSamples = body.seed_samples !== false && body.seed_sample_products !== false;
    const themeOverride = body.theme_override && typeof body.theme_override === "object" ? body.theme_override : undefined;
    const customProducts = Array.isArray(body.custom_products) ? body.custom_products : [];

    if (storeName.length < 2 || storeName.length > 80) {
      return res.status(400).json({ message: "Store name must be between 2 and 80 characters." });
    }
    if (!/^[a-z0-9-]{3,40}$/.test(rawSlug) || RESERVED_SLUGS.has(rawSlug)) {
      return res.status(400).json({
        message: "Store URL slug must be 3–40 lowercase letters, numbers, or hyphens and not reserved.",
      });
    }
    if (!ownerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ownerEmail)) {
      return res.status(400).json({ message: "Please provide a valid merchant email address." });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters long." });
    }

    // Check uniqueness for slug & owner email
    const dupSlug = await db.query("SELECT id FROM saas_tenants WHERE slug = $1 LIMIT 1", [rawSlug]);
    if (dupSlug.rows.length > 0) {
      return res.status(409).json({
        message: `Store URL '/s/${rawSlug}' is already taken. Try another store handle.`,
      });
    }

    const dupUser = await db.query(
      'SELECT id FROM public."user" WHERE LOWER(email) = $1 AND deleted_at IS NULL LIMIT 1',
      [ownerEmail]
    );
    if (dupUser.rows.length > 0) {
      return res.status(409).json({
        message: "An account with this email already exists. Log in to Merchant Console instead.",
      });
    }

    // Resolve chosen plan
    const planRes = await db.query(
      "SELECT id, product_limit, monthly_price_inr FROM saas_plans WHERE id = $1 LIMIT 1",
      [requestedPlan]
    );
    const plan = planRes.rows[0] || { id: "starter", product_limit: 25, monthly_price_inr: 999 };

    // Resolve core Medusa container services
    const authService = req.scope.resolve(Modules.AUTH) as any;
    const workflowEngine = req.scope.resolve(Modules.WORKFLOW_ENGINE) as any;
    const salesChannelModule = req.scope.resolve(Modules.SALES_CHANNEL) as any;
    const remoteQuery = req.scope.resolve(ContainerRegistrationKeys.REMOTE_QUERY) as any;

    // 1. Create Medusa Admin User & Auth Identity
    const nameParts = ownerName.split(/\s+/);
    const firstName = nameParts[0] || storeName;
    const lastName = nameParts.slice(1).join(" ") || "Merchant";

    const { result: createdUsers } = await workflowEngine.run("create-users-workflow", {
      input: {
        users: [{ email: ownerEmail, first_name: firstName, last_name: lastName }],
      },
    });
    const merchantUser = createdUsers[0];

    const { authIdentity, error: authErr } = await authService.register("emailpass", {
      body: { email: ownerEmail, password },
    });
    if (authErr || !authIdentity) {
      throw new Error(authErr || "Failed to register merchant authentication identity");
    }
    await authService.updateAuthIdentities({
      id: authIdentity.id,
      app_metadata: { user_id: merchantUser.id },
    });

    // 2. Create Dedicated Tenant Sales Channel
    const [salesChannel] = await salesChannelModule.createSalesChannels([
      {
        name: `${storeName} (${rawSlug})`,
        description: `SaaS tenant storefront channel for ${rawSlug}`,
      },
    ]);

    // 3. Link Sales Channel to Active Stock Location so shipping & inventory work immediately
    const locs: any[] = await remoteQuery({
      entryPoint: "stock_location",
      fields: ["id", "name"],
    });
    if (locs.length > 0) {
      await linkSalesChannelsToStockLocationWorkflow(req.scope).run({
        input: { id: locs[0].id, add: [salesChannel.id] },
      });
    }

    // 4. Create Dedicated Publishable API Key & Link to Tenant Sales Channel
    const { result: apiKeys } = await createApiKeysWorkflow(req.scope).run({
      input: {
        api_keys: [
          {
            type: "publishable",
            title: `Tenant Store Key (${rawSlug})`,
            created_by: merchantUser.id,
          },
        ],
      },
    });
    const pubKey = apiKeys[0];
    await linkSalesChannelsToApiKeyWorkflow(req.scope).run({
      input: { id: pubKey.id, add: [salesChannel.id] },
    });

    // 5. Persist Tenant Record & User Role Mapping
    const tenantId = `ten_${rawSlug}_${crypto.randomBytes(3).toString("hex")}`;
    await db.query(
      `INSERT INTO saas_tenants
        (id, slug, store_name, owner_email, owner_name, owner_user_id, sales_channel_id, publishable_api_key_id, publishable_api_key, plan_id, subscription_status, product_limit, monthly_price_inr, trial_ends_at, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'trialing', $11, $12, NOW() + INTERVAL '14 days', NOW(), NOW())`,
      [
        tenantId,
        rawSlug,
        storeName,
        ownerEmail,
        ownerName,
        merchantUser.id,
        salesChannel.id,
        pubKey.id,
        pubKey.token,
        plan.id,
        plan.product_limit,
        plan.monthly_price_inr,
      ]
    );

    await db.query(
      `INSERT INTO saas_tenant_users (user_id, email, tenant_id, role, created_at)
       VALUES ($1, $2, $3, 'tenant_owner', NOW())`,
      [merchantUser.id, ownerEmail, tenantId]
    );

    // 6. Seed Personalized Starter Theme (Published + Draft) for the New Store
    const starterTheme = buildTenantTheme(storeName, rawSlug, themeOverride);
    await db.query(
      `INSERT INTO theme_configurations (id, tenant_id, version, status, preset_id, name, theme_data, created_by, created_at, updated_at, published_at)
       VALUES ($1, $2, 1, 'published', $7, $8, $3::jsonb, $4, NOW(), NOW(), NOW()),
              ($5, $2, 1, 'draft', $7, $8, $6::jsonb, $4, NOW(), NOW(), NULL)`,
      [
        `theme_pub_${tenantId}`,
        tenantId,
        JSON.stringify({ ...starterTheme, id: `theme_pub_${tenantId}`, status: "published" }),
        ownerEmail,
        `theme_dft_${tenantId}`,
        JSON.stringify({ ...starterTheme, id: `theme_dft_${tenantId}`, status: "draft", publishedAt: null }),
        starterTheme.presetId,
        starterTheme.presetName,
      ]
    );

    // 7. Seed Personalized Store Policies
    const defaultPolicies = [
      ["about", `About ${storeName}`, `Welcome to ${storeName}. We curate quality direct-to-consumer essentials backed by reliable delivery and dedicated support.`],
      ["faq", "Frequently Asked Questions", "We accept UPI, Credit/Debit Cards, NetBanking, International Cards, and Cash on Delivery (India)."],
      ["privacy-policy", "Privacy Policy", `${storeName} protects customer personal data using encrypted storage and never sells data to third parties.`],
      ["terms-and-conditions", "Terms & Conditions", `Purchases at ${storeName} are governed by transparent pricing and verified fulfillment terms.`],
      ["shipping-policy", "Shipping Policy", "Orders ship within 24–48 business hours with live courier tracking."],
      ["returns-and-refunds", "Returns & Refund Policy", "7-day easy returns and exchanges on eligible unused items."],
      ["cancellation-policy", "Cancellation Policy", "Orders can be cancelled before courier dispatch from your account portal."],
    ];
    for (const [handle, title, content] of defaultPolicies) {
      await db.query(
        `INSERT INTO store_policies (id, tenant_id, handle, title, content, is_published, updated_by, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, true, $6, NOW(), NOW())
         ON CONFLICT DO NOTHING`,
        [`pol_${tenantId}_${handle}`, tenantId, handle, title, content, ownerEmail]
      );
    }

    // 8. Seed Custom Niche Products OR 2 Starter Demo Products Scoped Strictly to This Tenant's Sales Channel
    if (seedSamples || customProducts.length > 0) {
      try {
        const productsToCreate =
          customProducts.length > 0
            ? customProducts.slice(0, 6).map((cp: any, pIdx: number) => {
                const pTitle = String(cp.title || `${storeName} Edition ${pIdx + 1}`).trim();
                const safeTitlePart = pTitle
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-+|-+$/g, "")
                  .slice(0, 24)
                  .replace(/-+$/g, "");
                const pSlug = `${rawSlug}-${safeTitlePart || "item"}-${pIdx + 1}`
                  .replace(/-{2,}/g, "-")
                  .replace(/^-+|-+$/g, "");
                const optTitle = String(cp.optionTitle || "Edition");
                const optVals = Array.isArray(cp.optionValues) && cp.optionValues.length > 0 ? cp.optionValues.map(String) : ["Standard"];
                const pricesObj = cp.prices || {};
                const inrAmt = Number(pricesObj.inr ?? 1499);
                const usdAmt = Number(pricesObj.usd ?? 22);
                const aedAmt = Number(pricesObj.aed ?? 79);
                const gbpAmt = Number(pricesObj.gbp ?? 18);
                const eurAmt = Number(pricesObj.eur ?? 20);
                const imgUrl = cp.thumbnail || "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85";

                return {
                  title: pTitle,
                  handle: pSlug,
                  subtitle: String(cp.subtitle || "Launch Edition"),
                  description: String(cp.description || `${pTitle} — available direct from ${storeName}.`),
                  status: "published" as const,
                  thumbnail: imgUrl,
                  images: [{ url: imgUrl }],
                  sales_channels: [{ id: salesChannel.id }],
                  options: [{ title: optTitle, values: optVals }],
                  variants: optVals.slice(0, 3).map((val: string, vIdx: number) => ({
                    title: val,
                    sku: `${rawSlug.toUpperCase().slice(0, 5)}-${pIdx + 1}-${vIdx + 1}`,
                    manage_inventory: false,
                    options: { [optTitle]: val },
                    prices: [
                      { amount: inrAmt, currency_code: "inr" },
                      { amount: usdAmt, currency_code: "usd" },
                      { amount: aedAmt, currency_code: "aed" },
                      { amount: gbpAmt, currency_code: "gbp" },
                      { amount: eurAmt, currency_code: "eur" },
                    ],
                  })),
                };
              })
            : [
                {
                  title: `${storeName} Botanical Elixir`,
                  handle: `${rawSlug}-botanical-elixir`,
                  subtitle: "Starter Catalog Showcase Item",
                  description: `Launch-ready signature product for ${storeName}. Edit or replace anytime inside your Merchant Dashboard.`,
                  status: "published" as const,
                  thumbnail:
                    "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85",
                  images: [
                    {
                      url: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85",
                    },
                  ],
                  sales_channels: [{ id: salesChannel.id }],
                  options: [{ title: "Size", values: ["100ml", "200ml"] }],
                  variants: [
                    {
                      title: "100ml",
                      sku: `${rawSlug.toUpperCase().slice(0, 6)}-001-100`,
                      manage_inventory: false,
                      options: { Size: "100ml" },
                      prices: [
                        { amount: 1499, currency_code: "inr" },
                        { amount: 19, currency_code: "usd" },
                        { amount: 69, currency_code: "aed" },
                        { amount: 15, currency_code: "gbp" },
                        { amount: 17, currency_code: "eur" },
                      ],
                    },
                    {
                      title: "200ml",
                      sku: `${rawSlug.toUpperCase().slice(0, 6)}-001-200`,
                      manage_inventory: false,
                      options: { Size: "200ml" },
                      prices: [
                        { amount: 2499, currency_code: "inr" },
                        { amount: 29, currency_code: "usd" },
                        { amount: 109, currency_code: "aed" },
                        { amount: 24, currency_code: "gbp" },
                        { amount: 27, currency_code: "eur" },
                      ],
                    },
                  ],
                },
                {
                  title: `${storeName} Artisan Ceramic Set`,
                  handle: `${rawSlug}-artisan-ceramic-set`,
                  subtitle: "Limited Edition Craft",
                  description: `Handcrafted starter showcase piece in ${storeName}'s catalog with multi-currency checkout ready.`,
                  status: "published" as const,
                  thumbnail:
                    "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85",
                  images: [
                    {
                      url: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85",
                    },
                  ],
                  sales_channels: [{ id: salesChannel.id }],
                  options: [{ title: "Edition", values: ["Classic"] }],
                  variants: [
                    {
                      title: "Classic",
                      sku: `${rawSlug.toUpperCase().slice(0, 6)}-002-STD`,
                      manage_inventory: false,
                      options: { Edition: "Classic" },
                      prices: [
                        { amount: 1999, currency_code: "inr" },
                        { amount: 25, currency_code: "usd" },
                        { amount: 89, currency_code: "aed" },
                        { amount: 20, currency_code: "gbp" },
                        { amount: 23, currency_code: "eur" },
                      ],
                    },
                  ],
                },
              ];

        await createProductsWorkflow(req.scope).run({
          input: {
            products: productsToCreate,
          },
        });
      } catch (prodErr: any) {
        console.warn("[saas/signup] Non-fatal starter product seed notice:", prodErr?.message);
      }
    }

    return res.status(201).json({
      success: true,
      message: `Store '${storeName}' created and provisioned successfully!`,
      tenant: {
        id: tenantId,
        slug: rawSlug,
        store_name: storeName,
        owner_email: ownerEmail,
        plan_id: plan.id,
        subscription_status: "trialing",
        sales_channel_id: salesChannel.id,
        publishable_api_key: pubKey.token,
        storefront_path: `/s/${rawSlug}`,
        subdomain_host: `${rawSlug}.theecombuddy.com`,
      },
    });
  } catch (err: any) {
    console.error("[saas/signup] POST error:", err?.message || err);
    return res.status(500).json({
      message: err?.message || "Failed to provision store",
    });
  }
};
