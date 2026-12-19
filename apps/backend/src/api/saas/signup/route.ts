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

function getContrastInkHex(hex?: string): string {
  const m = String(hex || "").trim().match(/^#([0-9a-f]{6})$/i);
  if (!m) return "#FFFFFF";
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.26 ? "#09090B" : "#FFFFFF";
}

function resolveHeroTextColor(heroStyle: string, override?: Record<string, any>): string {
  if (override?.heroSlide?.textColor) return String(override.heroSlide.textColor);
  if (heroStyle === "split_showcase" || heroStyle === "botanical_arch" || heroStyle === "bento_fanned") {
    return String(override?.colors?.textPrimary || "#18181B");
  }
  return "#FFFFFF";
}

function unwrapProxyUrl(srcUrl: string): string {
  const clean = String(srcUrl || "").trim();
  if (clean.startsWith("/api/saas/image-proxy?")) {
    try {
      const qs = new URLSearchParams(clean.split("?")[1] || "");
      const inner = qs.get("url");
      if (inner && /^https:\/\//i.test(inner)) {
        return inner;
      }
    } catch {
      return clean;
    }
  }
  return clean;
}

async function persistAssetToPg(
  db: Pool,
  tenantId: string,
  srcUrl: string,
  prefix: string
): Promise<string> {
  const rawClean = String(srcUrl || "").trim();
  const clean = unwrapProxyUrl(rawClean);
  if (!clean) {
    return "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85";
  }
  if (clean.startsWith("/api/media/")) {
    return clean;
  }

  try {
    let buffer: Buffer | null = null;
    let mimeType = "image/jpeg";

    if (clean.startsWith("data:image/")) {
      const m = clean.match(/^data:(image\/[a-z0-9.+-]+);base64,(.+)$/i);
      if (m) {
        mimeType = m[1].toLowerCase();
        buffer = Buffer.from(m[2], "base64");
      }
    } else if (/^https:\/\/[^/]*(cdninstagram\.com|fbcdn\.net|instagram\.com)/i.test(clean)) {
      const imgRes = await fetch(clean, {
        headers: {
          "user-agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36",
          accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        },
        signal: AbortSignal.timeout(8000),
      });
      if (imgRes.ok) {
        const ct = (imgRes.headers.get("content-type") || "image/jpeg").split(";")[0].trim().toLowerCase();
        if (ct.startsWith("image/")) {
          mimeType = ct;
          buffer = Buffer.from(await imgRes.arrayBuffer());
        }
      }
    }

    if (buffer && buffer.length > 0 && buffer.length <= 4 * 1024 * 1024) {
      await db.query(`
        CREATE TABLE IF NOT EXISTS media_assets (
          id VARCHAR(128) PRIMARY KEY,
          tenant_id VARCHAR(64) NOT NULL DEFAULT 'ten_flagship',
          filename VARCHAR(255) NOT NULL,
          mime_type VARCHAR(100) NOT NULL,
          asset_type VARCHAR(50) NOT NULL DEFAULT 'general',
          size_bytes INT NOT NULL,
          data_base64 TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      const ext = mimeType.includes("png") ? ".png" : mimeType.includes("webp") ? ".webp" : ".jpg";
      const assetId = `${prefix}_${Date.now()}_${crypto.randomBytes(3).toString("hex")}${ext}`;
      await db.query(
        `INSERT INTO media_assets (id, tenant_id, filename, mime_type, asset_type, size_bytes, data_base64, created_at)
         VALUES ($1, $2, $3, $4, 'product', $5, $6, NOW())`,
        [assetId, tenantId, assetId, mimeType, buffer.length, buffer.toString("base64")]
      );
      return `/api/media/${assetId}`;
    }
  } catch {
    // Keep proxy or external HTTPS image URL when mirroring is unavailable or timed out
  }

  return rawClean;
}

async function persistThemeOverrideAssets(
  db: Pool,
  tenantId: string,
  slug: string,
  override?: Record<string, any>
): Promise<Record<string, any> | undefined> {
  if (!override || typeof override !== "object") return override;
  const cache = new Map<string, string>();
  const resolveOnce = async (val: any, tag: string) => {
    const s = String(val || "").trim();
    if (!s || (!s.startsWith("data:image/") && !s.startsWith("/api/saas/image-proxy?") && !/cdninstagram\.com|fbcdn\.net/i.test(s))) {
      return val;
    }
    if (cache.has(s)) return cache.get(s);
    const saved = await persistAssetToPg(db, tenantId, s, `th_${slug.slice(0, 8)}_${tag}`);
    cache.set(s, saved);
    return saved;
  };

  const cloned: Record<string, any> = JSON.parse(JSON.stringify(override));
  if (cloned.heroSlide?.desktopImageUrl) {
    cloned.heroSlide.desktopImageUrl = await resolveOnce(cloned.heroSlide.desktopImageUrl, "hero");
  }
  if (cloned.heroSlide?.mobileImageUrl) {
    cloned.heroSlide.mobileImageUrl = await resolveOnce(cloned.heroSlide.mobileImageUrl, "hero");
  }
  if (cloned.splitPromo?.leftImage) {
    cloned.splitPromo.leftImage = await resolveOnce(cloned.splitPromo.leftImage, "spl");
  }
  if (cloned.splitPromo?.rightImage) {
    cloned.splitPromo.rightImage = await resolveOnce(cloned.splitPromo.rightImage, "spr");
  }
  if (cloned.promoBanner?.imageUrl) {
    cloned.promoBanner.imageUrl = await resolveOnce(cloned.promoBanner.imageUrl, "pr");
  }
  if (cloned.editorialStory?.image) {
    cloned.editorialStory.image = await resolveOnce(cloned.editorialStory.image, "ed1");
  }
  if (cloned.editorialStory?.detailImage) {
    cloned.editorialStory.detailImage = await resolveOnce(cloned.editorialStory.detailImage, "ed2");
  }
  return cloned;
}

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
    "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1200&q=90";
  const secondaryImg =
    override?.splitPromo?.rightImage ||
    override?.editorialStory?.detailImage ||
    "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1000&q=90";
  const promoImg =
    override?.promoBanner?.imageUrl ||
    override?.splitPromo?.leftImage ||
    baseHeroImg;
  const heroStyle = String(override?.styling?.heroStyle || override?.heroStyle || "editorial_fullbleed");
  const heroTextColor = resolveHeroTextColor(heroStyle, override);
  const toggles: Record<string, boolean> =
    override?.sectionToggles && typeof override.sectionToggles === "object"
      ? override.sectionToggles
      : {};
  const isSecEnabled = (key: string, fallback = true) =>
    toggles[key] !== undefined ? Boolean(toggles[key]) : fallback;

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
      logoUrl: override?.logoUrl || "/images/logo.svg",
      faviconUrl: "/favicon.ico",
      contactEmail: `support@${slug}.theecombuddy.com`,
      contactPhone: "+91 98765 00000",
      contactAddress: String(override?.contactAddress || "India • Worldwide Shipping"),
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
      headerBg: "#FFFFFF",
      headerText: "#1C1917",
      footerBg: "#141312",
      footerText: "#D6D3D1",
      ...(override?.colors || {}),
    },
    styling: {
      borderRadius: "md",
      buttonStyle: "rounded",
      cardStyle: "tactile",
      headerStyle: "floating",
      heroStyle,
      productAspect: "portrait",
      gridColumns: 4,
      ...(override?.styling || {}),
    },
    announcement: {
      enabled: isSecEnabled("announcement", true),
      text: String(
        override?.announcementText ||
          `WELCOME TO ${storeName.toUpperCase()} • COMPLIMENTARY SHIPPING & EASY RETURNS`
      ),
      bgColor: override?.colors?.brandPrimary || "#C28E5C",
      textColor: getContrastInkHex(override?.colors?.brandPrimary || "#C28E5C"),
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
          overlayColor: "#0A0A0C",
          overlayOpacity: heroStyle === "editorial_fullbleed" ? 48 : 22,
          textColor: heroTextColor,
          buttonBgColor: override?.colors?.brandPrimary || "#C28E5C",
          buttonTextColor: getContrastInkHex(override?.colors?.brandPrimary || "#C28E5C"),
          badge: String(override?.heroSlide?.badge || "Official Storefront"),
        },
        {
          id: `slide_${slug}_2`,
          isActive: true,
          displayOrder: 2,
          heading: String(override?.splitPromo?.leftTitle || "Private Reserve Edit"),
          subheading: String(override?.niche || "small-batch atelier • worldwide express"),
          description: "Direct checkout with UPI, International Cards, and Cash on Delivery.",
          ctaLabel: "Explore Catalog",
          ctaDestination: "/products",
          desktopImageUrl: secondaryImg,
          mobileImageUrl: secondaryImg,
          textAlignment: "left",
          overlayColor: "#0A0A0C",
          overlayOpacity: heroStyle === "editorial_fullbleed" ? 46 : 20,
          textColor: heroTextColor,
          buttonBgColor: override?.colors?.brandPrimary || "#C28E5C",
          buttonTextColor: getContrastInkHex(override?.colors?.brandPrimary || "#C28E5C"),
          badge: "Featured Release",
        },
      ],
    },
    sections: [
      { id: "sec_hero", type: "hero_slider", title: "Seasonal Campaign", isEnabled: true, displayOrder: 1, config: { heroStyle } },
      { id: "sec_trust", type: "trust_benefits", title: "Store Guarantees", isEnabled: isSecEnabled("trust_benefits", true), displayOrder: 2, config: {} },
      {
        id: "sec_split_promo",
        type: "split_promo_grid",
        title: String(override?.splitPromo?.sectionTitle || "The Curated Capsules"),
        subtitle: String(override?.splitPromo?.sectionSubtitle || "Limited editions designed in small verified batches."),
        isEnabled: isSecEnabled("split_promo_grid", true),
        displayOrder: 3,
        config: {
          leftBadge: override?.splitPromo?.leftBadge || "SIGNATURE EDIT",
          leftTitle: override?.splitPromo?.leftTitle || `${storeName} Icons`,
          leftSubtitle: override?.splitPromo?.leftSubtitle || "Bestselling pieces ready for dispatch today",
          leftCta: override?.splitPromo?.leftCta || "Shop Icons",
          leftHref: "/products",
          leftImage: override?.splitPromo?.leftImage || baseHeroImg,
          rightBadge: override?.splitPromo?.rightBadge || "LIMITED RESERVE",
          rightTitle: override?.splitPromo?.rightTitle || "Artisan Craft",
          rightSubtitle: override?.splitPromo?.rightSubtitle || "Gift-boxed with insured express delivery",
          rightCta: override?.splitPromo?.rightCta || "Explore Edit",
          rightHref: "/collections",
          rightImage: secondaryImg,
        },
      },
      {
        id: "sec_products",
        type: "featured_products",
        title: String(override?.featuredTitle || "The Collection"),
        subtitle: String(override?.featuredSubtitle || "Handcrafted pieces priced natively across India & international regions."),
        isEnabled: isSecEnabled("featured_products", true),
        displayOrder: 4,
        config: { limit: 48 },
      },
      {
        id: "sec_promo",
        type: "promotional_banner",
        title: "Seasonal Privilege",
        isEnabled: isSecEnabled("promotional_banner", true),
        displayOrder: 5,
        config: {
          badge: override?.promoBanner?.badge || "INAUGURAL LAUNCH PRIVILEGE",
          headline: override?.promoBanner?.headline || `The ${storeName} Private Archive`,
          description:
            override?.promoBanner?.description ||
            `Enjoy 10% welcome privilege across your first order directly on ${storeName} with code WELCOME10.`,
          ctaLabel: override?.promoBanner?.ctaLabel || "Discover Collection",
          ctaLink: "/products",
          couponCode: override?.promoBanner?.couponCode || "WELCOME10",
          imageUrl: promoImg,
        },
      },
      {
        id: "sec_editorial",
        type: "editorial_story",
        title: "Our Philosophy",
        isEnabled: isSecEnabled("editorial_story", true),
        displayOrder: 6,
        config: {
          badge: override?.editorialStory?.badge || "BRAND HERITAGE",
          headline:
            override?.editorialStory?.headline ||
            `${storeName} — Craftsmanship Designed to Endure.`,
          paragraph:
            override?.editorialStory?.paragraph ||
            "Created in thoughtful small runs with verified raw materials, heirloom detailing, and transparent direct-to-patron pricing.",
          image: override?.editorialStory?.image || baseHeroImg,
          detailImage: secondaryImg,
          detailCaption: override?.editorialStory?.detailCaption || `${storeName} Studio Craft`,
          ctaLabel: "Read Our Story",
          ctaLink: "/about",
        },
      },
      {
        id: "sec_testimonials",
        type: "testimonials_row",
        title: "Patron Notes",
        subtitle: "Verified client experiences across India, UAE, UK, USA & Europe.",
        isEnabled: isSecEnabled("testimonials_row", true),
        displayOrder: 7,
        config: override?.testimonials ? { items: override.testimonials } : {},
      },
      {
        id: "sec_faq",
        type: "faq_accordion",
        title: "Shopping & Delivery FAQ",
        isEnabled: isSecEnabled("faq_accordion", true),
        displayOrder: 8,
        config: {},
      },
      {
        id: "sec_newsletter",
        type: "newsletter",
        title: `Join ${storeName}`,
        subtitle: "Early access to private drops and limited restocks.",
        isEnabled: isSecEnabled("newsletter", true),
        displayOrder: 9,
        config: {},
      },
    ],
    footer: {
      tagline: `${storeName} — Curated direct-to-consumer flagship.`,
      copyrightText: `© ${new Date().getFullYear()} ${storeName}. All rights reserved.`,
      columns: [
        {
          id: "col_shop",
          title: "Catalog",
          links: [
            { id: "l1", label: "All Products", href: "/products" },
            { id: "l2", label: "Collections", href: "/collections" },
            { id: "l3", label: "Offers", href: "/offers" },
          ],
        },
        {
          id: "col_care",
          title: "Client Concierge",
          links: [
            { id: "l4", label: "Track Order", href: "/account/orders" },
            { id: "l5", label: "Returns & Refunds", href: "/returns-and-refunds" },
            { id: "l6", label: "Shipping Policy", href: "/shipping-policy" },
            { id: "l7", label: "Contact Us", href: "/contact" },
          ],
        },
        {
          id: "col_legal",
          title: "House",
          links: [
            { id: "l8", label: "Our Story", href: "/about" },
            { id: "l9", label: "Privacy Policy", href: "/privacy-policy" },
            { id: "l10", label: "Terms of Service", href: "/terms-and-conditions" },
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
    const persistedThemeOverride = await persistThemeOverrideAssets(db, tenantId, rawSlug, themeOverride);
    const starterTheme = buildTenantTheme(storeName, rawSlug, persistedThemeOverride);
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

    // 8. Seed Custom Niche / Imported Products (up to 50) OR 2 Starter Demo Products Scoped Strictly to This Tenant's Sales Channel
    if (seedSamples || customProducts.length > 0) {
      try {
        let productsToCreate: any[] = [];
        if (customProducts.length > 0) {
          productsToCreate = await Promise.all(
            customProducts.slice(0, 50).map(async (cp: any, pIdx: number) => {
              const pTitle = String(cp.title || `${storeName} Edition ${pIdx + 1}`).trim().slice(0, 120);
              const safeTitlePart = pTitle
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-+|-+$/g, "")
                .slice(0, 24)
                .replace(/-+$/g, "");
              const pSlug = `${rawSlug.slice(0, 20)}-${safeTitlePart || "item"}-${pIdx + 1}-${crypto.randomBytes(2).toString("hex")}`
                .replace(/-{2,}/g, "-")
                .replace(/^-+|-+$/g, "");
              const optTitle = String(cp.optionTitle || "Edition");
              const optVals =
                Array.isArray(cp.optionValues) && cp.optionValues.length > 0
                  ? cp.optionValues.map(String).slice(0, 5)
                  : ["Standard"];
              const pricesObj = cp.prices || {};
              const inrAmt = Math.max(1, Number(pricesObj.inr ?? 1499));
              const usdAmt = Math.max(1, Number(pricesObj.usd ?? 22));
              const aedAmt = Math.max(1, Number(pricesObj.aed ?? 79));
              const gbpAmt = Math.max(1, Number(pricesObj.gbp ?? 18));
              const eurAmt = Math.max(1, Number(pricesObj.eur ?? 20));
              const imgUrl = await persistAssetToPg(
                db,
                tenantId,
                String(cp.thumbnail || "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85"),
                `ig_${rawSlug.slice(0, 10)}`
              );

              return {
                title: pTitle,
                handle: pSlug,
                subtitle: String(cp.subtitle || "Curated Edition"),
                description: String(cp.description || `${pTitle} — available direct from ${storeName}.`),
                status: "published" as const,
                thumbnail: imgUrl,
                images: [{ url: imgUrl }],
                sales_channels: [{ id: salesChannel.id }],
                options: [{ title: optTitle, values: optVals }],
                variants: optVals.slice(0, 3).map((val: string, vIdx: number) => ({
                  title: val,
                  sku: `${rawSlug.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5)}-${pIdx + 1}-${vIdx + 1}-${crypto.randomBytes(1).toString("hex").toUpperCase()}`,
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
          );
        } else {
          productsToCreate = [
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
        }

        // Create products in clean batches of 15 for reliability at 20-50 items
        for (let i = 0; i < productsToCreate.length; i += 15) {
          const chunk = productsToCreate.slice(i, i + 15);
          await createProductsWorkflow(req.scope).run({
            input: {
              products: chunk,
            },
          });
        }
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
