/**
 * The Ecom Buddy — Store Appearance & White-Label Theme Engine
 *
 * Persists draft, published versions, and rollback history inside the Hostinger
 * PostgreSQL database via Medusa Admin API (`/admin/theme`), avoiding any ephemeral
 * serverless disk state while preserving safe in-memory fallback defaults.
 */

import {
  ThemeConfig,
  ThemePresetId,
  HeroSlide,
  HomepageSection,
  ThemeVersionRecord,
} from "@the-ecom-buddy/types";
import { THEME_PRESET_SPECS } from "@the-ecom-buddy/ui";

const MEDUSA_BACKEND_URL = (
  process.env.MEDUSA_BACKEND_URL ||
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
  "http://localhost:9000"
).replace(/\/$/, "");

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide_04_wellness",
    isActive: true,
    displayOrder: 1,
    heading: "Botanical Body Lotion & Elixir",
    subheading: "skincare • botanical craft",
    description:
      "Using the power of nature to produce the most beautiful, enduring glow to your skin.",
    ctaLabel: "Shop Now",
    ctaDestination: "/products/botanical-glow-body-lotion",
    desktopImageUrl:
      "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=90",
    mobileImageUrl:
      "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=800&q=85",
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
    description:
      "Engineered with 40mm titanium drivers and 60-hour lossless playback in serene minimalist matte finishes.",
    ctaLabel: "Explore Acoustics",
    ctaDestination: "/products/studio-reference-anc-headphones",
    desktopImageUrl:
      "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1000&q=90",
    mobileImageUrl:
      "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=85",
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
    description:
      "Hand-hammered pure copper cookware and natural stoneware curated directly for discerning modern homes.",
    ctaLabel: "Discover Living",
    ctaDestination: "/products/hammered-copper-carafe-set",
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
    badge: "Master Artisan",
  },
  {
    id: "slide_02_apparel",
    isActive: true,
    displayOrder: 4,
    heading: "Organic Linen & Heritage Textiles",
    subheading: "handwoven • unbleached linen",
    description:
      "Breathable organic linen kurtas, raw tussar silk stoles, and contemporary artisanal silhouettes.",
    ctaLabel: "Shop Heritage Edit",
    ctaDestination: "/categories/apparel-ethnic-wear",
    desktopImageUrl:
      "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1200&q=90",
    mobileImageUrl:
      "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=85",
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
    description:
      "Celebrate timeless traditions with artisanal brass accents, organic delicacies, and bespoke hampers.",
    ctaLabel: "Discover Festive Edit",
    ctaDestination: "/collections/festive-specials",
    desktopImageUrl:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=90",
    mobileImageUrl:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=85",
    textAlignment: "left",
    overlayColor: "#1C1917",
    overlayOpacity: 0,
    textColor: "#15251B",
    buttonBgColor: "#27593B",
    buttonTextColor: "#FFFFFF",
    badge: "Festive Editions",
  },
];

export const DEFAULT_HOMEPAGE_SECTIONS: HomepageSection[] = [
  { id: "sec_hero", type: "hero_slider", title: "Seasonal Campaign", isEnabled: true, displayOrder: 1, config: {} },
  { id: "sec_trust", type: "trust_benefits", title: "Maison Commitments", isEnabled: true, displayOrder: 2, config: {} },
  { id: "sec_categories", type: "featured_categories", title: "Curated Departments", isEnabled: true, displayOrder: 3, config: { limit: 8 } },
  { id: "sec_products", type: "featured_products", title: "Signature Acquisitions", isEnabled: true, displayOrder: 4, config: { limit: 8 } },
  { id: "sec_promo", type: "promotional_banner", title: "Seasonal Archive", isEnabled: true, displayOrder: 5, config: {} },
  { id: "sec_editorial", type: "editorial_story", title: "Philosophy & Heritage", isEnabled: true, displayOrder: 6, config: {} },
  { id: "sec_newsletter", type: "newsletter", title: "The Private Journal", isEnabled: true, displayOrder: 7, config: {} },
];

export function createDefaultThemeConfig(): ThemeConfig {
  const spec = THEME_PRESET_SPECS.velora;
  return {
    id: "theme_cfg_default",
    version: 1,
    status: "published",
    presetId: "velora",
    presetName: spec.name,
    updatedAt: new Date().toISOString(),
    publishedAt: new Date().toISOString(),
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
        instagram: "https://instagram.com/theecombuddy",
        twitter: "https://twitter.com/theecombuddy",
      },
    },
    typography: {
      displayFont: spec.displayFont,
      bodyFont: spec.bodyFont,
      monoFont: "JetBrains Mono",
      headingWeight: "semibold",
      bodySize: "base",
    },
    colors: { ...spec.defaultColors },
    styling: {
      borderRadius: spec.borderRadius,
      buttonStyle: spec.buttonStyle,
      cardStyle: spec.cardStyle,
      headerStyle: spec.headerStyle,
    },
    announcement: {
      enabled: true,
      text: "COMPLIMENTARY EXPRESS DELIVERY & DOORSTEP EXCHANGES ACROSS INDIA • PRIVATE PRIVILEGE: CODE ARCHIVE15",
      linkUrl: "/products",
      bgColor: "#C28E5C",
      textColor: "#FFFFFF",
      closeable: true,
    },
    navigation: {
      menuItems: [
        { id: "nav_home", label: "Home", href: "/" },
        { id: "nav_products", label: "Products", href: "/products" },
        { id: "nav_collections", label: "Collections", href: "/collections" },
        { id: "nav_offers", label: "Offers", href: "/offers", badge: "SALE" },
        { id: "nav_contact", label: "Contacts", href: "/contact" },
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
      slides: [...DEFAULT_HERO_SLIDES],
    },
    sections: [...DEFAULT_HOMEPAGE_SECTIONS],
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
      showNewsletter: true,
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

export function sanitizeInput(input: any): any {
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
    const res: Record<string, any> = {};
    for (const key of Object.keys(input)) res[key] = sanitizeInput(input[key]);
    return res;
  }
  return input;
}

export class ThemeService {
  private buildHeaders(token?: string): Record<string, string> {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return headers;
  }

  async getTheme(status: "draft" | "published" = "draft", token?: string): Promise<ThemeConfig> {
    try {
      const res = await fetch(`${MEDUSA_BACKEND_URL}/admin/theme?status=${status}`, {
        headers: this.buildHeaders(token),
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.theme) return data.theme as ThemeConfig;
      }
    } catch (err: any) {
      console.warn("[theme-service] Backend GET warning:", err?.message);
    }
    return createDefaultThemeConfig();
  }

  async saveDraft(
    updates: Partial<ThemeConfig>,
    userId: string = "admin@theecombuddy.com",
    token?: string
  ): Promise<ThemeConfig> {
    const sanitized = sanitizeInput(updates);
    const res = await fetch(`${MEDUSA_BACKEND_URL}/admin/theme`, {
      method: "POST",
      headers: this.buildHeaders(token),
      body: JSON.stringify({ action: "save_draft", updates: sanitized, user_id: userId }),
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.theme) {
      throw new Error(data?.message || `Failed to save theme draft (HTTP ${res.status})`);
    }
    return data.theme as ThemeConfig;
  }

  async publishTheme(userId: string = "admin@theecombuddy.com", token?: string): Promise<ThemeConfig> {
    const res = await fetch(`${MEDUSA_BACKEND_URL}/admin/theme`, {
      method: "POST",
      headers: this.buildHeaders(token),
      body: JSON.stringify({ action: "publish", user_id: userId }),
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.theme) {
      throw new Error(data?.message || `Failed to publish theme (HTTP ${res.status})`);
    }
    return data.theme as ThemeConfig;
  }

  async rollbackToVersion(
    version: number,
    userId: string = "admin@theecombuddy.com",
    token?: string
  ): Promise<ThemeConfig> {
    const res = await fetch(`${MEDUSA_BACKEND_URL}/admin/theme`, {
      method: "POST",
      headers: this.buildHeaders(token),
      body: JSON.stringify({ action: "rollback", version, user_id: userId }),
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.theme) {
      throw new Error(data?.message || `Failed to rollback theme to v${version}`);
    }
    return data.theme as ThemeConfig;
  }

  async getHistory(token?: string): Promise<ThemeVersionRecord[]> {
    try {
      const res = await fetch(`${MEDUSA_BACKEND_URL}/admin/theme?status=draft`, {
        headers: this.buildHeaders(token),
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.history)) return data.history;
      }
    } catch (err: any) {
      console.warn("[theme-service] Backend history warning:", err?.message);
    }
    return [];
  }

  async applyPreset(
    presetId: ThemePresetId,
    userId: string = "admin@theecombuddy.com",
    token?: string,
    mode: "full" | "style_only" = "full"
  ): Promise<ThemeConfig> {
    const spec = THEME_PRESET_SPECS[presetId];
    if (!spec) {
      throw new Error(`Unsupported theme preset: ${presetId}`);
    }

    const currentDraft = await this.getTheme("draft", token);
    const updated: Partial<ThemeConfig> = {
      presetId,
      presetName: spec.name,
      typography: {
        ...currentDraft.typography,
        displayFont: spec.displayFont,
        bodyFont: spec.bodyFont,
      },
      colors: {
        ...currentDraft.colors,
        ...spec.defaultColors,
      },
      styling: {
        ...currentDraft.styling,
        borderRadius: spec.borderRadius,
        buttonStyle: spec.buttonStyle,
        cardStyle: spec.cardStyle,
        headerStyle: spec.headerStyle,
        heroStyle: spec.heroStyle,
        productAspect: spec.productAspect,
        gridColumns: spec.gridColumns,
      },
    };

    if (mode === "full") {
      updated.announcement = {
        ...currentDraft.announcement,
        ...spec.starterAnnouncement,
      };
      updated.heroSlider = {
        ...(currentDraft.heroSlider || {
          autoplay: true,
          autoplaySpeed: 5000,
          showArrows: true,
          showDots: true,
          slides: [],
        }),
        slides: spec.starterSlides.map((s) => ({ ...s })),
      };
      updated.sections = spec.starterSections.map((s) => ({
        ...s,
        config: s.config ? { ...s.config } : {},
      }));
    }

    return await this.saveDraft(updated, userId, token);
  }

  async addSlide(slideData: Partial<HeroSlide>, userId?: string, token?: string): Promise<HeroSlide> {
    const draft = await this.getTheme("draft", token);
    const slides = draft.heroSlider?.slides || [];

    const newSlide: HeroSlide = {
      id: `slide_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      isActive: slideData.isActive !== false,
      displayOrder: slides.length + 1,
      heading: sanitizeInput(slideData.heading || "Special Seasonal Feature"),
      subheading: sanitizeInput(slideData.subheading || "EXCLUSIVE PROMOTION"),
      description: sanitizeInput(
        slideData.description || "Discover hand-curated selections backed by verified quality and fast delivery."
      ),
      ctaLabel: sanitizeInput(slideData.ctaLabel || "Shop Collection"),
      ctaDestination: sanitizeInput(slideData.ctaDestination || "/products"),
      desktopImageUrl:
        slideData.desktopImageUrl ||
        "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=90",
      mobileImageUrl:
        slideData.mobileImageUrl ||
        "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=800&q=85",
      textAlignment: slideData.textAlignment || "left",
      overlayColor: slideData.overlayColor || "#1C1917",
      overlayOpacity: Number(slideData.overlayOpacity ?? 0),
      textColor: slideData.textColor || "#15251B",
      buttonBgColor: slideData.buttonBgColor || draft.colors.brandPrimary || "#27593B",
      buttonTextColor: slideData.buttonTextColor || "#FFFFFF",
      badge: sanitizeInput(slideData.badge || "Featured"),
      schedule: slideData.schedule || {},
    };

    await this.saveDraft(
      { heroSlider: { ...draft.heroSlider, slides: [...slides, newSlide] } },
      userId,
      token
    );

    return newSlide;
  }

  async updateSlide(
    slideId: string,
    updates: Partial<HeroSlide>,
    userId?: string,
    token?: string
  ): Promise<HeroSlide> {
    const draft = await this.getTheme("draft", token);
    const slides = draft.heroSlider?.slides || [];
    const index = slides.findIndex((s) => s.id === slideId);
    if (index === -1) throw new Error(`Slide '${slideId}' not found`);

    const sanitized = sanitizeInput(updates);
    const updatedSlide: HeroSlide = { ...slides[index], ...sanitized };
    slides[index] = updatedSlide;

    await this.saveDraft({ heroSlider: { ...draft.heroSlider, slides } }, userId, token);
    return updatedSlide;
  }

  async deleteSlide(slideId: string, userId?: string, token?: string): Promise<boolean> {
    const draft = await this.getTheme("draft", token);
    const slides = draft.heroSlider?.slides || [];
    const filtered = slides.filter((s) => s.id !== slideId);
    if (filtered.length === slides.length) throw new Error(`Slide '${slideId}' not found`);

    const reordered = filtered.map((s, idx) => ({ ...s, displayOrder: idx + 1 }));
    await this.saveDraft({ heroSlider: { ...draft.heroSlider, slides: reordered } }, userId, token);
    return true;
  }

  async reorderSlides(slideIds: string[], userId?: string, token?: string): Promise<HeroSlide[]> {
    const draft = await this.getTheme("draft", token);
    const slides = draft.heroSlider?.slides || [];
    const slideMap = new Map(slides.map((s) => [s.id, s]));

    const reordered: HeroSlide[] = [];
    slideIds.forEach((id, index) => {
      const slide = slideMap.get(id);
      if (slide) reordered.push({ ...slide, displayOrder: index + 1 });
    });
    slides.forEach((s) => {
      if (!slideIds.includes(s.id)) reordered.push({ ...s, displayOrder: reordered.length + 1 });
    });

    await this.saveDraft({ heroSlider: { ...draft.heroSlider, slides: reordered } }, userId, token);
    return reordered;
  }

  async reorderSections(sectionIds: string[], userId?: string, token?: string): Promise<HomepageSection[]> {
    const draft = await this.getTheme("draft", token);
    const sections = draft.sections || DEFAULT_HOMEPAGE_SECTIONS;
    const secMap = new Map(sections.map((s) => [s.id, s]));

    const reordered: HomepageSection[] = [];
    sectionIds.forEach((id, idx) => {
      const sec = secMap.get(id);
      if (sec) reordered.push({ ...sec, displayOrder: idx + 1 });
    });
    sections.forEach((s) => {
      if (!sectionIds.includes(s.id)) reordered.push({ ...s, displayOrder: reordered.length + 1 });
    });

    await this.saveDraft({ sections: reordered }, userId, token);
    return reordered;
  }

  async addSection(
    sectionData: { type: HomepageSection["type"]; title?: string; subtitle?: string; config?: Record<string, any> },
    userId?: string,
    token?: string
  ): Promise<HomepageSection[]> {
    const draft = await this.getTheme("draft", token);
    const sections = [...(draft.sections || DEFAULT_HOMEPAGE_SECTIONS)];
    const newSec: HomepageSection = {
      id: `sec_${sectionData.type}_${Date.now()}`,
      type: sectionData.type,
      title: sanitizeInput(sectionData.title || sectionData.type.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())),
      subtitle: sanitizeInput(sectionData.subtitle || ""),
      isEnabled: true,
      displayOrder: sections.length + 1,
      config: sectionData.config || {},
    };
    const nextSections = [...sections, newSec];
    await this.saveDraft({ sections: nextSections }, userId, token);
    return nextSections;
  }

  async deleteSection(sectionId: string, userId?: string, token?: string): Promise<HomepageSection[]> {
    const draft = await this.getTheme("draft", token);
    const sections = draft.sections || DEFAULT_HOMEPAGE_SECTIONS;
    const filtered = sections
      .filter((s) => s.id !== sectionId)
      .map((s, idx) => ({ ...s, displayOrder: idx + 1 }));
    await this.saveDraft({ sections: filtered }, userId, token);
    return filtered;
  }
}

export const themeService = new ThemeService();
