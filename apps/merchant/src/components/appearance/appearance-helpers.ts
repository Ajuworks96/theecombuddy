import type { SectionType, ThemeConfig, ThemePresetId } from "@the-ecom-buddy/types";
import type { ThemePresetSpec } from "@the-ecom-buddy/ui";

export const CARD_CLS =
  "bg-white border border-slate-200 rounded-2xl shadow-2xs";
export const SUBCARD_CLS =
  "bg-slate-50 border border-slate-200/90 rounded-xl";
export const LABEL_CLS =
  "block text-xs font-semibold text-slate-700 mb-1.5";
export const HELP_CLS =
  "text-[11px] text-slate-500 leading-relaxed";
export const INPUT_CLS =
  "w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10 transition";
export const BTN_PRIMARY_CLS =
  "inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-2xs transition cursor-pointer";
export const BTN_DARK_CLS =
  "inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-2xs transition cursor-pointer";
export const BTN_SECONDARY_CLS =
  "inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 shadow-2xs transition cursor-pointer";

export interface FriendlyPresetCopy {
  bestFor: string;
  shortDesc: string;
  layoutBadge: string;
}

export const FRIENDLY_PRESET_COPY: Partial<Record<ThemePresetId, FriendlyPresetCopy>> = {
  obsidian_bento: {
    bestFor: "Lifestyle & Mixed Stores",
    shortDesc: "Clean light top section paired with a striking dark highlight grid for featured items.",
    layoutBadge: "Card Stack + Mosaic",
  },
  velora: {
    bestFor: "Boutiques & Luxury",
    shortDesc: "Soft cream background and magazine-style serif titles ideal for fashion and gift brands.",
    layoutBadge: "Editorial Magazine",
  },
  atelier_fashion: {
    bestFor: "Clothing & Runways",
    shortDesc: "Bold black-and-white lookbook style that keeps all attention on your product photography.",
    layoutBadge: "Lookbook Gallery",
  },
  volt_tech: {
    bestFor: "Electronics & Gadgets",
    shortDesc: "Crisp daylight layout with wide product photos built for tech specs and accessories.",
    layoutBadge: "Clean Product Split",
  },
  crescendo: {
    bestFor: "Audio, Gaming & Gear",
    shortDesc: "Sleek dark background with warm gold buttons that make studio hardware pop.",
    layoutBadge: "Dark Studio Split",
  },
  aero_step: {
    bestFor: "Sneakers & Activewear",
    shortDesc: "High-impact full-width poster banners crafted for fresh drops and sports apparel.",
    layoutBadge: "Bold Drop Posters",
  },
  pure_botanica: {
    bestFor: "Skincare & Wellness",
    shortDesc: "Calm sage greens and soft arched photo frames tailored for beauty, serums, and organic care.",
    layoutBadge: "Soft Botanical Arch",
  },
  luxe_jewel: {
    bestFor: "Jewellery & Watches",
    shortDesc: "Deep black velvet feel accented with antique gold typography for fine jewellery.",
    layoutBadge: "Luxury Gold Velvet",
  },
  harvest_market: {
    bestFor: "Coffee, Food & Pantry",
    shortDesc: "Warm natural cream tones and earthy accents for spices, gourmet packs, and hampers.",
    layoutBadge: "Warm Artisan Split",
  },
  philox: {
    bestFor: "Everyday Online Shops",
    shortDesc: "Bright, trustworthy storefront focused on offers, reviews, and high-converting product bundles.",
    layoutBadge: "All-Purpose D2C",
  },
};

export const FRIENDLY_SECTION_META: Record<SectionType, { label: string; desc: string }> = {
  hero_slider: {
    label: "Top Banner Slideshow",
    desc: "Main full-width rotating banners shown at the top of your storefront",
  },
  featured_products: {
    label: "Featured Products Grid",
    desc: "Showcases handpicked items from your store catalog",
  },
  new_arrivals: {
    label: "New Arrivals",
    desc: "Automatically displays your freshest added products",
  },
  best_sellers: {
    label: "Best Sellers",
    desc: "Highlights popular products your buyers love most",
  },
  featured_categories: {
    label: "Shop by Category",
    desc: "Visual category cards so shoppers can browse by department",
  },
  promotional_banner: {
    label: "Sale & Coupon Banner",
    desc: "Bold offer banner with an easy one-click discount code",
  },
  split_promo_grid: {
    label: "Two-Column Highlight Banners",
    desc: "Side-by-side collection cards with photos and buttons",
  },
  bento_showcase: {
    label: "Mosaic Spotlight Grid",
    desc: "Magazine-style multi-tile showcase for key items & brand highlights",
  },
  editorial_story: {
    label: "Your Brand Story",
    desc: "Share your craft, quality standards, and story with two photos",
  },
  testimonials_row: {
    label: "Customer Reviews",
    desc: "Real star ratings and buyer testimonials for social proof",
  },
  faq_accordion: {
    label: "Questions & Answers (FAQ)",
    desc: "Expandable answers about shipping speed, returns, and COD",
  },
  trust_benefits: {
    label: "Store Promises Bar",
    desc: "Highlight free shipping, easy returns, and secure payments",
  },
  newsletter: {
    label: "Email Sign-up Box",
    desc: "Grow your customer email list for launches and festive sales",
  },
  footer: {
    label: "Store Footer",
    desc: "Bottom navigation links, support details, and copyright",
  },
};

export function getFriendlyGridLabel(spec: ThemePresetSpec): string {
  const aspect =
    spec.productAspect === "portrait"
      ? "Tall photos"
      : spec.productAspect === "landscape"
        ? "Wide photos"
        : "Square photos";
  return `${spec.gridColumns} per row • ${aspect}`;
}

export function buildThemeFromPresetSpec(
  baseTheme: ThemeConfig,
  spec: ThemePresetSpec
): ThemeConfig {
  return {
    ...baseTheme,
    presetId: spec.id,
    presetName: spec.name,
    colors: { ...spec.defaultColors },
    typography: {
      ...baseTheme.typography,
      displayFont: spec.displayFont,
      bodyFont: spec.bodyFont,
    },
    styling: {
      ...baseTheme.styling,
      borderRadius: spec.borderRadius,
      buttonStyle: spec.buttonStyle,
      cardStyle: spec.cardStyle,
      headerStyle: spec.headerStyle,
      heroStyle: spec.heroStyle,
      productAspect: spec.productAspect,
      gridColumns: spec.gridColumns,
    },
    announcement: spec.starterAnnouncement
      ? { ...spec.starterAnnouncement }
      : baseTheme.announcement,
    heroSlider: {
      ...baseTheme.heroSlider,
      slides: spec.starterSlides?.length ? spec.starterSlides : baseTheme.heroSlider?.slides || [],
    },
    sections: spec.starterSections?.length ? spec.starterSections : baseTheme.sections || [],
  };
}
