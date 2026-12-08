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

async function ensureThemeTable(): Promise<void> {
  if (schemaReady) return;
  const db = getPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS theme_configurations (
      id VARCHAR(64) PRIMARY KEY,
      version INTEGER NOT NULL DEFAULT 1,
      status VARCHAR(20) NOT NULL DEFAULT 'draft',
      preset_id VARCHAR(50) NOT NULL DEFAULT 'velora',
      name VARCHAR(255) NOT NULL,
      theme_data JSONB NOT NULL,
      created_by VARCHAR(255) DEFAULT 'admin@theecombuddy.com',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      published_at TIMESTAMPTZ
    );
    ALTER TABLE theme_configurations ADD COLUMN IF NOT EXISTS tenant_id VARCHAR(64) NOT NULL DEFAULT 'ten_flagship';
  `);
  schemaReady = true;
}

function sanitizeInput(input: any): any {
  if (typeof input === "string") {
    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
      .replace(/javascript:/gi, "")
      .replace(/vbscript:/gi, "")
      .replace(/data:text\/html/gi, "data:text/plain")
      .replace(/on\w+="[^"]*"/gi, "")
      .replace(/on\w+='[^']*'/gi, "");
  }
  if (Array.isArray(input)) return input.map(sanitizeInput);
  if (input !== null && typeof input === "object") {
    const out: Record<string, any> = {};
    for (const k of Object.keys(input)) out[k] = sanitizeInput(input[k]);
    return out;
  }
  return input;
}

function buildDefaultTheme(): Record<string, any> {
  const now = new Date().toISOString();
  return {
    id: "theme_cfg_default",
    version: 1,
    status: "published",
    presetId: "velora",
    presetName: "Velora Minimal Luxury",
    updatedAt: now,
    publishedAt: now,
    identity: {
      storeName: "The Ecom Buddy",
      tagline: "Curated Editions for Enduring Living",
      logoUrl: "/images/logo.svg",
      faviconUrl: "/favicon.ico",
      contactEmail: "care@theecombuddy.in",
      contactPhone: "+91 98765 12345",
      contactAddress: "Maker Maxity, BKC, Mumbai, MH 400051",
      businessHours: "Mon - Sat: 9:00 AM - 7:00 PM IST",
      socialLinks: {
        twitter: "https://twitter.com/theecombuddy",
        instagram: "https://instagram.com/theecombuddy",
      },
    },
    typography: {
      displayFont: "Playfair Display",
      bodyFont: "Plus Jakarta Sans",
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
    },
    styling: {
      borderRadius: "md",
      buttonStyle: "rounded",
      cardStyle: "tactile",
      headerStyle: "floating",
    },
    announcement: {
      enabled: true,
      text: "COMPLIMENTARY EXPRESS DELIVERY & DOORSTEP EXCHANGES ACROSS INDIA • PRIVATE PRIVILEGE: CODE ARCHIVE15",
      bgColor: "#C28E5C",
      textColor: "#FFFFFF",
      closeable: true,
      linkUrl: "/products",
    },
    navigation: {
      menuItems: [
        { id: "nav_home", href: "/", label: "Home" },
        { id: "nav_products", href: "/products", label: "Products" },
        { id: "nav_collections", href: "/collections", label: "Collections" },
        { id: "nav_offers", href: "/offers", label: "Offers", badge: "SALE" },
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
          id: "slide_04_wellness",
          isActive: true,
          displayOrder: 1,
          heading: "Botanical Body Lotion & Elixir",
          subheading: "skincare • botanical craft",
          description: "Using the power of nature to produce the most beautiful, enduring glow to your skin.",
          ctaLabel: "Shop Now",
          ctaDestination: "/products/botanical-glow-body-lotion",
          desktopImageUrl: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=90",
          mobileImageUrl: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=800&q=85",
          textAlignment: "left",
          overlayColor: "#1C1917",
          overlayOpacity: 0,
          textColor: "#15251B",
          buttonBgColor: "#27593B",
          buttonTextColor: "#FFFFFF",
          badge: "100% Organic Botanical",
        },
        {
          id: "slide_03_audio",
          isActive: true,
          displayOrder: 2,
          heading: "Studio Acoustics & Lossless Audio",
          subheading: "precision fidelity • titanium drivers",
          description: "Engineered with 40mm titanium drivers and 60-hour lossless playback in serene minimalist matte finishes.",
          ctaLabel: "Explore Acoustics",
          ctaDestination: "/products/studio-reference-anc-headphones",
          desktopImageUrl: "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1000&q=90",
          mobileImageUrl: "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=85",
          textAlignment: "left",
          overlayColor: "#1C1917",
          overlayOpacity: 0,
          textColor: "#15251B",
          buttonBgColor: "#27593B",
          buttonTextColor: "#FFFFFF",
          badge: "Audiophile Grade",
        },
        {
          id: "slide_01_living",
          isActive: true,
          displayOrder: 3,
          heading: "Artisanal Living & Pure Copper",
          subheading: "heirloom craft • slow living",
          description: "Hand-hammered pure copper cookware and natural stoneware curated directly for discerning modern homes.",
          ctaLabel: "Discover Living",
          ctaDestination: "/products/hammered-copper-carafe-set",
          desktopImageUrl: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1000&q=90",
          mobileImageUrl: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=85",
          textAlignment: "left",
          overlayColor: "#1C1917",
          overlayOpacity: 0,
          textColor: "#15251B",
          buttonBgColor: "#27593B",
          buttonTextColor: "#FFFFFF",
          badge: "Master Artisan",
        },
        {
          id: "slide_02_apparel",
          isActive: true,
          displayOrder: 4,
          heading: "Organic Linen & Heritage Textiles",
          subheading: "handwoven • unbleached linen",
          description: "Breathable organic linen kurtas, raw tussar silk stoles, and contemporary artisanal silhouettes.",
          ctaLabel: "Shop Heritage Edit",
          ctaDestination: "/categories/apparel-ethnic-wear",
          desktopImageUrl: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1200&q=90",
          mobileImageUrl: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=85",
          textAlignment: "left",
          overlayColor: "#1C1917",
          overlayOpacity: 0,
          textColor: "#15251B",
          buttonBgColor: "#27593B",
          buttonTextColor: "#FFFFFF",
          badge: "Handloom Certified",
        },
        {
          id: "slide_05_festive",
          isActive: true,
          displayOrder: 5,
          heading: "Handcrafted Festive Gift Boxes",
          subheading: "curated gifting • brass accents",
          description: "Celebrate timeless traditions with artisanal brass accents, organic delicacies, and bespoke hampers.",
          ctaLabel: "Discover Festive Edit",
          ctaDestination: "/collections/festive-specials",
          desktopImageUrl: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=90",
          mobileImageUrl: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=85",
          textAlignment: "left",
          overlayColor: "#1C1917",
          overlayOpacity: 0,
          textColor: "#15251B",
          buttonBgColor: "#27593B",
          buttonTextColor: "#FFFFFF",
          badge: "Festive Editions",
        },
      ],
    },
    sections: [
      { id: "sec_hero", type: "hero_slider", title: "Seasonal Campaign", isEnabled: true, displayOrder: 1, config: {} },
      { id: "sec_trust", type: "trust_benefits", title: "Maison Commitments", isEnabled: true, displayOrder: 2, config: {} },
      { id: "sec_categories", type: "featured_categories", title: "Curated Departments", isEnabled: true, displayOrder: 3, config: { limit: 8 } },
      { id: "sec_products", type: "featured_products", title: "Signature Acquisitions", isEnabled: true, displayOrder: 4, config: { limit: 8 } },
      { id: "sec_promo", type: "promotional_banner", title: "Seasonal Archive", isEnabled: true, displayOrder: 5, config: {} },
      { id: "sec_editorial", type: "editorial_story", title: "Philosophy & Heritage", isEnabled: true, displayOrder: 6, config: {} },
      { id: "sec_newsletter", type: "newsletter", title: "The Private Journal", isEnabled: true, displayOrder: 7, config: {} },
    ],
    footer: {
      tagline: "Curators of enduring textiles, studio acoustics, and slow-crafted home objects designed for timeless living.",
      copyrightText: "© 2026 The Ecom Buddy. All rights reserved.",
      columns: [
        {
          id: "col_departments",
          title: "Departments",
          links: [
            { id: "col_link_1", label: "Artisanal Living", href: "/categories/home-kitchen-living" },
            { id: "col_link_2", label: "Heritage Apparel", href: "/categories/apparel-ethnic-wear" },
            { id: "col_link_3", label: "Studio Acoustics", href: "/categories/electronics-audio" },
            { id: "col_link_4", label: "Botanical Wellness", href: "/categories/health-ayurvedic-wellness" },
            { id: "col_link_5", label: "Festive Archive", href: "/collections/festive-specials" },
          ],
        },
        {
          id: "col_concierge",
          title: "Client Care",
          links: [
            { id: "col_link_6", label: "Order Tracking", href: "/account/orders" },
            { id: "col_link_7", label: "Doorstep Exchanges", href: "/returns-and-refunds" },
            { id: "col_link_8", label: "Shipping & Transit", href: "/shipping-policy" },
            { id: "col_link_9", label: "Care & Preservation", href: "/faq" },
            { id: "col_link_10", label: "Client Concierge", href: "/contact" },
          ],
        },
        {
          id: "col_maison",
          title: "The Maison",
          links: [
            { id: "col_link_11", label: "Our Philosophy", href: "/about" },
            { id: "col_link_12", label: "Artisan Partners", href: "/about" },
            { id: "col_link_13", label: "Terms of Service", href: "/terms-and-conditions" },
            { id: "col_link_14", label: "Privacy Policy", href: "/privacy-policy" },
            { id: "col_link_15", label: "Cancellation Policy", href: "/cancellation-policy" },
          ],
        },
      ],
      showNewsletter: false,
      newsletterTitle: "The Private Journal",
      newsletterSubtitle: "Curated acquisitions and private client previews.",
      showPaymentIcons: true,
    },
    domain: {
      primaryDomain: "theecombuddy.in",
      sslStatus: "active",
    },
  };
}

function hydrateRow(row: any): Record<string, any> {
  return {
    ...(row.theme_data || {}),
    id: row.id,
    version: row.version,
    status: row.status,
    presetId: row.preset_id,
    presetName: row.name,
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString(),
    publishedAt: row.published_at ? new Date(row.published_at).toISOString() : null,
  };
}

async function getOrBootstrapTheme(db: Pool, status: "draft" | "published", tenantId: string) {
  const res = await db.query(
    "SELECT id, version, status, preset_id, name, theme_data, updated_at, published_at FROM theme_configurations WHERE status = $1 AND COALESCE(tenant_id, 'ten_flagship') = $2 ORDER BY version DESC LIMIT 1",
    [status, tenantId]
  );
  if (res.rows.length > 0) return hydrateRow(res.rows[0]);

  if (status === "draft") {
    const pubRes = await db.query(
      "SELECT id, version, status, preset_id, name, theme_data, updated_at, published_at FROM theme_configurations WHERE status = 'published' AND COALESCE(tenant_id, 'ten_flagship') = $1 ORDER BY version DESC LIMIT 1",
      [tenantId]
    );
    if (pubRes.rows.length > 0) {
      const pubRow = pubRes.rows[0];
      const draftId = `theme_cfg_draft_${tenantId}_${Date.now()}`;
      const draftData = { ...pubRow.theme_data, id: draftId, status: "draft", publishedAt: null };
      await db.query(
        `INSERT INTO theme_configurations (id, tenant_id, version, status, preset_id, name, theme_data, created_by, created_at, updated_at)
         VALUES ($1, $2, $3, 'draft', $4, $5, $6::jsonb, 'system', NOW(), NOW())`,
        [draftId, tenantId, pubRow.version, pubRow.preset_id, pubRow.name, JSON.stringify(draftData)]
      );
      return { ...draftData, updatedAt: new Date().toISOString() };
    }
  }

  const def = buildDefaultTheme();
  if (tenantId !== "ten_flagship") {
    try {
      const tRes = await db.query("SELECT store_name, slug FROM saas_tenants WHERE id = $1 LIMIT 1", [tenantId]);
      if (tRes.rows[0]?.store_name) {
        def.identity.storeName = tRes.rows[0].store_name;
        def.identity.contactEmail = `support@${tRes.rows[0].slug}.theecombuddy.com`;
      }
    } catch {}
  }
  const pubId = `theme_cfg_v1_${tenantId}_${Date.now()}`;
  const draftId = `theme_cfg_draft_${tenantId}_init`;
  await db.query(
    `INSERT INTO theme_configurations (id, tenant_id, version, status, preset_id, name, theme_data, created_by, created_at, updated_at, published_at)
     VALUES ($1, $2, 1, 'published', $3, $4, $5::jsonb, 'system', NOW(), NOW(), NOW())
     ON CONFLICT (id) DO NOTHING`,
    [pubId, tenantId, def.presetId, def.presetName, JSON.stringify({ ...def, id: pubId, status: "published" })]
  );
  await db.query(
    `INSERT INTO theme_configurations (id, tenant_id, version, status, preset_id, name, theme_data, created_by, created_at, updated_at)
     VALUES ($1, $2, 1, 'draft', $3, $4, $5::jsonb, 'system', NOW(), NOW())
     ON CONFLICT (id) DO NOTHING`,
    [draftId, tenantId, def.presetId, def.presetName, JSON.stringify({ ...def, id: draftId, status: "draft", publishedAt: null })]
  );
  return status === "published" ? { ...def, id: pubId, status: "published" } : { ...def, id: draftId, status: "draft", publishedAt: null };
}

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureThemeTable();
    const db = getPool();
    const tenantId = (req as any).tenant_id || "ten_flagship";
    const status = (req.query as any)?.status === "published" ? "published" : "draft";
    const theme = await getOrBootstrapTheme(db, status, tenantId);

    const histRes = await db.query(
      `SELECT id, version, status, preset_id, name, created_by, created_at, published_at
       FROM theme_configurations
       WHERE COALESCE(tenant_id, 'ten_flagship') = $1
       ORDER BY version DESC, created_at DESC
       LIMIT 30`,
      [tenantId]
    );

    const history = histRes.rows.map((row: any) => ({
      id: row.id,
      version: row.version,
      status: row.status,
      presetId: row.preset_id,
      name: row.name,
      createdBy: row.created_by,
      createdAt: new Date(row.created_at).toISOString(),
      publishedAt: row.published_at ? new Date(row.published_at).toISOString() : null,
    }));

    return res.status(200).json({ theme, history });
  } catch (err: any) {
    console.error("[admin/theme] GET error:", err?.message || err);
    return res.status(500).json({ message: err?.message || "Failed to load theme" });
  }
};

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureThemeTable();
    const db = getPool();
    const tenantId = (req as any).tenant_id || "ten_flagship";
    const body = (req.body || {}) as Record<string, any>;
    const action = String(body.action || "save_draft").trim();
    const userId = String(body.user_id || "admin@theecombuddy.com").trim();

    if (action === "save_draft") {
      const current = await getOrBootstrapTheme(db, "draft", tenantId);
      const sanitized = sanitizeInput(body.updates || {});
      const merged: Record<string, any> = {
        ...current,
        ...sanitized,
        id: current.id || `theme_cfg_draft_${tenantId}_${Date.now()}`,
        status: "draft",
        updatedAt: new Date().toISOString(),
        identity: { ...(current.identity || {}), ...(sanitized.identity || {}) },
        typography: { ...(current.typography || {}), ...(sanitized.typography || {}) },
        colors: { ...(current.colors || {}), ...(sanitized.colors || {}) },
        styling: { ...(current.styling || {}), ...(sanitized.styling || {}) },
        announcement: { ...(current.announcement || {}), ...(sanitized.announcement || {}) },
        navigation: { ...(current.navigation || {}), ...(sanitized.navigation || {}) },
        heroSlider: { ...(current.heroSlider || {}), ...(sanitized.heroSlider || {}) },
        sections: sanitized.sections || current.sections,
        footer: { ...(current.footer || {}), ...(sanitized.footer || {}) },
        domain: { ...(current.domain || {}), ...(sanitized.domain || {}) },
      };

      const check = await db.query(
        "SELECT id FROM theme_configurations WHERE status = 'draft' AND COALESCE(tenant_id, 'ten_flagship') = $1 LIMIT 1",
        [tenantId]
      );
      if (check.rows.length > 0) {
        await db.query(
          `UPDATE theme_configurations
           SET preset_id = $1, name = $2, theme_data = $3::jsonb, updated_at = NOW(), created_by = $4
           WHERE status = 'draft' AND COALESCE(tenant_id, 'ten_flagship') = $5`,
          [merged.presetId || "velora", merged.presetName || "Custom Theme", JSON.stringify(merged), userId, tenantId]
        );
      } else {
        await db.query(
          `INSERT INTO theme_configurations (id, tenant_id, version, status, preset_id, name, theme_data, created_by, created_at, updated_at)
           VALUES ($1, $2, $3, 'draft', $4, $5, $6::jsonb, $7, NOW(), NOW())`,
          [merged.id, tenantId, merged.version || 1, merged.presetId || "velora", merged.presetName || "Custom Theme", JSON.stringify(merged), userId]
        );
      }

      return res.status(200).json({ theme: merged });
    }

    if (action === "publish") {
      const draft = await getOrBootstrapTheme(db, "draft", tenantId);
      const now = new Date().toISOString();
      const maxRes = await db.query(
        "SELECT COALESCE(MAX(version), 0)::int as max_ver FROM theme_configurations WHERE COALESCE(tenant_id, 'ten_flagship') = $1",
        [tenantId]
      );
      const nextVersion = Number(maxRes.rows[0]?.max_ver || 0) + 1;

      await db.query(
        "UPDATE theme_configurations SET status = 'archived' WHERE status = 'published' AND COALESCE(tenant_id, 'ten_flagship') = $1",
        [tenantId]
      );

      const pubId = `theme_cfg_v${nextVersion}_${tenantId}_${Date.now()}`;
      const publishedConfig = {
        ...draft,
        id: pubId,
        version: nextVersion,
        status: "published",
        updatedAt: now,
        publishedAt: now,
      };

      await db.query(
        `INSERT INTO theme_configurations (id, tenant_id, version, status, preset_id, name, theme_data, created_by, created_at, updated_at, published_at)
         VALUES ($1, $2, $3, 'published', $4, $5, $6::jsonb, $7, NOW(), NOW(), NOW())`,
        [
          pubId,
          tenantId,
          nextVersion,
          publishedConfig.presetId || "velora",
          publishedConfig.presetName || "Custom Theme",
          JSON.stringify(publishedConfig),
          userId,
        ]
      );

      await db.query(
        `UPDATE theme_configurations SET version = $1, theme_data = $2::jsonb, updated_at = NOW() WHERE status = 'draft' AND COALESCE(tenant_id, 'ten_flagship') = $3`,
        [nextVersion, JSON.stringify({ ...publishedConfig, status: "draft" }), tenantId]
      );

      return res.status(200).json({ theme: publishedConfig });
    }

    if (action === "rollback") {
      const version = Number(body.version);
      if (!version || isNaN(version) || version < 1) {
        return res.status(400).json({ message: "Valid target version number required" });
      }
      const targetRes = await db.query(
        "SELECT id, version, preset_id, name, theme_data FROM theme_configurations WHERE version = $1 AND COALESCE(tenant_id, 'ten_flagship') = $2 ORDER BY created_at DESC LIMIT 1",
        [version, tenantId]
      );
      if (targetRes.rows.length === 0) {
        return res.status(404).json({ message: `Theme version ${version} not found` });
      }
      const targetRow = targetRes.rows[0];
      const rolledDraft = {
        ...(targetRow.theme_data || {}),
        id: `theme_cfg_draft_${tenantId}_${Date.now()}`,
        status: "draft",
        presetId: targetRow.preset_id,
        presetName: targetRow.name,
        updatedAt: new Date().toISOString(),
      };
      await db.query(
        `UPDATE theme_configurations
         SET preset_id = $1, name = $2, theme_data = $3::jsonb, updated_at = NOW(), created_by = $4
         WHERE status = 'draft' AND COALESCE(tenant_id, 'ten_flagship') = $5`,
        [rolledDraft.presetId, rolledDraft.presetName, JSON.stringify(rolledDraft), userId, tenantId]
      );
      return res.status(200).json({ theme: rolledDraft });
    }

    return res.status(400).json({ message: `Unsupported theme action: ${action}` });
  } catch (err: any) {
    console.error("[admin/theme] POST error:", err?.message || err);
    return res.status(500).json({ message: err?.message || "Failed to update theme" });
  }
};
