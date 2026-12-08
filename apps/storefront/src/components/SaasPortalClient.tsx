"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";

const IconCheck = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
);
const IconArrowRight = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
);
const IconExternalLink = ({ className = "w-3.5 h-3.5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></svg>
);
const IconCopy = ({ className = "w-3.5 h-3.5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></svg>
);
const IconLoader2 = ({ className = "w-4 h-4 animate-spin" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
);

export interface SaasPlanItem {
  id: string;
  name: string;
  tagline: string;
  monthly_price_inr: number;
  monthly_price_usd: number;
  product_limit: number;
  custom_domain_allowed: boolean;
  features: string[];
  sort_order?: number;
}

interface BlueprintProduct {
  title: string;
  subtitle: string;
  description: string;
  thumbnail: string;
  optionTitle: string;
  optionValues: string[];
  sourceType?: string;
  prices: {
    inr: number;
    usd: number;
    aed: number;
    gbp: number;
    eur: number;
  };
}

interface StoreBlueprint {
  aiMode?: string;
  luxuryMood?: string;
  luxuryMoodLabel?: string;
  storeName: string;
  slug: string;
  niche: string;
  presetId: string;
  presetName: string;
  heroStyle: string;
  exportBufferPct: number;
  targetsForeign: boolean;
  instagramHandle?: string;
  instagramUrl?: string;
  tagline: string;
  announcementText: string;
  heroSlide: {
    heading: string;
    subheading: string;
    description: string;
    ctaLabel: string;
    ctaDestination: string;
    desktopImageUrl: string;
    mobileImageUrl: string;
    badge: string;
    textColor?: string;
  };
  splitPromo?: {
    sectionTitle: string;
    sectionSubtitle: string;
    leftBadge: string;
    leftTitle: string;
    leftSubtitle: string;
    leftCta: string;
    leftImage: string;
    rightBadge: string;
    rightTitle: string;
    rightSubtitle: string;
    rightCta: string;
    rightImage: string;
  };
  promoBanner?: {
    badge: string;
    headline: string;
    description: string;
    ctaLabel: string;
    couponCode: string;
    imageUrl: string;
  };
  editorialStory: {
    badge?: string;
    headline: string;
    paragraph: string;
    image?: string;
    detailImage?: string;
    detailCaption?: string;
  };
  testimonials?: Array<{
    name: string;
    location: string;
    rating: number;
    product: string;
    quote: string;
  }>;
  sectionToggles?: Record<string, boolean>;
  colors: Record<string, any>;
  typography: {
    displayFont: string;
    bodyFont: string;
  };
  styling: Record<string, any>;
  customProducts: BlueprintProduct[];
}

const LUXURY_MOOD_OPTIONS = [
  {
    id: "noir_gold",
    label: "Noir & Gold",
    swatchA: "#0F0F10",
    swatchB: "#C5A059",
    hint: "Jet black obsidian canvas with brushed 24K accents",
  },
  {
    id: "champagne_ivory",
    label: "Champagne Ivory",
    swatchA: "#FAF7F2",
    swatchB: "#9A6B42",
    hint: "Parisian alabaster linen & cognac editorial serifs",
  },
  {
    id: "emerald_velvet",
    label: "Emerald Velvet",
    swatchA: "#0B2E22",
    swatchB: "#C5A059",
    hint: "Deep heritage forest green with antique gold framing",
  },
  {
    id: "terracotta_loom",
    label: "Terracotta Loom",
    swatchA: "#FCF9F5",
    swatchB: "#9E472A",
    hint: "Raw silk sandstone with warm artisan terracotta",
  },
  {
    id: "midnight_chrome",
    label: "Midnight Studio",
    swatchA: "#111112",
    swatchB: "#0066FF",
    hint: "Stark architectural minimalism with crisp edges",
  },
];

const VIBE_SECTION_LABELS: Array<{ key: string; label: string }> = [
  { key: "announcement", label: "Top Announcement Ribbon" },
  { key: "trust_benefits", label: "Provenance Trust Bar" },
  { key: "split_promo_grid", label: "2-Col Editorial Capsules" },
  { key: "featured_products", label: "Collection Grid" },
  { key: "promotional_banner", label: "VIP Privilege Banner" },
  { key: "editorial_story", label: "Brand Heritage Story" },
  { key: "testimonials_row", label: "Customer Reviews" },
  { key: "faq_accordion", label: "Delivery & FAQ" },
];

const DEFAULT_LUXURY_SHOWCASE_BLUEPRINT: StoreBlueprint = {
  luxuryMood: "noir_gold",
  luxuryMoodLabel: "Noir Royale & Gold",
  storeName: "Aurelia Fine House",
  slug: "aurelia-fine-house",
  niche: "Fine Jewellery & Heritage Ornaments",
  presetId: "luxe_jewel",
  presetName: "Luxe Jewel • Noir & Gold",
  heroStyle: "editorial_fullbleed",
  exportBufferPct: 20,
  targetsForeign: true,
  instagramHandle: "@aureliafinehouse",
  instagramUrl: "https://instagram.com/aureliafinehouse",
  tagline: "Heirloom 925 silver & bridal kundan crafted in small studio editions.",
  announcementText: "INAUGURAL PRIVATE RELEASE • INSURED WORLDWIDE SHIPPING & 5-CURRENCY CHECKOUT",
  heroSlide: {
    heading: "Sculpted Gold & Silver Heirlooms",
    subheading: "ATELIER FINE JEWELLERY",
    description:
      "Hallmarked 925 sterling silver, heritage temple drops, and bespoke bridal sets shipped in insured velvet cases worldwide.",
    ctaLabel: "Explore The Collection",
    ctaDestination: "/products",
    desktopImageUrl: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1400&q=85",
    mobileImageUrl: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=85",
    badge: "Direct Boutique • @aureliafinehouse",
    textColor: "#FFFFFF",
  },
  splitPromo: {
    sectionTitle: "Curated Atelier Capsules",
    sectionSubtitle: "Thoughtfully designed edits built around seasonal releases.",
    leftBadge: "SIGNATURE EDIT",
    leftTitle: "Bridal Kundan & Drops",
    leftSubtitle: "Hand-finished pieces ready for insured express dispatch",
    leftCta: "Shop Edit",
    leftImage: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85",
    rightBadge: "RESERVE COLLECTION",
    rightTitle: "Everyday 925 Silver",
    rightSubtitle: "Velvet gift packaging included with every direct order",
    rightCta: "Explore All",
    rightImage: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85",
  },
  promoBanner: {
    badge: "INAUGURAL LAUNCH PRIVILEGE",
    headline: "The Bridal & Festive Trousseau Edit",
    description: "Enjoy a private 10% welcome privilege across your inaugural order with code TROUSSEAU10.",
    ctaLabel: "Claim Privilege",
    couponCode: "TROUSSEAU10",
    imageUrl: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85",
  },
  editorialStory: {
    badge: "OUR HOUSE PHILOSOPHY",
    headline: "Hand-chased by third-generation master goldsmiths.",
    paragraph:
      "Each ornament passes through twelve hand-finishing stages—cast in certified hallmarked metal, cushioned in rigid velvet boxes, and dispatched insured.",
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=85",
    detailImage: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85",
    detailCaption: "Aurelia Fine House • Craft Provenance",
  },
  testimonials: [
    {
      name: "Ananya Nair",
      location: "Kochi, IN",
      rating: 5,
      product: "925 Filigree Heirloom Jhumka",
      quote: "The velvet box presentation and finish honestly surpassed legacy jewellery houses. Arrived insured in 48 hours.",
    },
    {
      name: "Meera Kapoor",
      location: "Mumbai, IN",
      rating: 5,
      product: "Repeat Patron",
      quote: "Direct Razorpay checkout and WhatsApp tracking felt truly personal.",
    },
    {
      name: "Zoya Al-Maktoum",
      location: "Dubai, AE",
      rating: 5,
      product: "UAE Export Order",
      quote: "Paid directly in AED without conversion surprises. Stunning bridal craftsmanship.",
    },
  ],
  sectionToggles: {
    announcement: true,
    trust_benefits: true,
    split_promo_grid: true,
    featured_products: true,
    promotional_banner: true,
    editorial_story: true,
    testimonials_row: true,
    faq_accordion: true,
    newsletter: true,
  },
  colors: {
    brandPrimary: "#C5A059",
    brandAccent: "#E2C385",
    surfaceBase: "#0F0F10",
    surfaceSubtle: "#171719",
    surfaceInverted: "#FAF7F2",
    textPrimary: "#FAF7F2",
    textSecondary: "#D4CFC7",
    borderSubtle: "#2A2A2D",
    headerBg: "#0F0F10",
    headerText: "#FAF7F2",
    footerBg: "#09090A",
  },
  typography: {
    displayFont: "Cinzel",
    bodyFont: "Plus Jakarta Sans",
  },
  styling: { heroStyle: "editorial_fullbleed" },
  customProducts: [
    {
      title: "925 Filigree Heirloom Jhumka",
      subtitle: "Hallmarked Silver",
      description: "Lightweight temple jhumka with freshwater pearl drops.",
      thumbnail: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85",
      optionTitle: "Finish",
      optionValues: ["Oxidised Silver", "24K Gold Plate"],
      prices: { inr: 2499, usd: 36, aed: 132, gbp: 29, eur: 33 },
    },
    {
      title: "Noor Baroque Pearl Necklace",
      subtitle: "Reserve Capsule",
      description: "Hand-strung luminous freshwater pearls with engraved clasp.",
      thumbnail: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=85",
      optionTitle: "Length",
      optionValues: ["16 Inch", "18 Inch"],
      prices: { inr: 3899, usd: 56, aed: 205, gbp: 45, eur: 51 },
    },
    {
      title: "Sovereign Kundan Cuff",
      subtitle: "Polki Edition",
      description: "Adjustable handcrafted wrist cuff with velvet keepsake case.",
      thumbnail: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=85",
      optionTitle: "Size",
      optionValues: ["2.4", "2.6", "2.8"],
      prices: { inr: 4499, usd: 65, aed: 238, gbp: 52, eur: 59 },
    },
    {
      title: "Celeste Solitaire Stack Rings",
      subtitle: "Twin Band Set",
      description: "Mirror-polished fine bands suited for timeless layering.",
      thumbnail: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85",
      optionTitle: "Ring Size",
      optionValues: ["US 6", "US 7", "US 8"],
      prices: { inr: 1899, usd: 27, aed: 99, gbp: 22, eur: 25 },
    },
  ],
};

// 5 Interactive Expanding Store Swatch Columns for Coolors-style Hero Showcase
const HERO_SWATCH_STORES = [
  {
    id: "fashion",
    label: "Atelier Apparel",
    hex: "#3D685C",
    textDark: false,
    price: "₹2,899 / $39",
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80",
    prompt: "I sell organic linen shirts and handloom boutique apparel to India and Dubai.",
  },
  {
    id: "skincare",
    label: "Clean Skincare",
    hex: "#73E68C",
    textDark: true,
    price: "₹1,499 / $22",
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=600&q=80",
    prompt: "I sell pure saffron ayurvedic facial oil and herbal skincare serums globally.",
  },
  {
    id: "bakery",
    label: "Gourmet Bakery",
    hex: "#DDFD71",
    textDark: true,
    price: "₹899 / $14",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
    prompt: "I run a small-batch Belgian chocolate brownie bakery and celebration gift hampers.",
  },
  {
    id: "jewellery",
    label: "Fine Jewellery",
    hex: "#FAD4B4",
    textDark: true,
    price: "₹2,499 / $45",
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80",
    prompt: "I sell handmade 925 sterling silver jhumkas and pearl necklaces on Instagram from Kochi.",
  },
  {
    id: "audio",
    label: "Studio Gear",
    hex: "#E3314B",
    textDark: false,
    price: "₹8,999 / $119",
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=600&q=80",
    prompt: "I sell wireless noise-cancelling studio headphones and desk electronics globally.",
  },
];

const PROMPT_STARTERS = [
  {
    label: "Silver Jewellery (Instagram)",
    ig: "@kochisilveratelier",
    buffer: 25,
    prompt:
      "I sell handmade 925 sterling silver jhumkas and pearl necklaces on Instagram from Kochi, shipping to India and Dubai.",
  },
  {
    label: "Home Bakery & Gift Boxes",
    ig: "@hearthandcrumble",
    buffer: 20,
    prompt:
      "I run a small-batch Belgian chocolate brownie and celebration gift box bakery shipping across India and Singapore.",
  },
  {
    label: "Sarees & Boutique Fashion",
    ig: "@loomstudiokerala",
    buffer: 20,
    prompt:
      "I sell organic linen shirts and handloom boutique sarees to customers in India, UAE and London.",
  },
  {
    label: "Perfumes & Oud Attar",
    ig: "@alnoorfragrance",
    buffer: 25,
    prompt:
      "I sell sandalwood extrait de parfum and concentrated attar gift sets shipped across India, Dubai and Europe.",
  },
  {
    label: "Ayurvedic Skincare",
    ig: "@malabarbotanicals",
    buffer: 30,
    prompt:
      "I sell cold-pressed kumkumadi saffron facial oil and herbal skincare serums for India and USA shoppers.",
  },
];

const FALLBACK_PLANS: SaasPlanItem[] = [
  {
    id: "starter",
    name: "Starter",
    tagline: "Launch a prompt-built storefront with Razorpay, COD, and automatic Geo-IP currency detection.",
    monthly_price_inr: 999,
    monthly_price_usd: 19,
    product_limit: 25,
    custom_domain_allowed: false,
    features: [
      "Instant /s/<slug> & branded subdomain URL",
      "Up to 25 products & unlimited SKU variants",
      "Manual per-country pricing (INR, USD, AED, GBP, EUR)",
      "Razorpay UPI, Cards & COD checkout",
      "0% platform transaction fee",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    tagline: "Full custom domain brand control, automated couriers, WhatsApp alerts, and Visual Theme CMS.",
    monthly_price_inr: 2499,
    monthly_price_usd: 49,
    product_limit: 250,
    custom_domain_allowed: true,
    features: [
      "Custom domain (shop.yourbrand.com) + free SSL",
      "Up to 250 products & complete Theme CMS access",
      "Shiprocket & Delhivery AWB labels + tracking",
      "Resend transactional emails & WhatsApp recovery",
      "Google Shopping XML feed + 7 legal policy pages",
      "0% platform transaction fee",
    ],
  },
  {
    id: "scale",
    name: "Scale",
    tagline: "Unlimited catalog throughput with priority export onboarding and multi-market analytics.",
    monthly_price_inr: 5999,
    monthly_price_usd: 99,
    product_limit: 100000,
    custom_domain_allowed: true,
    features: [
      "Unlimited products & edge-cached storefront capacity",
      "Custom domain + automated Edge SSL attachment",
      "Stripe global cards + Razorpay + Cashfree + COD",
      "Multi-currency analytics & open CSV ledger exports",
      "Dedicated onboarding specialist",
    ],
  },
];

// Iconic Coolors-style Pure Typographic Pastel Bento Tiles (Zero clipped photos, zero AI badge boxes)
const COOLORS_TOOL_CARDS = [
  {
    bg: "bg-[#D8F9FF]",
    titleColor: "text-[#085A6E]",
    title: "Zero-Code Prompt\nStorefront Studio",
    body: "Describe what you sell in one sentence and watch a tailored storefront, theme, and catalog assemble in seconds.",
    cta: "LAUNCH WITH PROMPT",
    href: "#prompt-studio",
  },
  {
    bg: "bg-[#DCE8FF]",
    titleColor: "text-[#14429E]",
    title: "Manual Country\nExport Rates",
    body: "Set exact custom selling prices per country across India (INR), USA (USD), UAE (AED), UK (GBP), and EU (EUR).",
    cta: "CONFIGURE COUNTRY PRICING",
    href: "#prompt-studio",
  },
  {
    bg: "bg-[#F0DFFF]",
    titleColor: "text-[#571F96]",
    title: "Editorial\nStorefronts",
    body: "Switch effortlessly between atelier fashion, dark studio acoustics, fine jewellery, and warm artisanal craft themes.",
    cta: "EXPLORE STOREFRONTS",
    href: "#storefronts",
  },
  {
    bg: "bg-[#FFE4F3]",
    titleColor: "text-[#8F1D56]",
    title: "Direct Payment\nSettlement",
    body: "Accept UPI, Razorpay, Stripe international wallets, and region-safe COD directly into your bank with 0% commission.",
    cta: "VIEW OWNERSHIP TABLE",
    href: "#ownership",
  },
  {
    bg: "bg-[#FFE1DF]",
    titleColor: "text-[#96221B]",
    title: "Automated\nCourier AWB",
    body: "Generate Shiprocket and Delhivery shipping waybills in one click and sync live order tracking to buyers.",
    cta: "CREATE YOUR STORE",
    href: "#store-builder",
  },
  {
    bg: "bg-[#FFEAD2]",
    titleColor: "text-[#8F4700]",
    title: "WhatsApp Cart\nRecovery",
    body: "Capture abandoned checkouts automatically and dispatch one-tap checkout recovery nudges on Meta WhatsApp Cloud.",
    cta: "START FREE TRIAL",
    href: "#store-builder",
  },
  {
    bg: "bg-[#FFF7C2]",
    titleColor: "text-[#755A00]",
    title: "Google Shopping\nXML Feed",
    body: "Serve multi-currency RSS feeds directing organic buyer clicks straight to your own checkout instead of gatekeepers.",
    cta: "VIEW SAMPLE XML",
    href: "/google-feed.xml?country=US",
  },
  {
    bg: "bg-[#D7FBE6]",
    titleColor: "text-[#065F3A]",
    title: "Direct Commerce\nSovereignty",
    body: "Export your complete product catalog, customer list, and tax reports in open CSV format anytime—zero lock-in.",
    cta: "SEE TRANSPARENT PLANS",
    href: "#pricing",
  },
];

const SECONDARY_RESOURCES = [
  {
    title: "Custom Domain + SSL",
    body: "Point any brand domain via a single CNAME record with automated edge SSL provisioning.",
  },
  {
    title: "Auto Geo-IP Currencies",
    body: "Visitors automatically see localized INR, USD, AED, GBP, or EUR rates on server render.",
  },
  {
    title: "7 Legal Policy Pages",
    body: "Privacy, terms, shipping, refunds, cancellation, FAQ, and about pages pre-generated cleanly.",
  },
  {
    title: "Instagram Link-in-Bio",
    body: "Link your @instagram profile right inside the storefront so social followers convert cleanly.",
  },
  {
    title: "Promo & Coupon Rules",
    body: "Run flat-off, percentage discounts, and festival campaigns without third-party plugins.",
  },
  {
    title: "Isolated Brand Tenants",
    body: "Dedicated API keys, media libraries, and sales channels keep every brand separated cleanly.",
  },
];

const STOREFRONT_FAMILIES = [
  {
    id: "atelier_fashion",
    label: "Atelier Fashion",
    title: "New Season Collection",
    category: "Boutique & Handloom",
    hex: "#3D685C",
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1200&q=85",
    samplePrompt: "I sell organic linen shirts and boutique apparel across India, UAE and Europe.",
  },
  {
    id: "luxe_jewel",
    label: "Luxe Jewellery",
    title: "Handcrafted Silver & Gold",
    category: "Jewellery & Fragrance",
    hex: "#78350F",
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=85",
    samplePrompt: "I sell handmade sterling silver jhumkas and pearl necklaces in Kochi for India & Dubai buyers.",
  },
  {
    id: "volt_tech",
    label: "Studio Electronics",
    title: "Reference Acoustic Gear",
    category: "Tech & Audio",
    hex: "#1E293B",
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=85",
    samplePrompt: "I sell wireless noise-cancelling headphones and desk tech accessories.",
  },
  {
    id: "pure_botanica",
    label: "Clean Skincare",
    title: "Cold-Pressed Botanicals",
    category: "Beauty & Wellness",
    hex: "#065F46",
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1200&q=85",
    samplePrompt: "I sell kumkumadi saffron facial oil and natural skincare serums globally.",
  },
  {
    id: "harvest_market",
    label: "Bakery & Home",
    title: "Small-Batch Craft & Bakes",
    category: "Gourmet & Living",
    hex: "#9A3412",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=85",
    samplePrompt: "I run an artisan brownie bakery and copper homeware studio.",
  },
];

const COMPARISON_ROWS = [
  {
    feature: "Platform Fee / Commission",
    other: "2%–5% per transaction + Paid Add-ons",
    ours: "0% Commission (Direct Payout)",
  },
  {
    feature: "Manual Foreign Country Pricing",
    other: "Locked to Expensive Enterprise Tiers",
    ours: "Exact INR, USD, AED, GBP, EUR Per Variant",
  },
  {
    feature: "No-Code Prompt Website Setup",
    other: "Manual Configuration / Developers Needed",
    ours: "1-Sentence Prompt + Chat Refiner",
  },
  {
    feature: "Checkout & Buyer Data Ownership",
    other: "Pooled Feeds & Gatekeeper Flows",
    ours: "100% First-Party Buyer Ownership",
  },
  {
    feature: "Couriers, XML Feed & WhatsApp",
    other: "Requires Multiple Paid Monthly Apps",
    ours: "Built-In Shiprocket, Delhivery & Recovery",
  },
  {
    feature: "Open Catalog Portability",
    other: "Ecosystem Lock-In",
    ours: "Full CSV Export Anytime",
  },
];

const COMMON_QUESTIONS = [
  {
    q: "Do I need any coding or design skills to launch my website?",
    a: "Not at all. Describe your products in plain language—for example, 'silver jewellery sold on Instagram from Kochi'—and your theme, starter catalog, and pricing appear immediately.",
  },
  {
    q: "Can I manually customize foreign prices for USA, Dubai, UK & Europe?",
    a: "Yes. Set independent rates per product and variant across India (INR), USA (USD), UAE (AED), UK (GBP), and Eurozone (EUR) with full 2-decimal cent precision.",
  },
  {
    q: "How do closed search-checkout alliances hurt my storefront vs this?",
    a: "When checkout stays inside intermediary search flows, you lose repeat buyer emails, WhatsApp opt-ins, and custom pricing control. Here buyers visit and check out directly on your brand domain.",
  },
  {
    q: "Which payment providers and courier partners are built in?",
    a: "Razorpay (UPI, Cards, NetBanking), Stripe (global cards & Apple Pay), Cashfree, and region-restricted Cash on Delivery work alongside Shiprocket and Delhivery automated AWB dispatch.",
  },
  {
    q: "Can I attach my own custom domain like shop.mybrand.com?",
    a: "Yes. Start right away on /s/<slug> and point your custom domain from Merchant Console -> Billing & Domains with one CNAME record and automatic edge SSL.",
  },
  {
    q: "Is there any commission fee per order?",
    a: "Zero. You keep 100% of your revenue settled directly into your Razorpay or Stripe business account.",
  },
];

const MERCHANT_CONSOLE_URL =
  process.env.NEXT_PUBLIC_MERCHANT_URL || "https://the-ecom-buddy-merchant.vercel.app";

function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);
}

export function SaasPortalClient({
  initialPlans,
  initialSection = "top",
}: {
  initialPlans?: SaasPlanItem[];
  initialSection?: "top" | "pricing" | "builder";
}) {
  const plans = initialPlans && initialPlans.length > 0 ? initialPlans : FALLBACK_PLANS;

  // Interactive Showcase & Animation State
  const [activeSwatchIdx, setActiveSwatchIdx] = useState(3);
  const [isSwatchHovering, setIsSwatchHovering] = useState(false);
  const [activeFamilyIdx, setActiveFamilyIdx] = useState(0);
  const [workspaceTab, setWorkspaceTab] = useState<"preview" | "analytics" | "pricing">("preview");
  const [vibeLeftTab, setVibeLeftTab] = useState<"prompt" | "instagram" | "design">("prompt");
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [previewCountry, setPreviewCountry] = useState<"inr" | "usd" | "aed" | "gbp" | "eur">("inr");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [heroPromptInput, setHeroPromptInput] = useState("");

  // Instagram Full Catalog Importer State
  const [igImportHandle, setIgImportHandle] = useState("");
  const [igImportToken, setIgImportToken] = useState("");
  const [igBatchCaptions, setIgBatchCaptions] = useState("");
  const [igImporting, setIgImporting] = useState(false);
  const [igImportReport, setIgImportReport] = useState<{
    profile?: any;
    importSource?: string;
    timelineNote?: string;
    count?: number;
  } | null>(null);

  // Manual Quick-Add Product inside Vibe Studio
  const [newProdTitle, setNewProdTitle] = useState("");
  const [newProdPriceInr, setNewProdPriceInr] = useState("1999");
  const [newProdVariant, setNewProdVariant] = useState("Signature");

  // Auto-cycle hero Coolors swatch bar subtly until user interacts
  useEffect(() => {
    if (isSwatchHovering) return;
    const id = setInterval(() => {
      setActiveSwatchIdx((i) => (i + 1) % HERO_SWATCH_STORES.length);
    }, 3200);
    return () => clearInterval(id);
  }, [isSwatchHovering]);

  // Prompt-to-Store Studio State
  const [promptInput, setPromptInput] = useState("");
  const [igHandleInput, setIgHandleInput] = useState("");
  const [exportBufferPct, setExportBufferPct] = useState<number>(20);
  const [refineInput, setRefineInput] = useState("");
  const [promptLoading, setPromptLoading] = useState(false);
  const [promptError, setPromptError] = useState<string | null>(null);
  const [generatedBlueprint, setGeneratedBlueprint] = useState<StoreBlueprint | null>(null);
  const [blueprintProducts, setBlueprintProducts] = useState<BlueprintProduct[]>([]);

  // Store Builder Form State
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [selectedPlan, setSelectedPlan] = useState<string>("growth");
  const [storeName, setStoreName] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [seedSamples, setSeedSamples] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdTenant, setCreatedTenant] = useState<any | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Contact Form State
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactTopic, setContactTopic] = useState("Product Walkthrough");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactStatus, setContactStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const effectiveSlug = useMemo(() => {
    const raw = slugEdited ? customSlug : slugifyName(storeName);
    return slugifyName(raw);
  }, [slugEdited, customSlug, storeName]);

  const activeFamily = STOREFRONT_FAMILIES[activeFamilyIdx] || STOREFRONT_FAMILIES[0];

  const handleCopy = (label: string, val: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(val);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 1800);
    }
  };

  const scrollToSection = (targetId = "store-builder", planId?: string) => {
    if (planId) setSelectedPlan(planId);
    const el = document.getElementById(targetId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const activePreviewBlueprint: StoreBlueprint = useMemo(() => {
    if (generatedBlueprint) {
      return { ...generatedBlueprint, customProducts: blueprintProducts };
    }
    return DEFAULT_LUXURY_SHOWCASE_BLUEPRINT;
  }, [generatedBlueprint, blueprintProducts]);

  const activePreviewProducts = generatedBlueprint ? blueprintProducts : DEFAULT_LUXURY_SHOWCASE_BLUEPRINT.customProducts;

  const formatPreviewPrice = (p: BlueprintProduct) => {
    const val = p.prices?.[previewCountry] ?? p.prices.inr;
    if (previewCountry === "inr") return `₹${Number(val).toLocaleString("en-IN")}`;
    if (previewCountry === "usd") return `$${Number(val).toFixed(2)}`;
    if (previewCountry === "aed") return `AED ${Math.round(Number(val))}`;
    if (previewCountry === "gbp") return `£${Number(val).toFixed(2)}`;
    return `€${Number(val).toFixed(2)}`;
  };

  const handleImportInstagram = async (opts?: { exportJson?: any; overrideText?: string }) => {
    const handle = igImportHandle.trim() || igHandleInput.trim();
    const catalogText = (opts?.overrideText ?? igBatchCaptions).trim();
    const token = igImportToken.trim();

    if (!handle && !catalogText && !opts?.exportJson && !token) {
      setPromptError("Enter an Instagram @handle, upload posts_1.json, or paste post captions.");
      return;
    }

    setPromptError(null);
    setIgImporting(true);
    try {
      const impRes = await fetch("/api/saas/instagram-import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instagramHandle: handle,
          graphAccessToken: token || undefined,
          exportJson: opts?.exportJson || undefined,
          catalogText: catalogText || undefined,
          internationalBufferPct: exportBufferPct,
        }),
      });
      const impJson = await impRes.json().catch(() => ({}));
      if (!impRes.ok || !Array.isArray(impJson.products)) {
        setPromptError(impJson.error || "Unable to read Instagram profile right now.");
        return;
      }

      setIgImportReport({
        profile: impJson.profile,
        importSource: impJson.importSource,
        timelineNote: impJson.timelineNote,
        count: impJson.count,
      });

      if (impJson.profile?.handle) {
        setIgHandleInput(impJson.profile.handle);
        setIgImportHandle(impJson.profile.handle);
      }

      // Now synthesize full luxury store vibe around all imported Instagram items!
      const archRes = await fetch("/api/saas/prompt-architect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `${impJson.profile?.displayName || ""} ${impJson.profile?.bio || ""} ${impJson.profile?.nicheKey || ""} boutique`,
          instagramHandle: impJson.profile?.handle || handle,
          storeNameOverride: impJson.profile?.displayName,
          bioOverride: impJson.profile?.bio || undefined,
          internationalBufferPct: exportBufferPct,
          importedProducts: impJson.products,
          luxuryMood: generatedBlueprint?.luxuryMood,
        }),
      });
      const archJson = await archRes.json().catch(() => ({}));
      if (archRes.ok && archJson.blueprint) {
        const bp = archJson.blueprint as StoreBlueprint;
        setGeneratedBlueprint(bp);
        setBlueprintProducts(bp.customProducts || []);
        setStoreName(bp.storeName || "");
        setCustomSlug(bp.slug || "");
        setSlugEdited(false);
        setSeedSamples(true);
        setCreatedTenant(null);
        setWorkspaceTab("preview");
      }
    } catch (err: any) {
      setPromptError(err?.message || "Connection error during Instagram import.");
    } finally {
      setIgImporting(false);
    }
  };

  const handleInstagramJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || ""));
        await handleImportInstagram({ exportJson: parsed });
      } catch {
        setPromptError("Invalid JSON file. Please upload Instagram's posts_1.json file.");
      }
    };
    reader.readAsText(file);
  };

  const handleMoodSwitch = async (moodId: string) => {
    setPromptLoading(true);
    setPromptError(null);
    try {
      const baseBp = activePreviewBlueprint;
      const res = await fetch("/api/saas/prompt-architect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptInput || baseBp.tagline,
          instagramHandle: igHandleInput || baseBp.instagramHandle || "",
          storeNameOverride: generatedBlueprint ? baseBp.storeName : undefined,
          internationalBufferPct: exportBufferPct,
          luxuryMood: moodId,
          importedProducts: blueprintProducts.length > 0 ? blueprintProducts : undefined,
          sectionToggles: baseBp.sectionToggles,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.blueprint) {
        const bp = json.blueprint as StoreBlueprint;
        setGeneratedBlueprint(bp);
        setBlueprintProducts(bp.customProducts || []);
        setStoreName(bp.storeName || "");
        setCustomSlug(bp.slug || "");
        setWorkspaceTab("preview");
      }
    } finally {
      setPromptLoading(false);
    }
  };

  const toggleVibeSection = (secKey: string) => {
    const base = generatedBlueprint || DEFAULT_LUXURY_SHOWCASE_BLUEPRINT;
    const nextToggles = {
      ...(base.sectionToggles || {}),
      [secKey]: !(base.sectionToggles?.[secKey] ?? true),
    };
    if (!generatedBlueprint) {
      setBlueprintProducts([...DEFAULT_LUXURY_SHOWCASE_BLUEPRINT.customProducts]);
    }
    setGeneratedBlueprint({
      ...base,
      customProducts: blueprintProducts.length > 0 ? blueprintProducts : DEFAULT_LUXURY_SHOWCASE_BLUEPRINT.customProducts,
      sectionToggles: nextToggles,
    });
  };

  const handleQuickAddVibeProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newProdTitle.trim();
    const inr = Math.max(99, Math.round(Number(newProdPriceInr) || 1499));
    if (title.length < 2) return;
    const m = 1 + exportBufferPct / 100;
    const added: BlueprintProduct = {
      title,
      subtitle: "Added in Vibe Studio",
      description: `${title} — curated for direct checkout.`,
      thumbnail: activePreviewBlueprint.heroSlide.desktopImageUrl,
      optionTitle: "Option",
      optionValues: [newProdVariant.trim() || "Signature"],
      prices: {
        inr,
        usd: Math.max(9, Number((inr * 0.012 * m).toFixed(2))),
        aed: Math.max(29, Math.round(inr * 0.044 * m)),
        gbp: Math.max(8, Number((inr * 0.0095 * m).toFixed(2))),
        eur: Math.max(9, Number((inr * 0.011 * m).toFixed(2))),
      },
    };
    const nextList = [added, ...(blueprintProducts.length > 0 ? blueprintProducts : DEFAULT_LUXURY_SHOWCASE_BLUEPRINT.customProducts)];
    if (!generatedBlueprint) {
      setGeneratedBlueprint({ ...DEFAULT_LUXURY_SHOWCASE_BLUEPRINT, customProducts: nextList });
    }
    setBlueprintProducts(nextList);
    setNewProdTitle("");
    setWorkspaceTab("preview");
  };

  const handleDraftBlueprint = async (opts?: {
    prompt?: string;
    ig?: string;
    buffer?: number;
    presetId?: string;
    scrollTarget?: string;
  }) => {
    const activePrompt = (opts?.prompt ?? promptInput).trim();
    const activeIg = (opts?.ig !== undefined ? opts.ig : igHandleInput).trim();
    const activeBuffer = opts?.buffer ?? exportBufferPct;

    if (opts?.prompt !== undefined) {
      setPromptInput(opts.prompt);
      setHeroPromptInput(opts.prompt);
    }
    if (opts?.ig !== undefined) setIgHandleInput(opts.ig);
    if (opts?.buffer !== undefined) setExportBufferPct(opts.buffer);

    setPromptError(null);
    if (activePrompt.length < 4) {
      setPromptError("Describe what you sell in plain words (for example: handmade jewellery in Kochi).");
      return;
    }

    setPromptLoading(true);
    try {
      const res = await fetch("/api/saas/prompt-architect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: activePrompt,
          instagramHandle: activeIg,
          internationalBufferPct: activeBuffer,
          presetId: opts?.presetId,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.blueprint) {
        setPromptError(json.error || "Unable to draft storefront blueprint.");
        return;
      }
      const bp = json.blueprint as StoreBlueprint;
      setGeneratedBlueprint(bp);
      setBlueprintProducts(bp.customProducts || []);
      setStoreName(bp.storeName || "");
      setCustomSlug(bp.slug || "");
      setSlugEdited(false);
      setSeedSamples(true);
      setCreatedTenant(null);
      setWorkspaceTab("preview");

      if (opts?.scrollTarget) {
        scrollToSection(opts.scrollTarget);
      }
    } catch (err: any) {
      setPromptError(err?.message || "Network error while generating storefront blueprint.");
    } finally {
      setPromptLoading(false);
    }
  };

  const handleRefineBlueprint = async (instructionOverride?: string) => {
    const activeRefine = (instructionOverride ?? refineInput).trim();
    if (!generatedBlueprint || activeRefine.length < 3) return;
    setPromptError(null);
    setPromptLoading(true);
    try {
      const res = await fetch("/api/saas/prompt-architect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptInput || generatedBlueprint.tagline,
          instagramHandle: igHandleInput,
          internationalBufferPct: exportBufferPct,
          refineInstruction: activeRefine,
          currentBlueprint: {
            ...generatedBlueprint,
            customProducts: blueprintProducts,
          },
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.blueprint) {
        setPromptError(json.error || "Unable to apply refinement.");
        return;
      }
      const bp = json.blueprint as StoreBlueprint;
      setGeneratedBlueprint(bp);
      setBlueprintProducts(bp.customProducts || []);
      setStoreName(bp.storeName || "");
      setCustomSlug(bp.slug || "");
      setRefineInput("");
    } catch (err: any) {
      setPromptError(err?.message || "Failed to refine storefront blueprint.");
    } finally {
      setPromptLoading(false);
    }
  };

  const updateBlueprintProductPrice = (
    productIdx: number,
    curr: "inr" | "usd" | "aed" | "gbp" | "eur",
    rawValue: string
  ) => {
    const amount = Math.max(0, Math.round((parseFloat(rawValue) || 0) * 100) / 100);
    setBlueprintProducts((prev) =>
      prev.map((item, idx) =>
        idx === productIdx
          ? { ...item, prices: { ...item.prices, [curr]: amount } }
          : item
      )
    );
  };

  const handleCreateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!storeName.trim() || storeName.trim().length < 2) {
      setErrorMsg("Enter your brand or store name (at least 2 characters).");
      return;
    }
    if (!effectiveSlug || effectiveSlug.length < 3) {
      setErrorMsg("Store handle must be at least 3 lowercase letters or numbers.");
      return;
    }
    if (!ownerEmail.trim() || !ownerEmail.includes("@")) {
      setErrorMsg("Enter a valid business email address.");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      const payload: Record<string, any> = {
        store_name: storeName.trim(),
        slug: effectiveSlug,
        owner_name: ownerName.trim() || storeName.trim(),
        owner_email: ownerEmail.trim().toLowerCase(),
        password,
        plan_id: selectedPlan,
        seed_samples: seedSamples,
      };

      if (generatedBlueprint) {
        payload.theme_override = {
          presetId: generatedBlueprint.presetId,
          presetName: generatedBlueprint.presetName,
          colors: generatedBlueprint.colors,
          typography: generatedBlueprint.typography,
          styling: generatedBlueprint.styling,
          heroSlide: generatedBlueprint.heroSlide,
          splitPromo: generatedBlueprint.splitPromo,
          promoBanner: generatedBlueprint.promoBanner,
          editorialStory: generatedBlueprint.editorialStory,
          testimonials: generatedBlueprint.testimonials,
          sectionToggles: generatedBlueprint.sectionToggles,
          instagramUrl: generatedBlueprint.instagramUrl,
          tagline: generatedBlueprint.tagline,
          announcementText: generatedBlueprint.announcementText,
        };
        if (seedSamples && blueprintProducts.length > 0) {
          payload.custom_products = blueprintProducts;
        }
      }

      const res = await fetch("/api/saas/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(json.message || "Could not provision store. Please verify your details.");
        return;
      }
      setCreatedTenant(json.tenant);
    } catch (err: any) {
      setErrorMsg(err?.message || "Network error while provisioning store.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactStatus(null);

    if (!contactName.trim() || contactName.trim().length < 2) {
      setContactStatus({ ok: false, text: "Please enter your full name." });
      return;
    }
    if (!contactEmail.trim() || !contactEmail.includes("@")) {
      setContactStatus({ ok: false, text: "Please enter a valid work email address." });
      return;
    }
    if (!contactMessage.trim() || contactMessage.trim().length < 10) {
      setContactStatus({
        ok: false,
        text: "Tell us briefly about your store or goals (at least 10 characters).",
      });
      return;
    }

    setContactSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: contactName.trim(),
          email: contactEmail.trim(),
          phone: contactPhone.trim(),
          subject: `[SaaS Walkthrough] ${contactTopic}`,
          message: contactMessage.trim(),
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setContactStatus({ ok: false, text: j.error || "Unable to submit request right now." });
        return;
      }
      setContactStatus({
        ok: true,
        text: "Thank you. An onboarding specialist will reach out within 2 business hours.",
      });
      setContactName("");
      setContactEmail("");
      setContactPhone("");
      setContactMessage("");
    } catch (err: any) {
      setContactStatus({ ok: false, text: err?.message || "Connection error submitting form." });
    } finally {
      setContactSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-white text-neutral-950 font-['Inter',sans-serif] selection:bg-[#0066FF] selection:text-white antialiased"
      data-initial-section={initialSection}
    >
      {/* ================================================================== */}
      {/* 1. CRISP MINIMAL COOLORS-STYLE WHITE HEADER */}
      {/* ================================================================== */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-neutral-200/80">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6 min-w-0">
            <Link href="/saas" className="flex items-center gap-2 shrink-0 group">
              <span className="flex items-center gap-0.5" aria-hidden="true">
                <span className="w-2 h-5 rounded-full bg-[#3D685C] group-hover:scale-y-110 transition-transform" />
                <span className="w-2 h-5 rounded-full bg-[#73E68C] group-hover:scale-y-125 transition-transform" />
                <span className="w-2 h-5 rounded-full bg-[#0066FF] group-hover:scale-y-110 transition-transform" />
              </span>
              <span className="font-swiss-display font-black text-xl tracking-tight text-neutral-950">
                THE<span className="text-[#0066FF]">ECOM</span>BUDDY
              </span>
            </Link>

            <a
              href="#prompt-studio"
              className="hidden xl:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 hover:bg-neutral-200/70 text-[11px] font-medium text-neutral-600 transition-colors truncate"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#0066FF]" />
              Prompt Studio 2.0: launch stores without coding &bull; Manual export pricing ready
            </a>
          </div>

          <div className="flex items-center gap-6 shrink-0">
            <nav className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-neutral-600">
              <a href="#tools" className="hover:text-neutral-950 transition-colors">
                Tools
              </a>
              <a href="#prompt-studio" className="hover:text-neutral-950 transition-colors">
                Prompt Studio
              </a>
              <a href="#storefronts" className="hover:text-neutral-950 transition-colors">
                Storefronts
              </a>
              <a href="#pricing" className="hover:text-neutral-950 transition-colors">
                Pricing
              </a>
              <a href="#contact" className="hover:text-neutral-950 transition-colors">
                Contact
              </a>
            </nav>

            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="hidden sm:inline-block text-[13px] font-medium text-neutral-600 hover:text-neutral-950 transition-colors"
              >
                Live Demo
              </Link>
              <a
                href={`${MERCHANT_CONSOLE_URL}/login`}
                target="_blank"
                rel="noreferrer"
                className="hidden md:inline-block text-[13px] font-medium text-neutral-600 hover:text-neutral-950 transition-colors"
              >
                Sign in
              </a>
              <button
                type="button"
                onClick={() => scrollToSection("store-builder")}
                className="px-4 py-2 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-[13px] font-semibold transition-all active:scale-95"
              >
                Start free
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ================================================================== */}
      {/* 2. COOLORS HERO — SWISS DISPLAY TYPOGRAPHY + INTERACTIVE CHROMATIC SHOWCASE */}
      {/* ================================================================== */}
      <section className="pt-12 pb-14 sm:pt-16 sm:pb-20 px-5 sm:px-8 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Swiss Headline + Instant Prompt Bar */}
          <div className="lg:col-span-6 space-y-6">
            <div className="relative inline-block">
              <h1 className="text-[44px] sm:text-[58px] xl:text-[66px] font-swiss-display font-black leading-[0.95] text-neutral-950">
                <span className="block overflow-hidden">
                  <span className="block animate-text-rise">The super fast</span>
                </span>
                <span className="block overflow-hidden">
                  <span
                    className="block animate-text-rise"
                    style={{ animationDelay: "90ms" }}
                  >
                    storefront website
                  </span>
                </span>
                <span className="block overflow-hidden">
                  <span
                    className="block animate-text-rise"
                    style={{ animationDelay: "180ms" }}
                  >
                    prompt builder!
                  </span>
                </span>
              </h1>

              {/* Authentic Human Script Annotation & Hand-Drawn Ink Arrow */}
              <div className="hidden sm:flex items-center gap-1.5 mt-2 ml-2 text-neutral-700 -rotate-3 select-none">
                <svg
                  className="w-7 h-7 text-neutral-500 -mt-3"
                  viewBox="0 0 36 36"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.6}
                  strokeLinecap="round"
                >
                  <path d="M6 26 C 12 10, 24 8, 31 12" />
                  <path d="M26 7 L 31 12 L 25 15" />
                </svg>
                <span className="font-script-note text-2xl font-bold tracking-normal text-neutral-700">
                  Zero code. Launch in 60s!
                </span>
              </div>
            </div>

            <p
              className="text-base sm:text-lg text-neutral-600 leading-relaxed max-w-xl animate-text-rise"
              style={{ animationDelay: "240ms" }}
            >
              Anyone can build an independent online store just by typing a prompt—with manual
              per-country export rates (INR, USD, AED, GBP, EUR), Razorpay, Stripe &amp; COD checkout,
              and 0% commission.
            </p>

            {/* Instant Prompt Input Bar */}
            <div
              className="bg-white rounded-xl border border-neutral-200 p-2 shadow-sm focus-within:border-[#0066FF] focus-within:ring-2 focus-within:ring-[#0066FF]/10 transition-all animate-text-rise"
              style={{ animationDelay: "300ms" }}
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleDraftBlueprint({
                    prompt: heroPromptInput || PROMPT_STARTERS[0].prompt,
                    ig: "",
                  });
                }}
                className="flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="text"
                  value={heroPromptInput}
                  onChange={(e) => setHeroPromptInput(e.target.value)}
                  placeholder="Describe what you sell (e.g. Silver jewellery in Kochi shipped to India & Dubai)..."
                  className="flex-1 px-3.5 py-2.5 text-sm text-neutral-950 placeholder-neutral-400 bg-transparent focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={promptLoading}
                  className="px-5 py-2.5 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-semibold transition-all inline-flex items-center justify-center gap-2 shrink-0 disabled:opacity-60 active:scale-95"
                >
                  {promptLoading ? (
                    <>
                      <IconLoader2 className="w-4 h-4 animate-spin" /> Building...
                    </>
                  ) : (
                    <>
                      Build Store Preview <IconArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Secondary Action + 1-Click Examples */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection("prompt-studio")}
                  className="px-5 py-2.5 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-semibold transition-all active:scale-95"
                >
                  Start Building
                </button>
                <a
                  href="#storefronts"
                  className="px-5 py-2.5 rounded-lg bg-white border border-neutral-300 hover:border-neutral-950 text-neutral-900 text-sm font-semibold transition-colors"
                >
                  Explore Storefronts
                </a>
                <Link
                  href="/"
                  className="text-sm font-semibold text-neutral-600 hover:text-neutral-950 underline underline-offset-4 px-2"
                >
                  Live Demo Store
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-xs text-neutral-400 font-medium mr-1">Try instant:</span>
                {PROMPT_STARTERS.slice(0, 4).map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    disabled={promptLoading}
                    onClick={() =>
                      handleDraftBlueprint({ prompt: s.prompt, ig: s.ig, buffer: s.buffer })
                    }
                    className="px-2.5 py-1 rounded-md bg-neutral-100 hover:bg-neutral-950 hover:text-white text-[11px] font-medium text-neutral-700 transition-colors"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {generatedBlueprint && (
              <div className="animate-panel-reveal flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#D7FBE6] border border-emerald-300/80 text-xs sm:text-sm text-[#065F3A]">
                <span>
                  Preview generated for <strong>{generatedBlueprint.storeName}</strong> ({generatedBlueprint.presetName})
                </span>
                <button
                  type="button"
                  onClick={() => scrollToSection("prompt-studio")}
                  className="font-bold underline underline-offset-4 hover:opacity-80"
                >
                  Edit country prices &amp; publish &rarr;
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Coolors Iconic 5-Column Interactive Store Swatch Board OR Drafted Storefront */}
          <div className="lg:col-span-6">
            {generatedBlueprint ? (
              <div
                key={generatedBlueprint.slug + generatedBlueprint.presetId}
                className="animate-panel-reveal rounded-2xl border border-neutral-200 bg-white overflow-hidden shadow-xl"
              >
                {/* Coolors-style Store Palette Header Bar */}
                <div className="px-4 py-2.5 border-b border-neutral-200 flex items-center justify-between bg-neutral-50">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/10"
                      style={{ backgroundColor: generatedBlueprint.colors?.brandPrimary || "#0066FF" }}
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/10"
                      style={{ backgroundColor: generatedBlueprint.colors?.brandAccent || "#18181B" }}
                    />
                    <span className="font-bold text-xs text-neutral-950 ml-1">
                      {generatedBlueprint.storeName}
                    </span>
                    <span className="text-[11px] font-mono text-neutral-400">
                      /s/{effectiveSlug || generatedBlueprint.slug}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGeneratedBlueprint(null)}
                    className="text-[11px] font-semibold text-neutral-500 hover:text-neutral-950"
                  >
                    Reset swatches
                  </button>
                </div>

                {/* Editorial Luxury Hero Banner */}
                <div className="relative min-h-[240px] flex items-end p-6 overflow-hidden">
                  <img
                    src={generatedBlueprint.heroSlide.desktopImageUrl}
                    alt={generatedBlueprint.heroSlide.heading}
                    className="absolute inset-0 w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/25" />
                  <div className="relative z-10 w-full flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
                    <div className="space-y-1.5 max-w-sm">
                      <span
                        className="inline-block px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-[0.2em] text-white"
                        style={{ backgroundColor: generatedBlueprint.colors?.brandPrimary || "#C5A059" }}
                      >
                        {generatedBlueprint.presetName}
                      </span>
                      <h3
                        className="text-xl sm:text-2xl font-semibold leading-tight text-white"
                        style={{
                          fontFamily: `'${generatedBlueprint.typography?.displayFont || "Playfair Display"}', Georgia, serif`,
                        }}
                      >
                        {generatedBlueprint.heroSlide.heading}
                      </h3>
                      <p className="text-xs text-white/80 line-clamp-1">
                        {generatedBlueprint.tagline}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => scrollToSection("prompt-studio")}
                      className="w-fit px-4 py-2 rounded-lg text-white text-xs font-semibold transition-all shrink-0 shadow-md"
                      style={{ backgroundColor: generatedBlueprint.colors?.brandPrimary || "#0066FF" }}
                    >
                      Customize Vibe &rarr;
                    </button>
                  </div>
                </div>

                {/* Tailored Products Row */}
                <div className="p-4 grid grid-cols-2 gap-3 bg-white border-t border-neutral-200">
                  {blueprintProducts.slice(0, 2).map((prod) => (
                    <div
                      key={prod.title}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-neutral-50 border border-neutral-200/80"
                    >
                      <img
                        src={prod.thumbnail}
                        alt={prod.title}
                        className="w-14 h-14 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-neutral-950 line-clamp-1">
                          {prod.title}
                        </div>
                        <div className="text-[11px] font-mono text-neutral-600 mt-0.5 whitespace-nowrap">
                          ₹{prod.prices.inr} &bull; ${prod.prices.usd} &bull; AED {prod.prices.aed}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* Interactive 5-Stripe Coolors Expanding Color-Block Store Showcase */
              <div
                onMouseEnter={() => setIsSwatchHovering(true)}
                onMouseLeave={() => setIsSwatchHovering(false)}
                className="flex h-[340px] sm:h-[400px] rounded-2xl overflow-hidden border border-neutral-200 shadow-lg select-none"
              >
                {HERO_SWATCH_STORES.map((swatch, idx) => {
                  const isActive = idx === activeSwatchIdx;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onMouseEnter={() => setActiveSwatchIdx(idx)}
                      onClick={() => handleDraftBlueprint({ prompt: swatch.prompt, ig: "" })}
                      style={{ backgroundColor: swatch.hex }}
                      className={`relative h-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col justify-between p-4 text-left overflow-hidden cursor-pointer ${
                        isActive ? "flex-[2.8]" : "flex-1"
                      } ${swatch.textDark ? "text-neutral-950" : "text-white"}`}
                    >
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider opacity-75">
                        {swatch.hex}
                      </span>

                      {isActive ? (
                        <div className="space-y-3 animate-panel-reveal w-full">
                          <div className="w-full aspect-[4/3] rounded-xl overflow-hidden shadow-md bg-black/10">
                            <img
                              src={swatch.image}
                              alt={swatch.label}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="text-lg font-swiss-display font-black leading-tight">
                              {swatch.label}
                            </div>
                            <div className="text-xs font-mono opacity-85 mt-0.5">{swatch.price}</div>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider underline underline-offset-4`}
                          >
                            Build this store &rarr;
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] font-bold tracking-tight [writing-mode:vertical-rl] rotate-180 opacity-85 self-center">
                          {swatch.label}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 3. CONTINUOUS CAPABILITY MARQUEE + EDITORIAL & "STYLE OF THE DAY" */}
      {/* ================================================================== */}
      <div className="border-y border-neutral-200 bg-white py-5 overflow-hidden">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-neutral-400 text-center mb-4">
          BUILT FOR INDEPENDENT D2C BRANDS &amp; CREATORS WORLDWIDE
        </p>
        <div className="overflow-hidden">
          <div className="animate-marquee-track items-center gap-12 px-6 text-sm sm:text-base font-swiss-display font-extrabold text-neutral-800">
            {[
              "Prompt Storefront Studio",
              "Manual Country Rates",
              "Auto Geo-IP 5 Currencies",
              "0% Transaction Commission",
              "Razorpay + Stripe + COD",
              "Shiprocket & Delhivery AWB",
              "Google Shopping XML Feed",
              "WhatsApp Cart Recovery",
              "Prompt Storefront Studio",
              "Manual Country Rates",
              "Auto Geo-IP 5 Currencies",
              "0% Transaction Commission",
              "Razorpay + Stripe + COD",
              "Shiprocket & Delhivery AWB",
              "Google Shopping XML Feed",
              "WhatsApp Cart Recovery",
            ].map((item, idx) => (
              <span key={idx} className="whitespace-nowrap inline-flex items-center gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-300" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      <section className="py-16 sm:py-20 px-5 sm:px-8 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <p className="lg:col-span-7 text-base sm:text-lg text-neutral-700 leading-relaxed max-w-2xl">
            The Ecom Buddy replaces complicated storefront builders and high-commission checkout
            intermediaries with one fast workspace. Generate complete storefronts from a plain
            prompt, adjust selling prices individually for India, the USA, Dubai, UK, and Europe,
            and own 100% of every customer contact without lock-in.
          </p>

          <div className="lg:col-span-5 relative pt-4">
            {/* Coolors "Style of the day" handwritten arrow annotation */}
            <div className="flex items-center gap-1.5 mb-2 ml-4 text-neutral-700 -rotate-2">
              <span className="font-script-note text-xl font-bold uppercase tracking-wider">
                STYLE OF THE DAY
              </span>
              <svg
                className="w-5 h-5 text-neutral-500 translate-y-1"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.6}
                strokeLinecap="round"
              >
                <path d="M7 4 C 7 13, 13 17, 19 18" />
                <path d="M15 14 L 19 18 L 14 21" />
              </svg>
            </div>

            <button
              type="button"
              onClick={() => handleDraftBlueprint({ prompt: HERO_SWATCH_STORES[0].prompt, ig: "" })}
              className="w-full text-left p-5 rounded-2xl border border-neutral-200 bg-white hover:border-neutral-400 hover:shadow-lg transition-all duration-300 flex items-center gap-4 group"
            >
              <div className="w-16 h-16 rounded-xl bg-[#2F5343] shrink-0 group-hover:scale-105 transition-transform" />
              <div className="min-w-0">
                <div className="text-base font-swiss-display font-black text-neutral-950">
                  Hunter Botanical Atelier
                </div>
                <p className="text-xs text-neutral-500 mt-0.5 leading-relaxed">
                  Earthy artisanal palette paired with 5-currency checkout &amp; express Indian + export AWB tracking.
                </p>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 4. COOLORS SIGNATURE SATURATED PASTEL FEATURE BENTO CARDS */}
      {/* ================================================================== */}
      <section id="tools" className="py-12 sm:py-16 px-5 sm:px-8 bg-white">
        <div className="max-w-7xl mx-auto space-y-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-400 text-center">
            OUR TOOLS, CRAFTED TO HELP YOU SELL
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {COOLORS_TOOL_CARDS.map((card) => {
              const isExternalPath = card.href.startsWith("/");
              const content = (
                <div
                  className={`group h-full min-h-[250px] rounded-2xl ${card.bg} p-7 sm:p-8 flex flex-col justify-between gap-6 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:shadow-xl`}
                >
                  <div className="space-y-3">
                    <h3
                      className={`text-2xl sm:text-[28px] font-swiss-display font-black leading-[1.04] whitespace-pre-line ${card.titleColor}`}
                    >
                      {card.title}
                    </h3>
                    <p className="text-sm text-neutral-700 leading-relaxed">{card.body}</p>
                  </div>
                  <div
                    className={`flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.14em] ${card.titleColor}`}
                  >
                    <span>{card.cta}</span>
                    <IconArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                  </div>
                </div>
              );

              return isExternalPath ? (
                <a key={card.title} href={card.href} target="_blank" rel="noreferrer" className="block">
                  {content}
                </a>
              ) : (
                <a key={card.title} href={card.href} className="block">
                  {content}
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 5. LUXURY SPLIT-CANVAS VIBE STUDIO & INSTAGRAM ALL-PRODUCTS IMPORTER */}
      {/* ================================================================== */}
      <section id="prompt-studio" className="py-16 sm:py-20 px-4 sm:px-8 bg-[#FAFAFA] border-y border-neutral-200/80">
        <div className="max-w-[1380px] mx-auto space-y-8">
          {/* Studio Top Editorial Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0066FF]">
                Zero-Code Prompt Storefront Studio
              </span>
              <h2 className="text-3xl sm:text-4xl font-swiss-display font-black text-neutral-950 leading-[1.04]">
                Build by Vibe or Instagram Handle. Preview Every Luxury Section Live.
              </h2>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Describe what you sell or import your Instagram account &amp; entire catalog, choose a
                luxury mood palette, toggle bespoke sections, and set Manual Country Export Rates without touching code.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setVibeLeftTab("instagram")}
                className="px-4 py-2 rounded-lg border border-neutral-300 bg-white hover:border-neutral-950 text-xs font-semibold text-neutral-900 transition-colors"
              >
                Import Instagram Account &amp; Products
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("store-builder")}
                className="px-4 py-2 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-semibold transition-all active:scale-95"
              >
                Publish Store in 60s &rarr;
              </button>
            </div>
          </div>

          {/* Interactive Split-Canvas: Left Controls (5 cols) + Right Luxury Storefront Canvas (7 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT VIBE CONTROLS */}
            <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm">
              {/* Simple 3-Mode Control Bar */}
              <div className="grid grid-cols-3 border-b border-neutral-200 bg-neutral-50/80 text-xs font-semibold">
                {(
                  [
                    { id: "prompt", label: "1. Vibe Prompt" },
                    { id: "instagram", label: "2. Instagram Import" },
                    { id: "design", label: "3. Luxury & Sections" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setVibeLeftTab(tab.id)}
                    className={`py-3 px-2 text-center border-b-2 transition-all ${
                      vibeLeftTab === tab.id
                        ? "border-[#0066FF] bg-white text-[#0066FF]"
                        : "border-transparent text-neutral-500 hover:text-neutral-950"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="p-5 space-y-4">
                {promptError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    {promptError}
                  </div>
                )}

                {/* TAB 1: VIBE CODING PROMPT + LIVE CHAT REFINEMENT */}
                {vibeLeftTab === "prompt" && (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-neutral-900">
                        Tell us what you sell &amp; vibe (in plain words)
                      </label>
                      <textarea
                        rows={3}
                        value={promptInput}
                        onChange={(e) => setPromptInput(e.target.value)}
                        placeholder="e.g. Black & gold bridal jewellery atelier in Kochi shipped across India, Dubai & London"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white text-sm text-neutral-950 focus:outline-none focus:border-[#0066FF]"
                      />
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {PROMPT_STARTERS.map((starter) => (
                        <button
                          key={starter.label}
                          type="button"
                          disabled={promptLoading}
                          onClick={() =>
                            handleDraftBlueprint({
                              prompt: starter.prompt,
                              ig: starter.ig,
                              buffer: starter.buffer,
                            })
                          }
                          className="px-2.5 py-1 rounded-md border border-neutral-200 bg-neutral-50 hover:bg-neutral-950 hover:text-white text-[11px] font-medium text-neutral-700 transition-colors"
                        >
                          {starter.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-12 gap-2.5">
                      <div className="col-span-7">
                        <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                          Instagram Handle (Optional)
                        </label>
                        <input
                          type="text"
                          value={igHandleInput}
                          onChange={(e) => setIgHandleInput(e.target.value)}
                          placeholder="@yourbrand"
                          className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-neutral-50 focus:bg-white text-xs font-mono focus:outline-none focus:border-[#0066FF]"
                        />
                      </div>
                      <div className="col-span-5">
                        <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                          Export Shipping +%
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={exportBufferPct}
                          onChange={(e) => setExportBufferPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                          className="w-full px-3 py-2 rounded-lg border border-neutral-200 bg-neutral-50 focus:bg-white text-xs font-mono focus:outline-none focus:border-[#0066FF]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={promptLoading}
                        onClick={() => handleDraftBlueprint()}
                        className="flex-1 px-4 py-2.5 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-semibold transition-all inline-flex items-center justify-center gap-2 disabled:opacity-60 active:scale-95"
                      >
                        {promptLoading ? (
                          <>
                            <IconLoader2 className="w-3.5 h-3.5 animate-spin" /> Crafting Store...
                          </>
                        ) : (
                          <>
                            Draft Storefront Blueprint <IconArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setVibeLeftTab("instagram")}
                        className="px-3.5 py-2.5 rounded-lg border border-neutral-300 hover:border-neutral-950 text-xs font-semibold text-neutral-800"
                      >
                        Pull from IG
                      </button>
                    </div>

                    {/* Live Vibe Chat Modifier (works anytime—even on starter storefront!) */}
                    <div className="pt-3 border-t border-neutral-200 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-neutral-900">
                          Vibe Tweaks Chat (Just type what you want changed)
                        </span>
                        <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                          Zero Code
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { label: "Noir & Gold Luxury", cmd: "Make theme noir black gold bridal luxury" },
                          { label: "Champagne Ivory", cmd: "Switch theme to champagne ivory editorial" },
                          { label: "Add Pearl Bangle ₹3499", cmd: "Add Royal Pearl Kundan Bangle for 3499" },
                          { label: "Dubai/US +20%", cmd: "Increase US and Dubai prices by 20%" },
                        ].map((chip) => (
                          <button
                            key={chip.label}
                            type="button"
                            disabled={promptLoading}
                            onClick={() => {
                              if (!generatedBlueprint) {
                                handleDraftBlueprint({ prompt: `${chip.cmd}`, ig: "" });
                              } else {
                                handleRefineBlueprint(chip.cmd);
                              }
                            }}
                            className="px-2.5 py-1 rounded-md bg-neutral-100 hover:bg-neutral-950 hover:text-white text-[10.5px] font-medium text-neutral-700 transition-colors"
                          >
                            {chip.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={refineInput}
                          onChange={(e) => setRefineInput(e.target.value)}
                          placeholder='e.g. "Change hero headline to Malabar Gold Reserve" or "Hide reviews"'
                          className="flex-1 px-3 py-2 rounded-lg border border-neutral-200 bg-neutral-50 focus:bg-white text-xs focus:outline-none focus:border-[#0066FF]"
                        />
                        <button
                          type="button"
                          disabled={promptLoading || !refineInput.trim()}
                          onClick={() => {
                            if (!generatedBlueprint) {
                              handleDraftBlueprint({ prompt: refineInput });
                            } else {
                              handleRefineBlueprint();
                            }
                          }}
                          className="px-4 py-2 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold disabled:opacity-50"
                        >
                          Apply
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: REAL INSTAGRAM ACCOUNT SCRAPER & ALL-PRODUCTS IMPORTER */}
                {vibeLeftTab === "instagram" && (
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-neutral-950">
                        Import Instagram Profile Details &amp; Entire Product Catalog
                      </div>
                      <p className="text-[11px] text-neutral-500 leading-relaxed">
                        Enter your Instagram handle to fetch brand bio &amp; profile details automatically. To import all individual products/posts in bulk, upload <span className="font-mono text-neutral-700">posts_1.json</span>, connect an IG Graph Token, or paste post captions + prices below.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[11px] font-semibold text-neutral-700">
                        Instagram Username or Page URL
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={igImportHandle}
                          onChange={(e) => setIgImportHandle(e.target.value)}
                          placeholder="@jaypore or https://instagram.com/yourshop"
                          className="flex-1 px-3 py-2 rounded-lg border border-neutral-200 bg-neutral-50 focus:bg-white text-xs font-mono focus:outline-none focus:border-[#0066FF]"
                        />
                        <button
                          type="button"
                          disabled={igImporting}
                          onClick={() => handleImportInstagram()}
                          className="px-4 py-2 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-semibold shrink-0 disabled:opacity-60"
                        >
                          {igImporting ? "Reading..." : "Scan IG Page"}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-neutral-700">
                          Paste Multiple Post Captions &amp; Prices (Imports ALL products)
                        </label>
                        <label className="text-[11px] font-semibold text-[#0066FF] hover:underline cursor-pointer">
                          Upload IG posts_1.json
                          <input
                            type="file"
                            accept=".json,application/json"
                            onChange={handleInstagramJsonFile}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <textarea
                        rows={4}
                        value={igBatchCaptions}
                        onChange={(e) => setIgBatchCaptions(e.target.value)}
                        placeholder={
                          "Handcrafted Silver Jhumka • ₹2,499 • Finish: Gold Plate\n---\nKanchipuram Bridal Saree • ₹8,999 • Free Size\n---\nSaffron Kumkumadi Oil 30ml • ₹1,499"
                        }
                        className="w-full px-3 py-2 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white text-xs font-mono focus:outline-none focus:border-[#0066FF]"
                      />
                    </div>

                    <details className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2">
                      <summary className="text-[11px] font-semibold text-neutral-700 cursor-pointer">
                        Optional: Meta Instagram Business Graph API Token (Auto-sync up to 50 posts)
                      </summary>
                      <input
                        type="password"
                        value={igImportToken}
                        onChange={(e) => setIgImportToken(e.target.value)}
                        placeholder="IGQVJ..."
                        className="mt-2 w-full px-2.5 py-1.5 rounded border border-neutral-200 bg-white text-xs font-mono focus:outline-none"
                      />
                    </details>

                    <button
                      type="button"
                      disabled={igImporting}
                      onClick={() => handleImportInstagram()}
                      className="w-full px-4 py-2.5 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      {igImporting ? (
                        <>
                          <IconLoader2 className="w-3.5 h-3.5 animate-spin" /> Importing Full Catalog...
                        </>
                      ) : (
                        <>
                          Import All Products &amp; Build Storefront <IconArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>

                    {igImportReport && (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5 text-xs">
                        <div className="flex items-center gap-2.5">
                          {igImportReport.profile?.avatarUrl && (
                            <img
                              src={igImportReport.profile.avatarUrl}
                              alt={igImportReport.profile.displayName || "IG"}
                              className="w-8 h-8 rounded-full object-cover border border-emerald-300"
                            />
                          )}
                          <div className="min-w-0">
                            <div className="font-bold text-emerald-950 truncate">
                              {igImportReport.profile?.displayName} ({igImportReport.profile?.handle || "Catalog"})
                            </div>
                            <div className="text-[11px] text-emerald-800">
                              {igImportReport.count} products imported &bull; Multi-currency ready
                            </div>
                          </div>
                        </div>
                        {igImportReport.timelineNote && (
                          <p className="text-[11px] text-emerald-900/80 leading-relaxed">
                            {igImportReport.timelineNote}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 3: LUXURY PALETTE MOODS, TOGGLEABLE SECTIONS & QUICK ADD ITEM */}
                {vibeLeftTab === "design" && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-neutral-900">
                        1-Click Luxury Palette &amp; Typography Mood
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {LUXURY_MOOD_OPTIONS.map((m) => {
                          const active = activePreviewBlueprint.luxuryMood === m.id;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              disabled={promptLoading}
                              onClick={() => handleMoodSwitch(m.id)}
                              className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                                active
                                  ? "border-[#0066FF] bg-[#DCE8FF]/40 ring-1 ring-[#0066FF]"
                                  : "border-neutral-200 bg-white hover:border-neutral-400"
                              }`}
                            >
                              <div className="flex -space-x-1 shrink-0">
                                <span
                                  className="w-5 h-5 rounded-full border border-black/15"
                                  style={{ backgroundColor: m.swatchA }}
                                />
                                <span
                                  className="w-5 h-5 rounded-full border border-black/15"
                                  style={{ backgroundColor: m.swatchB }}
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11.5px] font-bold text-neutral-950 truncate">
                                  {m.label}
                                </div>
                                <div className="text-[10px] text-neutral-500 truncate">{m.hint}</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-neutral-200">
                      <label className="block text-xs font-bold text-neutral-900">
                        Storefront Sections (Switch ON/OFF — saves live!)
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {VIBE_SECTION_LABELS.map((sec) => {
                          const enabled = activePreviewBlueprint.sectionToggles?.[sec.key] ?? true;
                          return (
                            <button
                              key={sec.key}
                              type="button"
                              onClick={() => toggleVibeSection(sec.key)}
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                                enabled
                                  ? "bg-neutral-950 text-white border-neutral-950"
                                  : "bg-neutral-100 text-neutral-400 border-neutral-200 line-through"
                              }`}
                            >
                              {sec.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <form
                      onSubmit={handleQuickAddVibeProduct}
                      className="pt-3 border-t border-neutral-200 space-y-2"
                    >
                      <label className="block text-xs font-bold text-neutral-900">
                        + Add Another Product Instantly
                      </label>
                      <div className="grid grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={newProdTitle}
                          onChange={(e) => setNewProdTitle(e.target.value)}
                          placeholder="Product name"
                          className="col-span-6 px-2.5 py-1.5 rounded-lg border border-neutral-200 text-xs"
                        />
                        <input
                          type="number"
                          min="99"
                          value={newProdPriceInr}
                          onChange={(e) => setNewProdPriceInr(e.target.value)}
                          placeholder="₹ INR"
                          className="col-span-3 px-2 py-1.5 rounded-lg border border-neutral-200 text-xs font-mono"
                        />
                        <button
                          type="submit"
                          className="col-span-3 px-2 py-1.5 rounded-lg bg-[#0066FF] text-white text-xs font-semibold hover:bg-[#0052CC]"
                        >
                          Add SKU
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT LIVE INTERACTIVE LUXURY STOREFRONT VIEWPORT */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl overflow-hidden border border-neutral-200 bg-white shadow-xl">
                {/* Browser Chrome Bar + Controls */}
                <div className="px-4 py-2.5 bg-neutral-50 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 text-xs font-semibold text-neutral-700 min-w-0">
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                      <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                      <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                    </div>
                    <span className="font-bold text-neutral-950 truncate max-w-[140px]">
                      {activePreviewBlueprint.storeName}
                    </span>
                    <span className="hidden sm:inline text-[10px] font-mono text-neutral-400">
                      /s/{effectiveSlug || activePreviewBlueprint.slug}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Live Buyer Country Price Switcher */}
                    <div className="hidden sm:flex items-center bg-white border border-neutral-200 rounded-lg p-0.5 text-[10px] font-bold">
                      {(["inr", "usd", "aed", "gbp", "eur"] as const).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setPreviewCountry(c)}
                          className={`px-2 py-1 rounded uppercase transition-colors ${
                            previewCountry === c
                              ? "bg-neutral-950 text-white"
                              : "text-neutral-500 hover:text-neutral-950"
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>

                    {/* Desktop / Mobile Switch */}
                    <div className="flex items-center bg-white border border-neutral-200 rounded-lg p-0.5 text-[10px] font-bold">
                      <button
                        type="button"
                        onClick={() => setPreviewDevice("desktop")}
                        className={`px-2 py-1 rounded ${previewDevice === "desktop" ? "bg-neutral-200 text-neutral-950" : "text-neutral-500"}`}
                      >
                        Desktop
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewDevice("mobile")}
                        className={`px-2 py-1 rounded ${previewDevice === "mobile" ? "bg-neutral-200 text-neutral-950" : "text-neutral-500"}`}
                      >
                        Mobile
                      </button>
                    </div>

                    {/* Studio Tab Switcher */}
                    <div className="flex items-center gap-0.5 bg-white p-0.5 rounded-lg border border-neutral-200 text-[11px] font-semibold">
                      {(
                        [
                          { id: "preview", label: "Prompt Blueprint" },
                          { id: "pricing", label: "Manual Country Rates" },
                          { id: "analytics", label: "Store Overview" },
                        ] as const
                      ).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setWorkspaceTab(t.id)}
                          className={`px-2.5 py-1 rounded-md transition-all ${
                            workspaceTab === t.id
                              ? "bg-[#0066FF] text-white"
                              : "text-neutral-600 hover:text-neutral-950"
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* VIEWPORT CONTENT */}
                <div className="bg-neutral-100/70">
                  {workspaceTab === "preview" && (
                    <div key="tab-preview" className="p-2 sm:p-4 flex justify-center animate-panel-reveal">
                      <div
                        className={`w-full transition-all duration-300 rounded-xl overflow-hidden border shadow-2xl max-h-[680px] overflow-y-auto ${
                          previewDevice === "mobile" ? "max-w-[390px]" : "max-w-full"
                        }`}
                        style={{
                          backgroundColor: activePreviewBlueprint.colors?.surfaceBase || "#0F0F10",
                          color: activePreviewBlueprint.colors?.textPrimary || "#FAF7F2",
                          borderColor: activePreviewBlueprint.colors?.borderSubtle || "#2A2A2D",
                        }}
                      >
                        {/* 1. Luxury Announcement Ribbon */}
                        {(activePreviewBlueprint.sectionToggles?.announcement ?? true) && (
                          <div
                            className="px-4 py-1.5 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-white"
                            style={{ backgroundColor: activePreviewBlueprint.colors?.brandPrimary || "#C5A059" }}
                          >
                            {activePreviewBlueprint.announcementText}
                          </div>
                        )}

                        {/* 2. Editorial Store Header */}
                        <div
                          className="px-5 py-3.5 border-b flex items-center justify-between gap-3"
                          style={{
                            backgroundColor: activePreviewBlueprint.colors?.headerBg || activePreviewBlueprint.colors?.surfaceBase,
                            color: activePreviewBlueprint.colors?.headerText || activePreviewBlueprint.colors?.textPrimary,
                            borderColor: activePreviewBlueprint.colors?.borderSubtle || "rgba(255,255,255,0.12)",
                          }}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                              style={{ backgroundColor: activePreviewBlueprint.colors?.brandPrimary || "#C5A059" }}
                            >
                              {activePreviewBlueprint.storeName.slice(0, 1).toUpperCase()}
                            </span>
                            <span
                              className="text-base sm:text-lg font-semibold tracking-tight truncate"
                              style={{ fontFamily: `'${activePreviewBlueprint.typography?.displayFont || "Playfair Display"}', Georgia, serif` }}
                            >
                              {activePreviewBlueprint.storeName}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.14em] opacity-80">
                            <span className="hidden sm:inline">Shop</span>
                            <span className="hidden sm:inline">Capsules</span>
                            <span className="px-2 py-0.5 rounded border border-current font-mono text-[10px]">
                              {previewCountry.toUpperCase()}
                            </span>
                            <span>Bag (0)</span>
                          </div>
                        </div>

                        {/* 3. Full-Bleed Architectural Luxury Hero */}
                        <div className="relative min-h-[290px] sm:min-h-[340px] flex items-end p-6 sm:p-9 overflow-hidden">
                          <img
                            src={activePreviewBlueprint.heroSlide.desktopImageUrl}
                            alt={activePreviewBlueprint.heroSlide.heading}
                            className="absolute inset-0 w-full h-full object-cover object-center"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/25" />
                          <div className="relative z-10 max-w-lg space-y-2.5 text-white">
                            <span
                              className="inline-block px-2.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-[0.22em] text-white"
                              style={{ backgroundColor: activePreviewBlueprint.colors?.brandPrimary || "#C5A059" }}
                            >
                              {activePreviewBlueprint.heroSlide.badge}
                            </span>
                            <div className="text-[10px] uppercase tracking-[0.26em] text-white/80">
                              {activePreviewBlueprint.heroSlide.subheading}
                            </div>
                            <h3
                              className="text-2xl sm:text-4xl font-semibold leading-[1.08] text-white"
                              style={{ fontFamily: `'${activePreviewBlueprint.typography?.displayFont || "Playfair Display"}', Georgia, serif` }}
                            >
                              {activePreviewBlueprint.heroSlide.heading}
                            </h3>
                            <p className="text-xs text-white/85 leading-relaxed line-clamp-2">
                              {activePreviewBlueprint.heroSlide.description}
                            </p>
                            <div className="pt-2">
                              <span
                                className="inline-flex items-center gap-2 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white rounded"
                                style={{ backgroundColor: activePreviewBlueprint.colors?.brandPrimary || "#C5A059" }}
                              >
                                {activePreviewBlueprint.heroSlide.ctaLabel} &rarr;
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* 4. Provenance Trust Strip */}
                        {(activePreviewBlueprint.sectionToggles?.trust_benefits ?? true) && (
                          <div
                            className="px-5 py-3 border-y grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] uppercase tracking-[0.12em] font-semibold text-center opacity-85"
                            style={{
                              backgroundColor: activePreviewBlueprint.colors?.surfaceSubtle,
                              borderColor: activePreviewBlueprint.colors?.borderSubtle,
                            }}
                          >
                            <div>Insured Global Ship</div>
                            <div>Hallmarked Authentic</div>
                            <div>5-Currency Checkout</div>
                            <div>Direct UPI &amp; COD</div>
                          </div>
                        )}

                        {/* 5. 2-Column Editorial Capsules Split */}
                        {(activePreviewBlueprint.sectionToggles?.split_promo_grid ?? true) && activePreviewBlueprint.splitPromo && (
                          <div className="p-5 sm:p-7 space-y-4">
                            <div className="flex items-end justify-between">
                              <div>
                                <div className="text-[10px] uppercase tracking-[0.2em] opacity-65">CURATED CAPSULES</div>
                                <h4
                                  className="text-xl sm:text-2xl font-semibold"
                                  style={{ fontFamily: `'${activePreviewBlueprint.typography?.displayFont || "Playfair Display"}', Georgia, serif` }}
                                >
                                  {activePreviewBlueprint.splitPromo.sectionTitle}
                                </h4>
                              </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {[
                                {
                                  badge: activePreviewBlueprint.splitPromo.leftBadge,
                                  title: activePreviewBlueprint.splitPromo.leftTitle,
                                  sub: activePreviewBlueprint.splitPromo.leftSubtitle,
                                  img: activePreviewBlueprint.splitPromo.leftImage,
                                },
                                {
                                  badge: activePreviewBlueprint.splitPromo.rightBadge,
                                  title: activePreviewBlueprint.splitPromo.rightTitle,
                                  sub: activePreviewBlueprint.splitPromo.rightSubtitle,
                                  img: activePreviewBlueprint.splitPromo.rightImage,
                                },
                              ].map((card) => (
                                <div key={card.title} className="relative aspect-[16/11] rounded-xl overflow-hidden p-5 flex flex-col justify-end">
                                  <img src={card.img} alt={card.title} className="absolute inset-0 w-full h-full object-cover" />
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                                  <div className="relative z-10 text-white space-y-1">
                                    <span
                                      className="inline-block px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest"
                                      style={{ backgroundColor: activePreviewBlueprint.colors?.brandPrimary || "#C5A059" }}
                                    >
                                      {card.badge}
                                    </span>
                                    <div
                                      className="text-lg font-semibold leading-tight"
                                      style={{ fontFamily: `'${activePreviewBlueprint.typography?.displayFont || "Playfair Display"}', Georgia, serif` }}
                                    >
                                      {card.title}
                                    </div>
                                    <div className="text-[11px] text-white/80 line-clamp-1">{card.sub}</div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 6. Luxury Product Lookbook Grid */}
                        {(activePreviewBlueprint.sectionToggles?.featured_products ?? true) && (
                          <div className="p-5 sm:p-7 space-y-4">
                            <div className="flex flex-wrap items-end justify-between gap-2">
                              <div>
                                <div className="text-[10px] uppercase tracking-[0.2em] opacity-65">
                                  {activePreviewProducts.length} CURATED ITEMS
                                </div>
                                <h4
                                  className="text-xl sm:text-2xl font-semibold"
                                  style={{ fontFamily: `'${activePreviewBlueprint.typography?.displayFont || "Playfair Display"}', Georgia, serif` }}
                                >
                                  The Collection
                                </h4>
                              </div>
                              <button
                                type="button"
                                onClick={() => setWorkspaceTab("pricing")}
                                className="text-[11px] font-semibold underline underline-offset-4 opacity-85 hover:opacity-100"
                              >
                                Edit Country Rates ({previewCountry.toUpperCase()}) &rarr;
                              </button>
                            </div>

                            <div className={`grid gap-4 ${previewDevice === "mobile" ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4"}`}>
                              {activePreviewProducts.slice(0, 12).map((item, idx) => (
                                <div
                                  key={`${item.title}-${idx}`}
                                  className="group rounded-xl overflow-hidden border transition-all"
                                  style={{
                                    backgroundColor: activePreviewBlueprint.colors?.surfaceSubtle,
                                    borderColor: activePreviewBlueprint.colors?.borderSubtle,
                                  }}
                                >
                                  <div className="aspect-[4/5] overflow-hidden relative bg-black/10">
                                    <img
                                      src={item.thumbnail}
                                      alt={item.title}
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                  </div>
                                  <div className="p-3 space-y-1">
                                    <div className="text-[10px] uppercase tracking-wider opacity-65 truncate">
                                      {item.optionValues?.[0] || item.subtitle}
                                    </div>
                                    <div className="text-xs font-semibold leading-snug line-clamp-1">
                                      {item.title}
                                    </div>
                                    <div className="text-xs font-mono font-bold pt-0.5" style={{ color: activePreviewBlueprint.colors?.brandPrimary }}>
                                      {formatPreviewPrice(item)}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                            {activePreviewProducts.length > 12 && (
                              <div className="text-center text-[11px] opacity-75">
                                + {activePreviewProducts.length - 12} more imported Instagram products ready to publish!
                              </div>
                            )}
                          </div>
                        )}

                        {/* 7. Privilege Code Archive Banner */}
                        {(activePreviewBlueprint.sectionToggles?.promotional_banner ?? true) && activePreviewBlueprint.promoBanner && (
                          <div className="px-5 sm:px-7 pb-6">
                            <div
                              className="rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border"
                              style={{
                                backgroundColor: activePreviewBlueprint.colors?.surfaceInverted || "#FAF7F2",
                                color: activePreviewBlueprint.colors?.textInverted || "#111112",
                                borderColor: activePreviewBlueprint.colors?.borderSubtle,
                              }}
                            >
                              <div className="space-y-1.5 max-w-md">
                                <span className="text-[9px] font-bold uppercase tracking-[0.2em] opacity-70">
                                  {activePreviewBlueprint.promoBanner.badge}
                                </span>
                                <h4
                                  className="text-lg sm:text-2xl font-semibold leading-tight"
                                  style={{ fontFamily: `'${activePreviewBlueprint.typography?.displayFont || "Playfair Display"}', Georgia, serif` }}
                                >
                                  {activePreviewBlueprint.promoBanner.headline}
                                </h4>
                                <p className="text-xs opacity-75">{activePreviewBlueprint.promoBanner.description}</p>
                              </div>
                              <div className="px-4 py-2 rounded-lg border border-dashed border-current font-mono text-xs font-bold shrink-0">
                                CODE: {activePreviewBlueprint.promoBanner.couponCode}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 8. Heritage Brand Story */}
                        {(activePreviewBlueprint.sectionToggles?.editorial_story ?? true) && activePreviewBlueprint.editorialStory && (
                          <div
                            className="px-5 sm:px-7 py-7 border-t grid grid-cols-1 sm:grid-cols-12 gap-5 items-center"
                            style={{ borderColor: activePreviewBlueprint.colors?.borderSubtle }}
                          >
                            <div className="sm:col-span-5 aspect-[4/3] rounded-xl overflow-hidden bg-black/10">
                              <img
                                src={activePreviewBlueprint.editorialStory.image || activePreviewBlueprint.heroSlide.desktopImageUrl}
                                alt={activePreviewBlueprint.editorialStory.headline}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="sm:col-span-7 space-y-2">
                              <span
                                className="text-[9px] font-bold uppercase tracking-[0.2em]"
                                style={{ color: activePreviewBlueprint.colors?.brandPrimary }}
                              >
                                {activePreviewBlueprint.editorialStory.badge || "HOUSE STORY"}
                              </span>
                              <h4
                                className="text-xl sm:text-2xl font-semibold leading-tight"
                                style={{ fontFamily: `'${activePreviewBlueprint.typography?.displayFont || "Playfair Display"}', Georgia, serif` }}
                              >
                                {activePreviewBlueprint.editorialStory.headline}
                              </h4>
                              <p className="text-xs opacity-80 leading-relaxed">
                                {activePreviewBlueprint.editorialStory.paragraph}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* 9. Verified Patron Reviews + Boutique Footer */}
                        {(activePreviewBlueprint.sectionToggles?.testimonials_row ?? true) && activePreviewBlueprint.testimonials && (
                          <div
                            className="px-5 sm:px-7 py-6 border-t grid grid-cols-1 sm:grid-cols-3 gap-3"
                            style={{
                              backgroundColor: activePreviewBlueprint.colors?.surfaceSubtle,
                              borderColor: activePreviewBlueprint.colors?.borderSubtle,
                            }}
                          >
                            {activePreviewBlueprint.testimonials.map((t) => (
                              <div
                                key={t.name}
                                className="p-3.5 rounded-lg border text-xs space-y-2"
                                style={{
                                  backgroundColor: activePreviewBlueprint.colors?.surfaceBase,
                                  borderColor: activePreviewBlueprint.colors?.borderSubtle,
                                }}
                              >
                                <div style={{ color: activePreviewBlueprint.colors?.brandPrimary }}>★★★★★</div>
                                <p className="text-[11px] opacity-85 line-clamp-3">&ldquo;{t.quote}&rdquo;</p>
                                <div className="text-[10px] font-semibold opacity-70">
                                  {t.name} &bull; {t.location}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <div
                          className="px-6 py-5 border-t text-[11px] flex flex-wrap items-center justify-between gap-2 text-neutral-300"
                          style={{
                            backgroundColor: activePreviewBlueprint.colors?.footerBg || "#09090A",
                            borderColor: activePreviewBlueprint.colors?.borderSubtle,
                          }}
                        >
                          <span className="font-semibold text-white">{activePreviewBlueprint.storeName}</span>
                          <span>
                            {activePreviewBlueprint.instagramHandle ? `Instagram: ${activePreviewBlueprint.instagramHandle} • ` : ""}
                            India &amp; Worldwide Shipping
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {workspaceTab === "analytics" && (
                    <div key="tab-analytics" className="p-6 space-y-4 bg-white animate-panel-reveal">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-bold text-neutral-950">Store Overview</h3>
                          <p className="text-xs text-neutral-500">Multi-currency revenue &amp; direct bank payouts</p>
                        </div>
                        <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-neutral-100 text-neutral-600">
                          0% Platform Fee
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-3.5 rounded-xl bg-[#D7FBE6]/60 border border-emerald-200/70">
                          <div className="text-[11px] text-neutral-600">Direct Payout</div>
                          <div className="text-xl font-swiss-display font-black text-neutral-950 mt-0.5">
                            ₹84,250
                          </div>
                          <div className="text-[11px] font-semibold text-[#065F3A] mt-0.5">+12.4% wk</div>
                        </div>
                        <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200">
                          <div className="text-[11px] text-neutral-600">Total Orders</div>
                          <div className="text-xl font-swiss-display font-black text-neutral-950 mt-0.5">
                            248
                          </div>
                          <div className="text-[11px] font-semibold text-neutral-500 mt-0.5">AWB Synced</div>
                        </div>
                        <div className="p-3.5 rounded-xl bg-[#DCE8FF]/50 border border-blue-200/70">
                          <div className="text-[11px] text-neutral-600">Customers</div>
                          <div className="text-xl font-swiss-display font-black text-neutral-950 mt-0.5">
                            182
                          </div>
                          <div className="text-[11px] font-semibold text-[#14429E] mt-0.5">100% Owned</div>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
                        <div className="flex items-center justify-between text-xs font-bold text-neutral-900">
                          <span>Direct Multi-Country Sales</span>
                          <span className="font-mono text-[#0066FF]">INR • USD • AED • GBP • EUR</span>
                        </div>
                        <svg viewBox="0 0 400 84" className="w-full h-24 overflow-visible">
                          <defs>
                            <linearGradient id="coolorsLineWash" x1="0" x2="0" y1="0" y2="1">
                              <stop offset="0%" stopColor="#0066FF" stopOpacity="0.18" />
                              <stop offset="100%" stopColor="#0066FF" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <line x1="0" y1="22" x2="400" y2="22" stroke="#e5e5e5" strokeDasharray="3 3" />
                          <line x1="0" y1="54" x2="400" y2="54" stroke="#e5e5e5" strokeDasharray="3 3" />
                          <path
                            d="M 0 72 C 45 64, 75 34, 125 40 C 175 46, 205 60, 248 34 C 290 12, 338 18, 400 8 L 400 84 L 0 84 Z"
                            fill="url(#coolorsLineWash)"
                          />
                          <path
                            d="M 0 72 C 45 64, 75 34, 125 40 C 175 46, 205 60, 248 34 C 290 12, 338 18, 400 8"
                            fill="none"
                            stroke="#0066FF"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                          />
                          <circle cx="400" cy="8" r="4" fill="#0066FF" stroke="#ffffff" strokeWidth="2" />
                        </svg>
                      </div>
                    </div>
                  )}

                  {workspaceTab === "pricing" && (
                    <div key="tab-pricing" className="p-6 space-y-3 bg-white animate-panel-reveal">
                      <div>
                        <h3 className="text-xs font-bold text-neutral-950 uppercase tracking-wider">
                          Manual Foreign Country Pricing Matrix
                        </h3>
                        <p className="text-xs text-neutral-500 mt-0.5">
                          Override India (INR) or international buyer prices (USA USD, UAE AED, UK GBP, EU EUR) across all {activePreviewProducts.length} items.
                        </p>
                      </div>
                      {blueprintProducts.length > 0 ? (
                        <div className="overflow-x-auto max-h-[420px] overflow-y-auto rounded-xl border border-neutral-200">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-semibold text-[10px] uppercase">
                                <th className="py-2.5 px-3">Product</th>
                                <th className="py-2.5 px-2">IN (₹)</th>
                                <th className="py-2.5 px-2">US ($)</th>
                                <th className="py-2.5 px-2">AE (AED)</th>
                                <th className="py-2.5 px-2">GB (£)</th>
                                <th className="py-2.5 px-2">EU (€)</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-100">
                              {blueprintProducts.map((bpProd, pIdx) => (
                                <tr key={`${bpProd.title}-${pIdx}`}>
                                  <td className="py-2.5 px-3 font-semibold text-neutral-950 max-w-[160px] truncate">
                                    {bpProd.title}
                                  </td>
                                  {(["inr", "usd", "aed", "gbp", "eur"] as const).map((curr) => (
                                    <td key={curr} className="py-2.5 px-1.5">
                                      <input
                                        type="number"
                                        step="any"
                                        min="0"
                                        value={bpProd.prices[curr]}
                                        onChange={(e) =>
                                          updateBlueprintProductPrice(pIdx, curr, e.target.value)
                                        }
                                        className="w-16 px-2 py-1 text-xs font-mono border border-neutral-200 rounded focus:outline-none focus:border-[#0066FF]"
                                      />
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="p-5 rounded-xl border border-neutral-200 text-xs text-neutral-600">
                          Draft a store prompt or import an Instagram account to customize per-country pricing across all SKUs right here.
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Sticky Studio Bottom Action Bar */}
                <div className="px-4 py-3 bg-neutral-50 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-neutral-600">
                    <strong className="text-neutral-950">{activePreviewProducts.length} products</strong> &bull;{" "}
                    <span>{activePreviewBlueprint.luxuryMoodLabel || activePreviewBlueprint.presetName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setWorkspaceTab("pricing")}
                      className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs font-semibold text-neutral-800 hover:border-neutral-950"
                    >
                      Manual Country Rates
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection("store-builder")}
                      className="px-4 py-1.5 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-semibold transition-colors"
                    >
                      Publish Live Store &rarr;
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 6. MORE USEFUL CAPABILITIES (COOLORS CLEAN GRAY CARDS) + MARKETS */}
      {/* ================================================================== */}
      <section className="py-16 sm:py-20 px-5 sm:px-8 bg-white border-b border-neutral-200/80">
        <div className="max-w-7xl mx-auto space-y-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-400 text-center">
            MORE BUILT-IN COMMERCE TOOLS
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SECONDARY_RESOURCES.map((item) => (
              <div
                key={item.title}
                className="rounded-xl bg-[#F7F8FA] border border-neutral-200/60 p-6 space-y-2 hover:bg-neutral-100/80 transition-colors"
              >
                <h3 className="text-base font-swiss-display font-black text-neutral-950">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>

          {/* Coolors-style Minimal Platform Pill Row (5 Target Export Markets) */}
          <div className="pt-4 space-y-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-neutral-400 text-center">
              NATIVE MULTI-CURRENCY MARKETS READY OUT OF THE BOX
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 max-w-5xl mx-auto">
              {[
                { title: "India • INR ₹", sub: "UPI & COD Native" },
                { title: "USA • USD $", sub: "2-Decimal Manual Rate" },
                { title: "UAE • AED", sub: "Gulf Export Ready" },
                { title: "UK • GBP £", sub: "Stripe & Card Payouts" },
                { title: "Europe • EUR €", sub: "Open Portability Ready" },
              ].map((m) => (
                <div
                  key={m.title}
                  className="rounded-xl border border-neutral-200 bg-white px-4 py-4 text-center hover:border-neutral-950 transition-colors"
                >
                  <div className="text-sm font-swiss-display font-black text-neutral-950">
                    {m.title}
                  </div>
                  <div className="text-[11px] text-neutral-500 mt-0.5">{m.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 7. STOREFRONTS GALLERY + DIRECT SOVEREIGNTY OWNERSHIP COMPARISON */}
      {/* ================================================================== */}
      <section id="storefronts" className="py-16 sm:py-20 px-5 sm:px-8 bg-[#FAFAFA] border-b border-neutral-200/80">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-400">
              Visual Storefronts
            </span>
            <h2 className="text-3xl sm:text-4xl font-swiss-display font-black text-neutral-950 leading-[1.05]">
              Pick a storefront family built for what you sell.
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              Every storefront style adapts colors, typography, and grids cleanly to your products—click any family below to preview it immediately.
            </p>
            <div className="flex flex-wrap gap-2">
              {STOREFRONT_FAMILIES.map((fam, idx) => (
                <button
                  key={fam.id}
                  type="button"
                  onClick={() => setActiveFamilyIdx(idx)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all border flex items-center gap-2 ${
                    idx === activeFamilyIdx
                      ? "bg-neutral-950 text-white border-neutral-950"
                      : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: fam.hex }}
                  />
                  {fam.label}
                </button>
              ))}
            </div>
            <div className="pt-1 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  handleDraftBlueprint({
                    prompt: activeFamily.samplePrompt,
                    presetId: activeFamily.id,
                    scrollTarget: "prompt-studio",
                  })
                }
                className="px-5 py-2.5 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-semibold transition-colors inline-flex items-center gap-2"
              >
                Use {activeFamily.label} For My Store <IconArrowRight className="w-3.5 h-3.5" />
              </button>
              <Link
                href="/"
                className="px-5 py-2.5 rounded-lg bg-white border border-neutral-200 text-xs font-semibold text-neutral-900 hover:border-neutral-950"
              >
                Inspect Live Demo
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl overflow-hidden border border-neutral-200 bg-white shadow-lg">
              <div className="px-4 py-2.5 border-b border-neutral-200 flex items-center justify-between text-xs bg-neutral-50">
                <span className="font-bold text-neutral-950">{activeFamily.label}</span>
                <span className="font-mono text-neutral-500">{activeFamily.category}</span>
              </div>
              <div className="relative aspect-[16/9] overflow-hidden bg-neutral-100">
                <img
                  key={activeFamily.image}
                  src={activeFamily.image}
                  alt={activeFamily.title}
                  className="w-full h-full object-cover animate-panel-reveal"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex flex-col justify-end p-6 text-white">
                  <div className="text-[11px] font-mono uppercase tracking-widest opacity-80">
                    {activeFamily.category}
                  </div>
                  <div className="text-2xl font-swiss-display font-black mt-0.5">
                    {activeFamily.title}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="ownership" className="py-16 sm:py-20 px-5 sm:px-8 bg-white border-b border-neutral-200/80">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0066FF]">
              Direct Commerce Sovereignty
            </span>
            <h2 className="text-3xl sm:text-4xl font-swiss-display font-black text-neutral-950 leading-[1.05]">
              Stop Surrendering Margin. Own Every Customer.
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              Avoid closed search-checkout intermediaries that pool buyer contact telemetry and restrict custom regional export margins. Run on your own URL with zero platform fees.
            </p>
          </div>

          <div className="lg:col-span-7 overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th className="py-3.5 px-4 font-semibold text-neutral-500">Capability</th>
                  <th className="py-3.5 px-4 font-semibold text-neutral-500">
                    Closed Gatekeeper Platforms
                  </th>
                  <th className="py-3.5 px-4 font-bold text-[#0066FF] bg-[#DCE8FF]/40 border-l border-neutral-200">
                    The Ecom Buddy
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="hover:bg-neutral-50/60">
                    <td className="py-3 px-4 font-semibold text-neutral-950">{row.feature}</td>
                    <td className="py-3 px-4 text-neutral-500">{row.other}</td>
                    <td className="py-3 px-4 font-semibold text-neutral-950 bg-[#DCE8FF]/25 border-l border-neutral-200">
                      <span className="inline-flex items-center gap-2">
                        <IconCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        {row.ours}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 8. TRANSPARENT PRICING + 60-SECOND STORE PUBLISH FORM + CONTACT + FAQ */}
      {/* ================================================================== */}
      <section id="pricing" className="py-16 sm:py-20 px-5 sm:px-8 bg-[#FAFAFA] border-b border-neutral-200/80">
        <div className="max-w-7xl mx-auto space-y-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0066FF]">
                Transparent Plans
              </span>
              <h2 className="text-3xl sm:text-4xl font-swiss-display font-black text-neutral-950 mt-1">
                Flat Monthly Plans. Zero Per-Order Cut.
              </h2>
            </div>
            <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-1 text-xs font-semibold">
              {(["INR", "USD"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`px-4 py-1.5 rounded-md transition-colors ${
                    currency === c ? "bg-neutral-950 text-white" : "text-neutral-600 hover:text-neutral-950"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {plans.map((plan) => {
              const price = currency === "INR" ? plan.monthly_price_inr : plan.monthly_price_usd;
              const isSelected = selectedPlan === plan.id;
              const isFeatured = plan.id === "growth";
              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl p-8 flex flex-col justify-between transition-all ${
                    isFeatured
                      ? "bg-white text-neutral-950 border-2 border-[#0066FF] shadow-lg"
                      : "bg-white text-neutral-950 border border-neutral-200"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="text-xl font-swiss-display font-black">{plan.name}</h3>
                      {isFeatured && (
                        <span className="px-2.5 py-0.5 rounded bg-[#0066FF] text-white text-[10px] font-bold uppercase tracking-wider">
                          Popular
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-neutral-600 leading-relaxed min-h-[42px] mb-5">
                      {plan.tagline}
                    </p>
                    <div className="pb-5 mb-5 border-b border-neutral-200 flex items-baseline gap-1.5">
                      <span className="text-4xl font-swiss-display font-black tracking-tight">
                        {currency === "INR" ? `₹${price.toLocaleString("en-IN")}` : `$${price}`}
                      </span>
                      <span className="text-sm text-neutral-500">/month</span>
                    </div>
                    <ul className="space-y-2.5 mb-7 text-sm text-neutral-700">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5">
                          <IconCheck className="w-4 h-4 mt-0.5 text-[#0066FF] shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollToSection("store-builder", plan.id)}
                    className={`w-full py-3 rounded-lg text-sm font-semibold transition-colors ${
                      isFeatured || isSelected
                        ? "bg-[#0066FF] hover:bg-[#0052CC] text-white"
                        : "bg-neutral-100 hover:bg-neutral-200 text-neutral-950"
                    }`}
                  >
                    {isSelected ? `Selected: ${plan.name}` : `Start ${plan.name} Trial`}
                  </button>
                </div>
              );
            })}
          </div>

          {/* 60-Second Store Publish Form */}
          <div
            id="store-builder"
            className="bg-white rounded-2xl border border-neutral-200 p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
          >
            <div className="lg:col-span-5 space-y-4">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0066FF]">
                Publish Store in 60 Seconds
              </span>
              <h2 className="text-3xl font-swiss-display font-black text-neutral-950">
                {generatedBlueprint
                  ? `Launch "${generatedBlueprint.storeName}"`
                  : "Create Your Live Storefront"}
              </h2>
              <p className="text-sm text-neutral-600 leading-relaxed">
                {generatedBlueprint
                  ? `Theme "${generatedBlueprint.presetName}", ${blueprintProducts.length} tailored products, and country pricing are ready. Enter your email & password to go live.`
                  : "Reserve your store URL handle, configure 5-currency checkout & 7 legal policy pages, and log into your Merchant Console."}
              </p>
              <div className="rounded-xl overflow-hidden aspect-[16/9] border border-neutral-200">
                <img
                  src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=85"
                  alt="Independent retail showroom workspace"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              {createdTenant ? (
                <div className="space-y-6 p-6 rounded-xl bg-[#D7FBE6]/45 border border-emerald-300">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#065F3A]">
                      Provisioning Complete
                    </span>
                    <h3 className="text-2xl font-swiss-display font-black text-neutral-950 mt-1">
                      {createdTenant.store_name} is live!
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-white border border-neutral-200">
                      <div className="text-[11px] uppercase tracking-wider text-neutral-400">
                        Storefront URL
                      </div>
                      <div className="text-sm font-bold font-mono text-neutral-950 break-all mt-1 mb-2">
                        {createdTenant.storefront_path}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy("url", `${window.location.origin}${createdTenant.storefront_path}`)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0066FF] hover:underline"
                      >
                        <IconCopy className="w-3.5 h-3.5" />
                        {copiedField === "url" ? "Copied URL" : "Copy Storefront URL"}
                      </button>
                    </div>
                    <div className="p-4 rounded-xl bg-white border border-neutral-200">
                      <div className="text-[11px] uppercase tracking-wider text-neutral-400">
                        Merchant Login Email
                      </div>
                      <div className="text-sm font-bold text-neutral-950 break-all mt-1 mb-2">
                        {createdTenant.owner_email}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy("email", createdTenant.owner_email)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0066FF] hover:underline"
                      >
                        <IconCopy className="w-3.5 h-3.5" />
                        {copiedField === "email" ? "Copied Email" : "Copy Login Email"}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <a
                      href={createdTenant.storefront_path}
                      className="px-6 py-3 rounded-lg bg-[#0066FF] text-white text-sm font-semibold hover:bg-[#0052CC] inline-flex items-center gap-2"
                    >
                      Open Live Website <IconArrowRight className="w-4 h-4" />
                    </a>
                    <a
                      href={`${MERCHANT_CONSOLE_URL}/login`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-6 py-3 rounded-lg bg-white border border-neutral-200 text-neutral-950 text-sm font-semibold hover:border-neutral-950 inline-flex items-center gap-2"
                    >
                      Open Merchant Console <IconExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCreateStore} className="space-y-4">
                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Brand / Store Name
                      </label>
                      <input
                        type="text"
                        required
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                        placeholder="e.g. Kochi Silver Studio"
                        className="w-full px-4 py-2.5 rounded-lg border border-neutral-200 bg-neutral-50 focus:bg-white text-sm focus:outline-none focus:border-[#0066FF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Store URL Handle
                      </label>
                      <input
                        type="text"
                        required
                        value={slugEdited ? customSlug : effectiveSlug}
                        onChange={(e) => {
                          setSlugEdited(true);
                          setCustomSlug(e.target.value);
                        }}
                        placeholder="kochi-silver-studio"
                        className="w-full px-4 py-2.5 rounded-lg border border-neutral-200 bg-neutral-50 focus:bg-white text-sm font-mono focus:outline-none focus:border-[#0066FF]"
                      />
                      <p className="mt-1 text-[11px] text-neutral-400 font-mono">
                        Live at /s/{effectiveSlug || "your-store"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Founder Name
                      </label>
                      <input
                        type="text"
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-4 py-2.5 rounded-lg border border-neutral-200 bg-neutral-50 focus:bg-white text-sm focus:outline-none focus:border-[#0066FF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Merchant Login Email
                      </label>
                      <input
                        type="email"
                        required
                        value={ownerEmail}
                        onChange={(e) => setOwnerEmail(e.target.value)}
                        placeholder="founder@yourbrand.com"
                        className="w-full px-4 py-2.5 rounded-lg border border-neutral-200 bg-neutral-50 focus:bg-white text-sm focus:outline-none focus:border-[#0066FF]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Admin Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          minLength={8}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Minimum 8 characters"
                          className="w-full px-4 py-2.5 pr-14 rounded-lg border border-neutral-200 bg-neutral-50 focus:bg-white text-sm focus:outline-none focus:border-[#0066FF]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-neutral-500 hover:text-neutral-950"
                        >
                          {showPassword ? "Hide" : "Show"}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        14-Day Trial Plan
                      </label>
                      <select
                        value={selectedPlan}
                        onChange={(e) => setSelectedPlan(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-lg border border-neutral-200 bg-neutral-50 focus:bg-white text-sm focus:outline-none focus:border-[#0066FF]"
                      >
                        {plans.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} — ₹{p.monthly_price_inr}/mo
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <label className="flex items-start gap-3 p-3.5 rounded-lg bg-neutral-50 border border-neutral-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={seedSamples}
                      onChange={(e) => setSeedSamples(e.target.checked)}
                      className="w-4 h-4 mt-0.5 rounded border-neutral-300 text-[#0066FF]"
                    />
                    <span className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
                      {generatedBlueprint
                        ? `Apply "${generatedBlueprint.presetName}" & pre-seed ${blueprintProducts.length} tailored products with manual country rates + 7 legal policy pages`
                        : "Pre-seed starter multi-currency products and 7 legal policy pages"}
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-semibold disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <IconLoader2 className="w-4 h-4 animate-spin" />
                        Provisioning Website...
                      </>
                    ) : (
                      <>
                        Publish My Website Live <IconArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Clean Minimal Contact & FAQ Section */}
      <section id="contact" className="py-16 sm:py-20 px-5 sm:px-8 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left 2-col FAQ Stack */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-400">
                Frequently Asked Questions
              </span>
              <h2 className="text-2xl sm:text-3xl font-swiss-display font-black text-neutral-950 mt-1">
                Common Questions
              </h2>
            </div>

            <div className="divide-y divide-neutral-200 border-y border-neutral-200">
              {COMMON_QUESTIONS.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={faq.q} className="py-4">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 text-left font-semibold text-sm text-neutral-950"
                    >
                      <span>{faq.q}</span>
                      <span className="text-neutral-400 font-mono text-lg leading-none shrink-0">
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>
                    {isOpen && (
                      <p className="mt-2 text-xs sm:text-sm text-neutral-600 leading-relaxed pr-4">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Clean Concierge Inquiry Box */}
          <div className="lg:col-span-6 rounded-2xl border border-neutral-200 bg-[#F7F8FA] p-7 space-y-5">
            <div>
              <h3 className="text-xl font-swiss-display font-black text-neutral-950">
                Book a Personal Onboarding Call
              </h3>
              <p className="text-xs text-neutral-500 mt-1">
                Questions about migration, agency white-labeling, or export shipping?
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                "Product Walkthrough",
                "Instagram Store Migration",
                "White-Label Agency",
                "Export Pricing Help",
              ].map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setContactTopic(topic)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold border transition-colors ${
                    contactTopic === topic
                      ? "bg-neutral-950 text-white border-neutral-950"
                      : "bg-white text-neutral-600 border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>

            {contactStatus && (
              <div
                className={`p-3 rounded-lg text-xs border ${
                  contactStatus.ok
                    ? "bg-[#D7FBE6] border-emerald-300 text-[#065F3A]"
                    : "bg-rose-50 border-rose-200 text-rose-700"
                }`}
              >
                {contactStatus.text}
              </div>
            )}

            <form onSubmit={handleContactSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-200 bg-white text-sm focus:outline-none focus:border-[#0066FF]"
                />
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Work email"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-200 bg-white text-sm focus:outline-none focus:border-[#0066FF]"
                />
              </div>
              <input
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="WhatsApp / Phone (Optional)"
                className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-200 bg-white text-sm focus:outline-none focus:border-[#0066FF]"
              />
              <textarea
                rows={3}
                required
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                placeholder="Tell us about your products or preferred time..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-200 bg-white text-sm focus:outline-none focus:border-[#0066FF]"
              />
              <button
                type="submit"
                disabled={contactSubmitting}
                className="px-6 py-2.5 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-white text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2 disabled:opacity-60"
              >
                {contactSubmitting ? (
                  <>
                    <IconLoader2 className="w-4 h-4 animate-spin" /> Sending...
                  </>
                ) : (
                  <>
                    Request Walkthrough <IconArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 9. SIGNATURE COOLORS GIANT WHISPER TYPOGRAPHY + LIGHT 4-COL FOOTER */}
      {/* ================================================================== */}
      <section className="pt-10 pb-14 px-5 sm:px-8 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto text-center">
          <div className="text-[48px] sm:text-[84px] xl:text-[116px] font-swiss-display font-black leading-[0.95] text-neutral-100 select-none tracking-tight">
            Make selling effortless!
          </div>
        </div>
      </section>

      <footer className="bg-[#F8F9FA] text-neutral-600 border-t border-neutral-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-2 sm:grid-cols-4 gap-8 text-xs sm:text-sm">
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-950">
              TOOLS
            </div>
            <div className="space-y-2">
              <div><a href="#prompt-studio" className="hover:text-neutral-950">Prompt Storefront Studio</a></div>
              <div><a href="#tools" className="hover:text-neutral-950">Manual Country Pricing</a></div>
              <div><a href="#storefronts" className="hover:text-neutral-950">Visual Storefronts</a></div>
              <div><a href="/google-feed.xml" target="_blank" rel="noreferrer" className="hover:text-neutral-950">Google Shopping XML</a></div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-950">
              DISCOVER
            </div>
            <div className="space-y-2">
              <div><Link href="/" className="hover:text-neutral-950">Flagship Live Demo</Link></div>
              <div><Link href="/products" className="hover:text-neutral-950">Browse Demo Catalog</Link></div>
              <div><a href="#ownership" className="hover:text-neutral-950">Commerce Sovereignty</a></div>
              <div><a href="#pricing" className="hover:text-neutral-950">Transparent Plans</a></div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-950">
              CONSOLE
            </div>
            <div className="space-y-2">
              <div><a href="#store-builder" className="hover:text-neutral-950">Create Store Free</a></div>
              <div>
                <a
                  href={`${MERCHANT_CONSOLE_URL}/login`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-neutral-950"
                >
                  Merchant Login
                </a>
              </div>
              <div>
                <a
                  href={`${MERCHANT_CONSOLE_URL}/global-selling`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-neutral-950"
                >
                  Global Selling Console
                </a>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-950">
              COMPANY
            </div>
            <div className="space-y-2">
              <div><a href="#contact" className="hover:text-neutral-950">Book Walkthrough</a></div>
              <div><span className="text-neutral-500">care@theecombuddy.in</span></div>
              <div><span className="text-neutral-500">+91 98765 12345</span></div>
              <div><Link href="/privacy-policy" className="hover:text-neutral-950">Privacy &amp; Terms</Link></div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <span>
            &copy; 2026 <strong className="text-neutral-800">The Ecom Buddy</strong>. Built for independent merchants.
          </span>
          <span className="font-mono text-neutral-600">
            INR &bull; USD &bull; AED &bull; GBP &bull; EUR
          </span>
        </div>
      </footer>
    </div>
  );
}
