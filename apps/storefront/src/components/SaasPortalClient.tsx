"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";

/* -------------------------------------------------------------------------- */
/* Clean Stroke UI Icons (Zero AI/cartoon emojis or neon clutter)             */
/* -------------------------------------------------------------------------- */
const IconCheck = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);
const IconArrowRight = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);
const IconArrowUpRight = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 17 17 7" />
    <path d="M7 7h10v10" />
  </svg>
);
const IconExternalLink = ({ className = "w-3.5 h-3.5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 3h6v6" />
    <path d="M10 14 21 3" />
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </svg>
);
const IconCopy = ({ className = "w-3.5 h-3.5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
);
const IconLoader2 = ({ className = "w-4 h-4 animate-spin" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);
const IconStoreBag = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
    <path d="M3 6h18" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </svg>
);
const IconInstagram = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

function compressImageToDataUrl(file: File, maxDim = 900, quality = 0.76): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable"));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error(`Could not decode ${file.name}`));
      img.src = String(ev.target?.result || "");
    };
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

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
  isPlaceholderImage?: boolean;
  permalink?: string;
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
    hint: "Jet black obsidian canvas with brushed brass accents",
  },
  {
    id: "champagne_ivory",
    label: "Champagne Ivory",
    swatchA: "#FAF7F2",
    swatchB: "#9A6B42",
    hint: "Parisian warm linen & cognac editorial typography",
  },
  {
    id: "emerald_velvet",
    label: "Emerald Velvet",
    swatchA: "#0B2E22",
    swatchB: "#C5A059",
    hint: "Deep forest green paired with antique gold",
  },
  {
    id: "terracotta_loom",
    label: "Terracotta Loom",
    swatchA: "#FCF9F5",
    swatchB: "#9E472A",
    hint: "Warm sandstone craft silk and handloom palette",
  },
  {
    id: "midnight_chrome",
    label: "Midnight Studio",
    swatchA: "#FFFFFF",
    swatchB: "#0F172A",
    hint: "Stark editorial minimalism with razor-sharp contrast",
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

/* Default showcase storefront rendered inside Hero laptop & interactive preview */
const DEFAULT_HERO_BLUEPRINT: StoreBlueprint = {
  luxuryMood: "champagne_ivory",
  luxuryMoodLabel: "Champagne Ivory",
  storeName: "Kochi Linen Atelier",
  slug: "kochi-linen-atelier",
  niche: "Contemporary Menswear & Tailored Essentials",
  presetId: "velora",
  presetName: "Velora • Champagne Ivory",
  heroStyle: "editorial_fullbleed",
  exportBufferPct: 20,
  targetsForeign: true,
  instagramHandle: "@kochilinenshop",
  instagramUrl: "https://instagram.com/kochilinenshop",
  tagline: "Modern menswear essentials crafted for everyday wear.",
  announcementText: "COMPLIMENTARY WORLDWIDE SHIPPING OVER ₹1,999 • MANUAL 5-CURRENCY CHECKOUT",
  heroSlide: {
    heading: "Men's Fashion",
    subheading: "MODERN ESSENTIALS",
    description: "Modern essentials crafted in small studio batches for everyday wear across India, UAE, UK, and US.",
    ctaLabel: "Shop Collection",
    ctaDestination: "/products",
    desktopImageUrl: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1200&q=85",
    mobileImageUrl: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=85",
    badge: "Tailored Edit • @kochilinenshop",
    textColor: "#FFFFFF",
  },
  splitPromo: {
    sectionTitle: "Curated Studio Capsules",
    sectionSubtitle: "Thoughtfully designed edits built around seasonal releases.",
    leftBadge: "ATELIER EDIT",
    leftTitle: "Linen Overshirts & Tops",
    leftSubtitle: "Breathable coastal tailored weaves",
    leftCta: "Shop Shirts",
    leftImage: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85",
    rightBadge: "RESERVE DROP",
    rightTitle: "Structured Outerwear",
    rightSubtitle: "Export-grade canvas jackets built to endure",
    rightCta: "Explore All",
    rightImage: "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=1000&q=85",
  },
  promoBanner: {
    badge: "SEASONAL LAUNCH OFFER",
    headline: "15% Welcome Privilege Across Tailored Menswear",
    description: "Enjoy a private 15% welcome offer with code WELCOME15 and direct express dispatch.",
    ctaLabel: "Shop Privilege",
    couponCode: "WELCOME15",
    imageUrl: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1000&q=85",
  },
  editorialStory: {
    badge: "OUR STUDIO ETHOS",
    headline: "Natural Fibres, Architectural Tailoring.",
    paragraph:
      "Every garment is cut in small batches from certified Indian coastal linen and shipped directly from our studio without marketplace middlemen.",
    image: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1000&q=85",
    detailImage: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=85",
    detailCaption: "Kochi Linen Atelier • Provenance",
  },
  testimonials: [
    {
      name: "Arjun Menon",
      location: "Kochi, IN",
      rating: 5,
      product: "Tailored Oxford Shirt",
      quote: "Drape and stitching feel miles ahead of typical retail labels. Delivered inside 48 hours.",
    },
    {
      name: "Karan Khanna",
      location: "Delhi, IN",
      rating: 5,
      product: "Heritage Overshirt",
      quote: "Clean Razorpay UPI checkout and instant courier tracking link on WhatsApp.",
    },
    {
      name: "Tariq Mansoor",
      location: "Dubai, AE",
      rating: 5,
      product: "UAE International",
      quote: "Saw exact AED pricing clearly without hidden conversion surprises.",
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
    brandPrimary: "#6D28D9",
    brandAccent: "#0F172A",
    surfaceBase: "#FAF9F5",
    surfaceSubtle: "#F4EFE6",
    surfaceInverted: "#181512",
    textPrimary: "#0F172A",
    textSecondary: "#475569",
    borderSubtle: "#E6DFD3",
    headerBg: "#FAF9F5",
    headerText: "#0F172A",
    footerBg: "#12131A",
  },
  typography: {
    displayFont: "Playfair Display",
    bodyFont: "Plus Jakarta Sans",
  },
  styling: { heroStyle: "editorial_fullbleed" },
  customProducts: [
    {
      title: "Organic Supima Tee",
      subtitle: "T-Shirts",
      description: "Heavyweight combed jersey tailored for a structured drape.",
      thumbnail: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
      optionTitle: "Size",
      optionValues: ["S", "M", "L", "XL"],
      prices: { inr: 1499, usd: 24, aed: 88, gbp: 19, eur: 22 },
    },
    {
      title: "Coastal Linen Shirt",
      subtitle: "Shirts",
      description: "Breathable woven European-finish linen shirt with mother-of-pearl buttons.",
      thumbnail: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=85",
      optionTitle: "Size",
      optionValues: ["S", "M", "L", "XL"],
      prices: { inr: 2499, usd: 39, aed: 145, gbp: 31, eur: 36 },
    },
    {
      title: "Heritage Field Jacket",
      subtitle: "Jackets",
      description: "Structured brushed twill overshirt jacket with internal pockets.",
      thumbnail: "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=900&q=85",
      optionTitle: "Size",
      optionValues: ["M", "L", "XL"],
      prices: { inr: 4499, usd: 79, aed: 289, gbp: 62, eur: 72 },
    },
    {
      title: "Hand-Stitched Derbies",
      subtitle: "Footwear",
      description: "Full-grain leather casual derby sneakers cushioned for city travel.",
      thumbnail: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=85",
      optionTitle: "Size",
      optionValues: ["UK 8", "UK 9", "UK 10"],
      prices: { inr: 5299, usd: 89, aed: 325, gbp: 71, eur: 82 },
    },
  ],
};

const PROMPT_STARTERS = [
  {
    label: "Silver Jewellery",
    ig: "@kochisilveratelier",
    buffer: 25,
    prompt:
      "I sell handmade 925 sterling silver jhumkas and pearl necklaces on Instagram from Kochi, shipping to India and Dubai.",
  },
  {
    label: "Men's Linen Fashion",
    ig: "@loomstudiokerala",
    buffer: 20,
    prompt:
      "Create a premium fashion store for men with modern linen shirts, structured jackets, and manual USD/AED export pricing.",
  },
  {
    label: "Ayurvedic Skincare",
    ig: "@malabarbotanicals",
    buffer: 30,
    prompt:
      "I sell pure kumkumadi saffron facial oil and herbal skincare serums shipped globally across India, USA, and Europe.",
  },
  {
    label: "Artisan Bakery & Gifts",
    ig: "@hearthandcrumble",
    buffer: 20,
    prompt:
      "I run a small-batch Belgian chocolate brownie and celebration gift hamper store delivering across India and UAE.",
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
      "Instant /s/<slug> storefront & Visual Theme CMS",
      "Up to 25 products & unlimited SKU variants",
      "Manual per-country pricing (INR, USD, AED, GBP, EUR)",
      "Razorpay UPI, Cards & COD checkout",
      "0% platform transaction fee",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    tagline: "Full custom domain brand control, Instagram importer, automated couriers, and WhatsApp alerts.",
    monthly_price_inr: 2499,
    monthly_price_usd: 49,
    product_limit: 250,
    custom_domain_allowed: true,
    features: [
      "Custom domain (shop.yourbrand.com) + free SSL",
      "Up to 250 products + Instagram catalog importer",
      "Shiprocket & Delhivery AWB labels + live tracking",
      "Resend transactional emails & WhatsApp cart recovery",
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

/* 5 Storefront Template Gallery Cards matching reference Section 7 */
const TEMPLATE_CARDS = [
  {
    id: "atelier_fashion",
    presetName: "Atelier Fashion",
    label: "Fashion",
    headline: "Urban Wear Collection",
    image: "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=900&q=85",
    samplePrompt: "Modern menswear linen shirts, jackets, and urban tailoring shipped worldwide.",
  },
  {
    id: "volt_tech",
    presetName: "Studio Electronics",
    label: "Electronics",
    headline: "Premium Audio",
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=85",
    samplePrompt: "Minimal reference headphones and studio acoustic gear for direct online sales.",
  },
  {
    id: "pure_botanica",
    presetName: "Clean Skincare",
    label: "Beauty",
    headline: "Beauty Essentials",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=85",
    samplePrompt: "Botanical glow serums, kumkumadi facial oils, and skincare rituals for global orders.",
  },
  {
    id: "harvest_market",
    presetName: "Modern Living",
    label: "Furniture",
    headline: "Modern Furniture",
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=85",
    samplePrompt: "Minimalist handcrafted furniture and home interior decor crafted in India.",
  },
  {
    id: "velora",
    presetName: "Artisanal Retail",
    label: "Retail",
    headline: "Everyday Essentials",
    image: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85",
    samplePrompt: "Hand-thrown stoneware ceramics, curated table goods, and gift editions.",
  },
];

/* 6 Pastel Feature Cards matching reference Section 6 */
const CORE_FEATURES = [
  {
    title: "Product Management & AI Studio",
    body: "Add, organize, or draft tailored catalogs, variants, and luxury descriptions without touching code.",
    tintBg: "bg-[#EFF6FF] border-blue-200/70",
    iconColor: "text-blue-700 bg-blue-100/80",
    kind: "products",
  },
  {
    title: "Manual Country Export Rates",
    body: "Set exact custom selling prices per market across India (INR), USA (USD), UAE (AED), UK (GBP), and Europe (EUR).",
    tintBg: "bg-[#FFF7ED] border-orange-200/70",
    iconColor: "text-orange-700 bg-orange-100/80",
    kind: "pricing",
  },
  {
    title: "Orders & Auto Courier AWB",
    body: "Manage orders, fulfillment manifests, and Shiprocket or Delhivery live courier tracking smoothly.",
    tintBg: "bg-[#F0FDF4] border-emerald-200/70",
    iconColor: "text-emerald-700 bg-emerald-100/80",
    kind: "orders",
  },
  {
    title: "Customers & WhatsApp Recovery",
    body: "Own full first-party buyer histories and recover abandoned carts with automated WhatsApp dispatches.",
    tintBg: "bg-[#FDF2F8] border-pink-200/70",
    iconColor: "text-pink-700 bg-pink-100/80",
    kind: "customers",
  },
  {
    title: "Discounts, Offers & XML Feed",
    body: "Run festival promo codes, launch banners, and publish live multi-currency Google Shopping XML feeds.",
    tintBg: "bg-[#F5F3FF] border-violet-200/70",
    iconColor: "text-violet-700 bg-violet-100/80",
    kind: "discounts",
  },
  {
    title: "Payments & Direct Settlement",
    body: "Accept Razorpay UPI, international Stripe cards, Cashfree, and safe COD with 0% commission.",
    tintBg: "bg-[#ECFEFF] border-cyan-200/70",
    iconColor: "text-cyan-700 bg-cyan-100/80",
    kind: "payments",
  },
] as const;

const COMPARISON_ROWS = [
  {
    feature: "Transaction Commission",
    other: "2%–5% per order + add-on fees",
    ours: "0% Platform Fee (Direct Payout)",
  },
  {
    feature: "Store & Customer Ownership",
    other: "Pooled / gatekeeper checkout telemetry",
    ours: "Yes — 100% Isolated Store Data",
  },
  {
    feature: "Manual Multi-Country Pricing",
    other: "Locked behind high-tier plans",
    ours: "Exact INR, USD, AED, GBP, EUR Per SKU",
  },
  {
    feature: "Instagram All-Products Import",
    other: "Requires paid monthly app plugins",
    ours: "Built-In Scraper, JSON & Graph Sync",
  },
  {
    feature: "Courier AWB & Cart Recovery",
    other: "Limited / separate subscriptions",
    ours: "Full Built-In Console & Automation",
  },
];

const COMMON_QUESTIONS = [
  {
    q: "Do I need any coding or design skills to build my store?",
    a: "No. Describe your business in plain words or connect an Instagram page, and the platform crafts your layout, typography, catalog, and multi-currency rates automatically.",
  },
  {
    q: "Can I manually control product prices for USA, Dubai, UK, and Europe?",
    a: "Yes. Set exact custom numbers with 2-decimal precision per product variant across India (INR), USA (USD), UAE (AED), UK (GBP), and Eurozone (EUR).",
  },
  {
    q: "How does Instagram product import work for beginners?",
    a: "Enter your Instagram handle to scan public profile details cleanly, paste multi-post captions/prices, upload posts_1.json, or link an IG Business Graph token to import up to 50 items at once.",
  },
  {
    q: "Which payments and Indian/international couriers are included?",
    a: "Razorpay (UPI, Cards, NetBanking), Stripe global cards & wallets, Cashfree, and region-guarded Cash on Delivery work natively alongside Shiprocket and Delhivery AWB tracking.",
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

function renderFeatureIcon(kind: string) {
  switch (kind) {
    case "products":
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      );
    case "pricing":
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <path d="m3.3 7 8.7 5 8.7-5" />
          <path d="M12 22V12" />
        </svg>
      );
    case "orders":
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="8" cy="21" r="1" />
          <circle cx="19" cy="21" r="1" />
          <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
        </svg>
      );
    case "customers":
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "discounts":
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
          <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
        </svg>
      );
    default:
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <rect width="20" height="14" x="2" y="5" rx="2" />
          <line x1="2" x2="22" y1="10" y2="10" />
        </svg>
      );
  }
}

export function SaasPortalClient({
  initialPlans,
  initialSection = "top",
}: {
  initialPlans?: SaasPlanItem[];
  initialSection?: "top" | "pricing" | "builder";
}) {
  const plans = initialPlans && initialPlans.length > 0 ? initialPlans : FALLBACK_PLANS;

  // Interactive Workspace & Preview State
  const [activeTemplateId, setActiveTemplateId] = useState<string>("atelier_fashion");
  const [workspaceTab, setWorkspaceTab] = useState<"preview" | "analytics" | "pricing">("preview");
  const [vibeLeftTab, setVibeLeftTab] = useState<"prompt" | "instagram" | "design">("prompt");
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [previewCountry, setPreviewCountry] = useState<"inr" | "usd" | "aed" | "gbp" | "eur">("inr");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [heroPromptInput, setHeroPromptInput] = useState("");
  const [pipelineStage, setPipelineStage] = useState<1 | 2 | 3 | 4>(1);

  // Instagram Importer State
  const [igImportHandle, setIgImportHandle] = useState("");
  const [igImportToken, setIgImportToken] = useState("");
  const [igBatchCaptions, setIgBatchCaptions] = useState("");
  const [igImporting, setIgImporting] = useState(false);
  const [igImportReport, setIgImportReport] = useState<{
    profile?: any;
    importSource?: string;
    realProductsImported?: boolean;
    warning?: string | null;
    timelineNote?: string;
    count?: number;
  } | null>(null);

  // Manual Quick-Add Product inside Studio
  const [newProdTitle, setNewProdTitle] = useState("");
  const [newProdPriceInr, setNewProdPriceInr] = useState("1999");
  const [newProdVariant, setNewProdVariant] = useState("Signature");

  // Prompt Studio State
  const [promptInput, setPromptInput] = useState("");
  const [igHandleInput, setIgHandleInput] = useState("");
  const [exportBufferPct, setExportBufferPct] = useState<number>(20);
  const [refineInput, setRefineInput] = useState("");
  const [promptLoading, setPromptLoading] = useState(false);
  const [promptError, setPromptError] = useState<string | null>(null);
  const [generatedBlueprint, setGeneratedBlueprint] = useState<StoreBlueprint | null>(null);
  const [blueprintProducts, setBlueprintProducts] = useState<BlueprintProduct[]>([]);

  // Store Provision Form State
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

  // Book Demo & Contact Inquiry Form State
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactTopic, setContactTopic] = useState("Live Platform Demo");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactStatus, setContactStatus] = useState<{ ok: boolean; text: string } | null>(null);

  // Advance pipeline step visually as user types in hero bar
  useEffect(() => {
    if (generatedBlueprint) {
      setPipelineStage(4);
    } else if (heroPromptInput.trim().length > 24) {
      setPipelineStage(2);
    } else {
      setPipelineStage(1);
    }
  }, [heroPromptInput, generatedBlueprint]);

  const effectiveSlug = useMemo(() => {
    const raw = slugEdited ? customSlug : slugifyName(storeName);
    return slugifyName(raw);
  }, [slugEdited, customSlug, storeName]);

  const activePreviewBlueprint: StoreBlueprint = useMemo(() => {
    if (generatedBlueprint) {
      return { ...generatedBlueprint, customProducts: blueprintProducts };
    }
    return DEFAULT_HERO_BLUEPRINT;
  }, [generatedBlueprint, blueprintProducts]);

  const activePreviewProducts = generatedBlueprint ? blueprintProducts : DEFAULT_HERO_BLUEPRINT.customProducts;

  const formatPreviewPrice = (p: BlueprintProduct) => {
    const val = p.prices?.[previewCountry] ?? p.prices.inr;
    if (previewCountry === "inr") return `₹${Number(val).toLocaleString("en-IN")}`;
    if (previewCountry === "usd") return `$${Number(val).toFixed(2)}`;
    if (previewCountry === "aed") return `AED ${Math.round(Number(val))}`;
    if (previewCountry === "gbp") return `£${Number(val).toFixed(2)}`;
    return `€${Number(val).toFixed(2)}`;
  };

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
        realProductsImported: Boolean(impJson.realProductsImported),
        warning: impJson.warning || null,
        timelineNote: impJson.timelineNote,
        count: impJson.count,
      });

      if (impJson.profile?.handle) {
        setIgHandleInput(impJson.profile.handle);
        setIgImportHandle(impJson.profile.handle);
      }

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
        setPipelineStage(4);
      }
    } catch (err: any) {
      setPromptError(err?.message || "Connection error during Instagram import.");
    } finally {
      setIgImporting(false);
    }
  };

  const handleInstagramJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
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

  const handleInstagramPhotosUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 8);
    e.target.value = "";
    if (files.length === 0) return;

    setPromptError(null);
    setIgImporting(true);
    try {
      const images = await Promise.all(
        files.map(async (f) => ({
          name: f.name,
          dataUrl: await compressImageToDataUrl(f, 900, 0.76),
        }))
      );
      const impRes = await fetch("/api/saas/instagram-import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "extract_screenshots",
          instagramHandle: igImportHandle.trim() || igHandleInput.trim(),
          images,
          internationalBufferPct: exportBufferPct,
        }),
      });
      const impJson = await impRes.json().catch(() => ({}));
      if (!impRes.ok || !Array.isArray(impJson.products) || impJson.products.length === 0) {
        setPromptError(impJson.error || "Could not extract products from uploaded photos.");
        return;
      }

      setIgImportReport({
        profile: impJson.profile,
        importSource: impJson.importSource,
        realProductsImported: true,
        warning: null,
        timelineNote: impJson.timelineNote,
        count: impJson.count,
      });

      const archRes = await fetch("/api/saas/prompt-architect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt:
            promptInput.trim() ||
            `${impJson.products.map((p: any) => p.title).slice(0, 4).join(" ")} boutique`,
          instagramHandle: igImportHandle.trim() || igHandleInput.trim(),
          storeNameOverride: storeName.trim() || undefined,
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
        if (!storeName.trim()) setStoreName(bp.storeName || "");
        if (!slugEdited) setCustomSlug(bp.slug || "");
        setSeedSamples(true);
        setCreatedTenant(null);
        setWorkspaceTab("pricing");
        setPipelineStage(4);
      }
    } catch (err: any) {
      setPromptError(err?.message || "Failed to analyze uploaded Instagram screenshots.");
    } finally {
      setIgImporting(false);
    }
  };

  const handleReplaceBlueprintProductPhoto = async (
    productIdx: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 900, 0.78);
      setBlueprintProducts((prev) =>
        prev.map((item, idx) =>
          idx === productIdx ? { ...item, thumbnail: dataUrl, isPlaceholderImage: false } : item
        )
      );
    } catch (err: any) {
      setPromptError(err?.message || "Could not load selected product photo.");
    }
  };

  const updateBlueprintProductTitle = (productIdx: number, title: string) => {
    setBlueprintProducts((prev) =>
      prev.map((item, idx) => (idx === productIdx ? { ...item, title } : item))
    );
  };

  const removeBlueprintProduct = (productIdx: number) => {
    setBlueprintProducts((prev) => prev.filter((_, idx) => idx !== productIdx));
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
    const base = generatedBlueprint || DEFAULT_HERO_BLUEPRINT;
    const nextToggles = {
      ...(base.sectionToggles || {}),
      [secKey]: !(base.sectionToggles?.[secKey] ?? true),
    };
    if (!generatedBlueprint) {
      setBlueprintProducts([...DEFAULT_HERO_BLUEPRINT.customProducts]);
    }
    setGeneratedBlueprint({
      ...base,
      customProducts: blueprintProducts.length > 0 ? blueprintProducts : DEFAULT_HERO_BLUEPRINT.customProducts,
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
      subtitle: "Added in Studio",
      description: `${title} — curated for direct storefront checkout.`,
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
    const nextList = [added, ...(blueprintProducts.length > 0 ? blueprintProducts : DEFAULT_HERO_BLUEPRINT.customProducts)];
    if (!generatedBlueprint) {
      setGeneratedBlueprint({ ...DEFAULT_HERO_BLUEPRINT, customProducts: nextList });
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
    const inlineHandleMatch = activePrompt.match(/@([a-z0-9._]{2,30})/i);
    const activeIg = (opts?.ig !== undefined ? opts.ig : inlineHandleMatch ? `@${inlineHandleMatch[1]}` : igHandleInput).trim();
    const activeBuffer = opts?.buffer ?? exportBufferPct;

    if (opts?.prompt !== undefined) {
      setPromptInput(opts.prompt);
      setHeroPromptInput(opts.prompt);
    }
    if (opts?.ig !== undefined || inlineHandleMatch) {
      setIgHandleInput(activeIg);
      if (!activeIg) {
        setIgImportReport(null);
      }
    }
    if (opts?.buffer !== undefined) setExportBufferPct(opts.buffer);

    setPromptError(null);
    if (activePrompt.length < 4) {
      setPromptError("Describe what you sell in plain words (for example: handmade jewellery in Kochi).");
      return;
    }

    setPromptLoading(true);
    setPipelineStage(2);

    try {
      // If prompt explicitly carries an @instagram handle, scan public IG profile too before building
      let igImportedProducts: BlueprintProduct[] | undefined = undefined;
      if (inlineHandleMatch && !opts?.presetId) {
        setPipelineStage(3);
        try {
          const igRes = await fetch("/api/saas/instagram-import", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              instagramHandle: activeIg,
              internationalBufferPct: activeBuffer,
            }),
          });
          if (igRes.ok) {
            const igData = await igRes.json().catch(() => ({}));
            if (Array.isArray(igData.products) && igData.products.length > 0) {
              igImportedProducts = igData.products;
              setIgImportReport({
                profile: igData.profile,
                importSource: igData.importSource,
                realProductsImported: Boolean(igData.realProductsImported),
                warning: igData.warning || null,
                timelineNote: igData.timelineNote,
                count: igData.count,
              });
              setIgImportHandle(activeIg);
            }
          }
        } catch {
          // Optional IG augmentation; proceed smoothly with Prompt Architect
        }
      }

      setPipelineStage(3);
      const res = await fetch("/api/saas/prompt-architect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: activePrompt,
          instagramHandle: activeIg,
          internationalBufferPct: activeBuffer,
          presetId: opts?.presetId,
          importedProducts: igImportedProducts,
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
      setPipelineStage(4);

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
      setCreatedTenant({
        ...json.tenant,
        sso_token: json.sso_token || null,
        admin_path: json.admin_path || `/s/${json.tenant?.slug}/admin`,
      });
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
      setContactStatus({ ok: false, text: "Please enter a valid business email address." });
      return;
    }
    if (!contactMessage.trim() || contactMessage.trim().length < 10) {
      setContactStatus({
        ok: false,
        text: "Tell us briefly about your products or goals (at least 10 characters).",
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
          subject: `[Demo Request] ${contactTopic}`,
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
        text: "Demo request saved. Our team will reach out within 2 business hours.",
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

  const isHeroLightHero = activePreviewBlueprint.heroStyle === "botanical_arch" || activePreviewBlueprint.heroStyle === "bento_fanned";
  const heroDeviceProducts = activePreviewProducts.slice(0, 4);

  return (
    <div
      className="min-h-screen bg-[#FAF9FE] text-slate-950 font-['Plus_Jakarta_Sans','Inter',sans-serif] selection:bg-[#6D28D9] selection:text-white antialiased overflow-x-hidden"
      data-initial-section={initialSection}
    >
      {/* ================================================================== */}
      {/* 1. CLEAN FROSTED NAVIGATION HEADER                                 */}
      {/* ================================================================== */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/saas" className="flex items-center gap-2.5 shrink-0 group">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6D28D9] to-[#4F46E5] text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <IconStoreBag className="w-4 h-4" />
            </span>
            <span className="font-swiss-display font-extrabold text-lg tracking-tight text-slate-950">
              TheEcomBuddy<span className="text-[#6D28D9]">.</span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-7 text-[13px] font-medium text-slate-700">
            <a href="#prompt-studio" className="hover:text-slate-950 transition-colors">
              Platform
            </a>
            <a href="#features" className="hover:text-slate-950 transition-colors">
              Features
            </a>
            <a href="#templates" className="hover:text-slate-950 transition-colors">
              Templates
            </a>
            <a href="#how-it-works" className="hover:text-slate-950 transition-colors">
              How It Works
            </a>
            <a href="#pricing" className="hover:text-slate-950 transition-colors">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden sm:inline-block text-[13px] font-medium text-slate-700 hover:text-slate-950 transition-colors"
            >
              Live Store
            </Link>
            <a
              href={`${MERCHANT_CONSOLE_URL}/login`}
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-block text-[13px] font-medium text-slate-700 hover:text-slate-950 transition-colors"
            >
              Sign In
            </a>
            <button
              type="button"
              onClick={() => scrollToSection("contact")}
              className="px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-all active:scale-95 shadow-sm"
            >
              Book a Demo <IconArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* ================================================================== */}
      {/* 2. HERO — EDITORIAL PROMPT BUILDER + LIVE LAPTOP & MOBILE MOCKUP   */}
      {/* ================================================================== */}
      <section className="relative pt-10 pb-14 sm:pt-14 sm:pb-16 px-5 sm:px-8 overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#F9F7FE] to-[#FFFFFF]">
        {/* Restrained Soft Ambient Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[-8%] w-[540px] h-[540px] rounded-full bg-[radial-gradient(circle,rgba(167,139,250,0.22)_0%,rgba(251,146,60,0.12)_52%,rgba(255,255,255,0)_74%)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-28 left-[-10%] w-[400px] h-[400px] rounded-full bg-[radial-gradient(circle,rgba(196,181,253,0.18)_0%,rgba(255,255,255,0)_72%)] blur-2xl"
        />

        <div className="relative max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* LEFT: Editorial Typography + Prompt Input Card + 4-Step Track */}
          <div className="lg:col-span-6 space-y-6">
            <h1 className="text-[40px] sm:text-[52px] xl:text-[58px] font-swiss-display font-extrabold leading-[1.04] tracking-tight text-[#0F172A]">
              <span className="block animate-text-rise">Describe your business.</span>
              <span
                className="block mt-1 bg-gradient-to-r from-[#6D28D9] via-[#9333EA] to-[#EA580C] bg-clip-text text-transparent animate-text-rise"
                style={{ animationDelay: "80ms" }}
              >
                Build your store.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              TheEcomBuddy helps you create a complete multi-currency website from a simple prompt—import Instagram products directly and set custom selling prices across India, USA, UAE, UK, and Europe.
            </p>

            {/* Real Interactive Hero Prompt Box */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const heroText = (heroPromptInput || promptInput).trim();
                const heroHandleMatch = heroText.match(/@([a-z0-9._]{2,30})/i);
                handleDraftBlueprint({
                  prompt: heroText,
                  ig: heroHandleMatch ? `@${heroHandleMatch[1]}` : "",
                });
              }}
              className="rounded-2xl border border-slate-200 bg-white p-2.5 shadow-[0_12px_36px_rgba(15,23,42,0.06)] focus-within:border-[#6D28D9] transition-colors max-w-xl"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                <input
                  type="text"
                  value={heroPromptInput}
                  onChange={(e) => {
                    setHeroPromptInput(e.target.value);
                    setPromptInput(e.target.value);
                  }}
                  placeholder="Describe what you sell (e.g. silk sarees or @handle)"
                  className="flex-1 bg-transparent px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={promptLoading}
                  className="px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold transition-all inline-flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-60 active:scale-95"
                >
                  {promptLoading ? (
                    <>
                      <IconLoader2 className="w-3.5 h-3.5 animate-spin" /> Building...
                    </>
                  ) : (
                    <>
                      <span>Build Store Preview</span>
                      <IconArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Quick Niche Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-slate-600 mr-1">Try instant:</span>
              {PROMPT_STARTERS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  disabled={promptLoading}
                  onClick={() =>
                    handleDraftBlueprint({ prompt: s.prompt, ig: s.ig, buffer: s.buffer })
                  }
                  className="px-3 py-1 rounded-full bg-white border border-slate-200 hover:border-[#6D28D9] hover:text-[#6D28D9] text-[11px] font-medium text-slate-700 transition-colors shadow-2xs"
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* 4-Step Connected Pipeline Progress Card */}
            <div className="rounded-xl border border-slate-200/90 bg-white/95 px-3 sm:px-4 py-3 shadow-2xs max-w-xl">
              <div className="flex items-center justify-between gap-1 sm:gap-2 text-[11px] sm:text-xs">
                {[
                  { step: 1, label: "Layout" },
                  { step: 2, label: "Pages" },
                  { step: 3, label: "Products" },
                  { step: 4, label: "Store setup" },
                ].map((item, idx) => {
                  const done = pipelineStage > item.step || (pipelineStage === 4 && item.step === 4);
                  const current = pipelineStage === item.step && pipelineStage < 4;
                  return (
                    <React.Fragment key={item.label}>
                      <button
                        type="button"
                        onClick={() => scrollToSection(item.step === 4 ? "store-builder" : "prompt-studio")}
                        className="flex items-center gap-1.5 font-medium text-slate-800 hover:text-[#6D28D9] transition-colors shrink-0"
                      >
                        <span
                          className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] border transition-colors ${
                            done
                              ? "bg-[#6D28D9] border-[#6D28D9] text-white"
                              : current
                              ? "border-[#6D28D9] bg-violet-50 text-[#6D28D9]"
                              : "border-slate-300 bg-white text-slate-500"
                          }`}
                        >
                          {done ? <IconCheck className="w-2.5 h-2.5" /> : null}
                        </span>
                        <span className={done || current ? "text-slate-900 font-semibold" : "text-slate-600"}>
                          {item.label}
                        </span>
                      </button>
                      {idx < 3 && <span className="flex-1 min-w-[6px] h-px bg-slate-200 mx-0.5 sm:mx-1" />}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {generatedBlueprint && (
              <div className="animate-panel-reveal flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-900 max-w-xl">
                <span>
                  Preview generated for <strong>{generatedBlueprint.storeName}</strong> ({generatedBlueprint.presetName})
                </span>
                <button
                  type="button"
                  onClick={() => scrollToSection("prompt-studio")}
                  className="font-bold text-emerald-900 underline underline-offset-4 hover:opacity-80"
                >
                  Edit country rates &amp; publish &rarr;
                </button>
              </div>
            )}
          </div>

          {/* RIGHT: Realistic Hardware Laptop Browser + Overlapping Mobile Storefront Mockup */}
          <div className="lg:col-span-6 relative pb-8 sm:pb-6 lg:pl-2">
            {/* Laptop Screen Container */}
            <div className="rounded-t-2xl border-[3px] border-slate-900 bg-slate-900 shadow-2xl overflow-hidden mr-4 sm:mr-10">
              {/* Top Storefront Browser Chrome */}
              <div className="bg-white px-3.5 py-2 border-b border-slate-200 flex items-center justify-between text-[10px]">
                <div className="flex items-center gap-1.5 font-bold text-slate-900 truncate max-w-[160px]">
                  <span className="w-3.5 h-3.5 rounded bg-[#6D28D9] text-white flex items-center justify-center text-[8px]">
                    {activePreviewBlueprint.storeName.charAt(0)}
                  </span>
                  <span className="truncate">{activePreviewBlueprint.storeName}</span>
                </div>
                <div className="hidden sm:flex items-center gap-3 text-slate-600 font-medium">
                  <span>Home</span>
                  <span>Shop</span>
                  <span>Collections</span>
                  <span>About</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-700 font-mono text-[9px]">
                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-semibold">
                    {previewCountry.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Hero Storefront Canvas inside Laptop */}
              <div className="bg-white">
                <div className="relative h-[200px] sm:h-[228px] overflow-hidden bg-slate-900">
                  <img
                    src={activePreviewBlueprint.heroSlide.desktopImageUrl}
                    alt={activePreviewBlueprint.heroSlide.heading}
                    className="absolute inset-0 w-full h-full object-cover object-center transition-all duration-500"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: isHeroLightHero
                        ? "linear-gradient(90deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.68) 52%, rgba(255,255,255,0.18) 100%)"
                        : "linear-gradient(90deg, rgba(15,23,42,0.88) 0%, rgba(15,23,42,0.56) 56%, rgba(15,23,42,0.18) 100%)",
                    }}
                  />
                  <div className="relative z-10 h-full flex flex-col justify-center p-5 sm:p-6 max-w-[66%]">
                    <div
                      className={`text-[9px] font-bold uppercase tracking-[0.18em] mb-1 ${
                        isHeroLightHero ? "text-slate-700" : "text-slate-200"
                      }`}
                    >
                      {activePreviewBlueprint.heroSlide.subheading}
                    </div>
                    <h2
                      className={`text-xl sm:text-2xl font-bold leading-tight ${
                        isHeroLightHero ? "text-slate-950" : "text-white"
                      }`}
                      style={{
                        fontFamily: `'${activePreviewBlueprint.typography?.displayFont || "Playfair Display"}', Georgia, serif`,
                      }}
                    >
                      {activePreviewBlueprint.heroSlide.heading}
                    </h2>
                    <p
                      className={`text-[11px] mt-1.5 line-clamp-2 leading-relaxed ${
                        isHeroLightHero ? "text-slate-700" : "text-slate-200"
                      }`}
                    >
                      {activePreviewBlueprint.heroSlide.description}
                    </p>
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => scrollToSection("prompt-studio")}
                        className="px-3.5 py-1.5 rounded-full bg-white text-slate-950 hover:bg-slate-100 text-[10px] font-bold shadow-sm inline-flex items-center gap-1"
                      >
                        {activePreviewBlueprint.heroSlide.ctaLabel} &rarr;
                      </button>
                    </div>
                  </div>
                </div>

                {/* 4-Column Product Shelf inside Laptop */}
                <div className="grid grid-cols-4 gap-2.5 p-3 sm:p-3.5 bg-white">
                  {heroDeviceProducts.map((p) => (
                    <div key={p.title} className="group space-y-1">
                      <div className="aspect-square rounded-lg overflow-hidden bg-slate-100 border border-slate-200/70">
                        <img
                          src={p.thumbnail}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="text-[10px] font-semibold text-slate-900 truncate">{p.title}</div>
                      <div className="text-[9px] font-mono font-semibold text-slate-600">{formatPreviewPrice(p)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {/* Laptop Base Trim */}
            <div className="h-3 rounded-b-xl bg-gradient-to-b from-slate-300 to-slate-400 mr-2 sm:mr-8 border-t border-slate-400 shadow-md" />

            {/* Floating Mobile Frame (Right Overlap) */}
            <div className="hidden sm:block absolute bottom-2 right-0 w-[144px] rounded-[24px] border-[4px] border-slate-900 bg-white shadow-2xl overflow-hidden animate-panel-reveal">
              <div className="bg-white px-2.5 py-1.5 border-b border-slate-100 flex items-center justify-between text-[8px] font-bold text-slate-900">
                <span className="truncate max-w-[95px]">{activePreviewBlueprint.storeName}</span>
                <span>0</span>
              </div>
              <div className="relative h-[86px] bg-slate-900 overflow-hidden">
                <img
                  src={activePreviewBlueprint.heroSlide.mobileImageUrl}
                  alt={activePreviewBlueprint.storeName}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{ background: "linear-gradient(180deg, rgba(15,23,42,0.2) 0%, rgba(15,23,42,0.82) 100%)" }}
                />
                <div className="absolute bottom-2 left-2.5 right-2.5 text-white">
                  <div className="text-[10px] font-bold leading-tight line-clamp-1">
                    {activePreviewBlueprint.heroSlide.heading}
                  </div>
                  <div className="text-[8px] text-slate-200 mt-0.5">Shop Now &rarr;</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5 p-2 bg-white">
                {heroDeviceProducts.slice(0, 2).map((p) => (
                  <div key={p.title} className="space-y-0.5">
                    <div className="aspect-square rounded bg-slate-100 overflow-hidden">
                      <img src={p.thumbnail} alt={p.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="text-[8px] font-semibold text-slate-900 truncate">{p.title}</div>
                    <div className="text-[8px] font-mono text-slate-600">{formatPreviewPrice(p)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 3. 4-COLUMN HORIZONTAL CAPABILITY HIGHLIGHTS BAR */}
        <div className="max-w-7xl mx-auto mt-10 pt-8 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: "Zero-Code Prompt Storefront Studio",
              sub: "Describe your store and inspect a custom catalog immediately.",
              color: "text-[#6D28D9] bg-violet-100",
              icon: <IconStoreBag className="w-4 h-4" />,
            },
            {
              title: "100% Store Ownership",
              sub: "Your domain, your buyer emails, your direct bank settlement.",
              color: "text-fuchsia-700 bg-fuchsia-100",
              icon: <IconCheck className="w-4 h-4" />,
            },
            {
              title: "Manual Country Export Rates",
              sub: "Set independent INR, USD, AED, GBP, and EUR prices per SKU.",
              color: "text-indigo-700 bg-indigo-100",
              icon: (
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
              ),
            },
            {
              title: "Instagram Product Import",
              sub: "Bring products, photos & pricing straight from Instagram posts.",
              color: "text-rose-700 bg-rose-100",
              icon: <IconInstagram className="w-4 h-4" />,
            },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}>
                {item.icon}
              </div>
              <div>
                <div className="text-xs sm:text-sm font-bold text-slate-900">{item.title}</div>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================== */}
      {/* 4. DUAL FEATURE SPOTLIGHT CARDS (PROMPT BUILDER + IG IMPORT)       */}
      {/* ================================================================== */}
      <section className="py-12 px-5 sm:px-8 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Build with a Prompt */}
          <div className="rounded-3xl border border-violet-200/80 bg-gradient-to-br from-[#F4F0FF] via-[#FAF8FF] to-[#FFFFFF] p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-6 space-y-3">
                <h2 className="text-2xl font-swiss-display font-extrabold text-slate-950 leading-tight">
                  Build with a Prompt
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Turn your idea into a complete online store. Describe what you sell, and craft ready-to-sell sections, collections, and export pricing without code.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setVibeLeftTab("prompt");
                    scrollToSection("prompt-studio");
                  }}
                  className="mt-2 px-5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all"
                >
                  Create Your Store <IconArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Clean Browser Card Mockup matching reference */}
              <div className="sm:col-span-6">
                <div className="rounded-2xl bg-white border border-slate-200/90 shadow-lg overflow-hidden">
                  <div className="px-3 py-1.5 border-b border-slate-100 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                    <span className="ml-2 text-[9px] font-semibold text-slate-700 truncate">Modern Menswear</span>
                  </div>
                  <div className="relative h-24 bg-slate-900">
                    <img
                      src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85"
                      alt="Modern Menswear Store"
                      className="w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-0"
                      style={{ background: "linear-gradient(90deg, rgba(15,23,42,0.85) 0%, rgba(15,23,42,0.3) 100%)" }}
                    />
                    <div className="absolute inset-0 p-3 flex flex-col justify-center">
                      <div className="text-xs font-bold text-white leading-tight">Modern Menswear</div>
                      <span className="mt-2 inline-block w-max px-2 py-0.5 rounded bg-white text-slate-950 text-[9px] font-bold">
                        Shop Now &rarr;
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 p-2.5 bg-white">
                    {DEFAULT_HERO_BLUEPRINT.customProducts.slice(0, 3).map((item) => (
                      <div key={item.title} className="space-y-1">
                        <div className="aspect-square rounded bg-slate-100 overflow-hidden">
                          <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover" />
                        </div>
                        <div className="text-[8px] font-semibold text-slate-800 truncate">{item.title}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Import Products from Instagram */}
          <div className="rounded-3xl border border-orange-200/80 bg-gradient-to-br from-[#FFF3EA] via-[#FFF9F4] to-[#FFFFFF] p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-6 space-y-3">
                <h2 className="text-2xl font-swiss-display font-extrabold text-slate-950 leading-tight">
                  Import Products from Instagram
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Connect your Instagram account, upload your export JSON, or paste captions to bring product titles, photos, and variants directly into your catalog.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setVibeLeftTab("instagram");
                    scrollToSection("prompt-studio");
                  }}
                  className="mt-2 px-5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all"
                >
                  Connect Instagram <IconArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Tactile IG Grid -> Extracted SKU Diagram matching reference */}
              <div className="sm:col-span-6 flex items-center justify-center gap-2">
                <div className="w-[104px] rounded-xl bg-white border border-slate-200 p-2 shadow-sm shrink-0">
                  <div className="flex items-center gap-1 mb-1.5 text-[9px] font-bold text-slate-800">
                    <span className="w-4 h-4 rounded-md bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white flex items-center justify-center">
                      <IconInstagram className="w-2.5 h-2.5" />
                    </span>
                    <span className="truncate">@yourshop</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {DEFAULT_HERO_BLUEPRINT.customProducts.slice(0, 4).map((p) => (
                      <div key={p.title} className="aspect-square rounded overflow-hidden bg-slate-100">
                        <img src={p.thumbnail} alt={p.title} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>

                <span className="text-slate-600 shrink-0" aria-hidden="true">
                  <IconArrowRight className="w-4 h-4" />
                </span>

                <div className="w-[116px] rounded-xl bg-white border border-slate-200 p-2 shadow-md space-y-1.5 shrink-0">
                  <div className="aspect-square rounded-lg overflow-hidden bg-slate-100">
                    <img
                      src="https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=700&q=85"
                      alt="Heritage Jacket SKU"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-[10px] font-bold text-slate-900 truncate">Heritage Jacket</div>
                  <div className="text-[9px] font-mono font-semibold text-slate-700">₹4,499 &bull; $79</div>
                  <div className="w-full py-1 rounded-md bg-[#0F172A] text-white text-[9px] font-semibold text-center">
                    ✓ Added to Store
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 5. HOW IT WORKS — 3 CONNECTED PASTEL STEP CARDS                    */}
      {/* ================================================================== */}
      <section id="how-it-works" className="py-14 sm:py-16 px-5 sm:px-8 bg-[#FAF9FE] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center space-y-2.5">
            <span className="inline-block px-3 py-1 rounded-full bg-violet-100 text-[#5B21B6] text-[10px] font-bold uppercase tracking-[0.16em]">
              HOW IT WORKS
            </span>
            <h2 className="text-3xl sm:text-4xl font-swiss-display font-extrabold text-slate-950">
              Get Your Store Live in 3 Simple Steps.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            {[
              {
                num: "01",
                title: "Describe Your Store",
                body: "Tell us about your products in one simple prompt or connect your Instagram storefront handle.",
                cardBg: "bg-[#F5F2FF] border-violet-200/70",
                badgeBg: "bg-violet-200/70 text-[#4C1D95]",
              },
              {
                num: "02",
                title: "Customize & Import Catalog",
                body: "Refine themes, sections, Instagram items, and manual per-country prices for India, UAE, US & EU.",
                cardBg: "bg-[#FFF6ED] border-orange-200/70",
                badgeBg: "bg-orange-200/70 text-[#9A3412]",
              },
              {
                num: "03",
                title: "Launch & Sell Worldwide",
                body: "Publish live with custom domains, SSL, Razorpay/Stripe checkout, and automated shipping tracking.",
                cardBg: "bg-[#EEFCF3] border-emerald-200/70",
                badgeBg: "bg-emerald-200/70 text-[#065F46]",
              },
            ].map((step) => (
              <div
                key={step.num}
                className={`rounded-2xl border p-6 space-y-3 transition-transform duration-300 hover:-translate-y-1 ${step.cardBg}`}
              >
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold ${step.badgeBg}`}>
                    {step.num}
                  </span>
                  <h3 className="text-base font-bold text-slate-950">{step.title}</h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 6. FEATURES — 6 CLEAN PASTEL BENTO CARDS                           */}
      {/* ================================================================== */}
      <section id="features" className="py-14 sm:py-16 px-5 sm:px-8 bg-white">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center space-y-2.5">
            <span className="inline-block px-3 py-1 rounded-full bg-violet-100 text-[#5B21B6] text-[10px] font-bold uppercase tracking-[0.16em]">
              FEATURES
            </span>
            <h2 className="text-3xl sm:text-4xl font-swiss-display font-extrabold text-slate-950">
              Everything You Need to Run Your Store.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {CORE_FEATURES.map((f) => (
              <div
                key={f.title}
                className={`rounded-2xl border p-6 flex items-start gap-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${f.tintBg}`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${f.iconColor}`}>
                  {renderFeatureIcon(f.kind)}
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm sm:text-base font-bold text-slate-950">{f.title}</h3>
                  <p className="text-xs text-slate-700 leading-relaxed">{f.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 7. TEMPLATES — 5 STOREFRONT SHOWCASE CARDS (CLICK TO APPLY)        */}
      {/* ================================================================== */}
      <section id="templates" className="py-14 sm:py-16 px-5 sm:px-8 bg-[#FAF9FE] border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-block px-3 py-1 rounded-full bg-violet-100 text-[#5B21B6] text-[10px] font-bold uppercase tracking-[0.16em]">
                TEMPLATES
              </span>
              <h2 className="text-3xl sm:text-4xl font-swiss-display font-extrabold text-slate-950">
                Launch Your Store with a Premium Storefront.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => scrollToSection("prompt-studio")}
              className="text-xs sm:text-sm font-bold text-slate-800 hover:text-[#6D28D9] inline-flex items-center gap-1.5 transition-colors shrink-0"
            >
              Explore All Templates <IconArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {TEMPLATE_CARDS.map((tpl) => {
              const isSelected = activeTemplateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    setActiveTemplateId(tpl.id);
                    handleDraftBlueprint({
                      prompt: tpl.samplePrompt,
                      ig: "",
                      presetId: tpl.id,
                      scrollTarget: "prompt-studio",
                    });
                  }}
                  className={`group text-left rounded-2xl bg-white border overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                    isSelected ? "border-[#6D28D9] ring-2 ring-[#6D28D9]/20" : "border-slate-200"
                  }`}
                >
                  {/* Mini Browser Header Dots */}
                  <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between text-[9px] text-slate-600">
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                    </span>
                    <span className="font-mono">{tpl.presetName}</span>
                  </div>

                  {/* Storefront Card Visual */}
                  <div className="relative h-36 bg-slate-900 overflow-hidden">
                    <img
                      src={tpl.image}
                      alt={tpl.headline}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0"
                      style={{ background: "linear-gradient(180deg, rgba(15,23,42,0.18) 0%, rgba(15,23,42,0.82) 100%)" }}
                    />
                    <div className="absolute inset-x-3 bottom-3 space-y-1.5">
                      <div className="text-xs font-bold text-white leading-tight">{tpl.headline}</div>
                      <span className="inline-block px-2 py-0.5 rounded bg-white text-slate-950 text-[9px] font-bold">
                        Shop Now &rarr;
                      </span>
                    </div>
                  </div>

                  {/* Bottom Template Label + Arrow */}
                  <div className="px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-slate-950 group-hover:text-[#6D28D9]">
                    <span>{tpl.label}</span>
                    <IconArrowUpRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-[#6D28D9]" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 8. LIVE PROMPT, INSTAGRAM IMPORTER & COUNTRY PRICING WORKBENCH     */}
      {/* ================================================================== */}
      <section id="prompt-studio" className="py-16 sm:py-20 px-5 sm:px-8 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-block px-3 py-1 rounded-full bg-violet-100 text-[#5B21B6] text-[10px] font-bold uppercase tracking-[0.16em]">
                LIVE INTERACTIVE WORKSPACE
              </span>
              <h2 className="text-2xl sm:text-3xl font-swiss-display font-extrabold text-slate-950">
                Build with Prompts, Import Instagram Products &amp; Set Country Prices.
              </h2>
              <p className="text-sm text-slate-600 max-w-2xl">
                Test live store generation, pull your Instagram profile and posts, adjust exact currency rates per region, and publish straight to your domain.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setVibeLeftTab("instagram")}
                className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:border-slate-950 text-xs font-semibold text-slate-800"
              >
                Import Instagram Catalog
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("store-builder")}
                className="px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold transition-all"
              >
                Publish Store in 60s &rarr;
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT WORKBENCH CONTROLS */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 text-xs font-semibold">
                {(
                  [
                    { id: "prompt", label: "1. Prompt Builder" },
                    { id: "instagram", label: "2. Instagram Import" },
                    { id: "design", label: "3. Vibe & Sections" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setVibeLeftTab(tab.id)}
                    className={`py-3 px-2 text-center border-b-2 transition-all ${
                      vibeLeftTab === tab.id
                        ? "border-[#6D28D9] bg-white text-[#6D28D9]"
                        : "border-transparent text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="p-5 space-y-4">
                {promptError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                    {promptError}
                  </div>
                )}

                {vibeLeftTab === "prompt" && (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-900">
                        Describe your products, city, and design mood
                      </label>
                      <textarea
                        rows={3}
                        value={promptInput}
                        onChange={(e) => {
                          setPromptInput(e.target.value);
                          setHeroPromptInput(e.target.value);
                        }}
                        placeholder="e.g. Handcrafted 925 silver jewellery studio in Kochi selling to India, Dubai & London"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm text-slate-950 focus:outline-none focus:border-[#6D28D9]"
                      />
                    </div>

                    <div className="grid grid-cols-12 gap-2.5">
                      <div className="col-span-7">
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Instagram Handle (Optional)
                        </label>
                        <input
                          type="text"
                          value={igHandleInput}
                          onChange={(e) => setIgHandleInput(e.target.value)}
                          placeholder="@yourbrand"
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white text-xs font-mono focus:outline-none focus:border-[#6D28D9]"
                        />
                      </div>
                      <div className="col-span-5">
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Export Shipping +%
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={exportBufferPct}
                          onChange={(e) => setExportBufferPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white text-xs font-mono focus:outline-none focus:border-[#6D28D9]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={promptLoading}
                        onClick={() => handleDraftBlueprint()}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold transition-all inline-flex items-center justify-center gap-2 disabled:opacity-60"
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
                        className="px-3.5 py-2.5 rounded-xl border border-slate-300 hover:border-slate-950 text-xs font-semibold text-slate-800"
                      >
                        Pull from IG
                      </button>
                    </div>

                    {/* Chat Tweaks Refiner */}
                    <div className="pt-3 border-t border-slate-200 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">Conversational Tweaks</span>
                        <span className="text-[10px] font-semibold text-violet-800 bg-violet-100 px-2 py-0.5 rounded">
                          Zero Code
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {[
                          "Make theme noir & gold",
                          "Use serif magazine typography",
                          "Increase US prices by 15%",
                          "Emerald green vibe",
                        ].map((cmd) => (
                          <button
                            key={cmd}
                            type="button"
                            disabled={!generatedBlueprint || promptLoading}
                            onClick={() => handleRefineBlueprint(cmd)}
                            className={`px-2 py-1 rounded border text-[10px] font-medium transition-colors ${
                              generatedBlueprint
                                ? "bg-white border-slate-200 hover:border-[#6D28D9] text-slate-800"
                                : "bg-slate-100 text-slate-600 border-slate-200 cursor-not-allowed"
                            }`}
                          >
                            {cmd}
                          </button>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={refineInput}
                          onChange={(e) => setRefineInput(e.target.value)}
                          placeholder={
                            generatedBlueprint
                              ? "e.g. Rename store to Malabar Silk House"
                              : "Draft a blueprint above to refine it here..."
                          }
                          disabled={!generatedBlueprint || promptLoading}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleRefineBlueprint();
                            }
                          }}
                          className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-900 focus:outline-none focus:border-[#6D28D9] disabled:opacity-60"
                        />
                        <button
                          type="button"
                          disabled={!generatedBlueprint || promptLoading || refineInput.trim().length < 3}
                          onClick={() => handleRefineBlueprint()}
                          className="px-3.5 py-2 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold hover:bg-[#5B21B6] disabled:opacity-40"
                        >
                          Apply
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {vibeLeftTab === "instagram" && (
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-slate-950">
                        Import Real Products &amp; Photos from Instagram
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        Instagram hides anonymous post grids behind login. Upload screenshots/photos (fastest with AI), paste captions, upload <span className="font-mono text-slate-800">posts_1.json</span>, or connect a Meta Graph API token.
                      </p>
                    </div>

                    <label className="block rounded-xl border-2 border-dashed border-violet-300 bg-violet-50/60 hover:bg-violet-50 px-3.5 py-3 text-center cursor-pointer transition-colors">
                      <div className="text-xs font-bold text-[#5B21B6]">
                        {igImporting ? "Reading Photos with AI..." : "Upload IG Post Screenshots or Product Photos"}
                      </div>
                      <div className="text-[10px] text-slate-600 mt-0.5">
                        Up to 8 JPG/PNG/WebP images &bull; Extracts names, prices &amp; keeps your real photos
                      </div>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        disabled={igImporting}
                        onChange={handleInstagramPhotosUpload}
                        className="hidden"
                      />
                    </label>

                    <div className="space-y-2">
                      <label className="block text-[11px] font-semibold text-slate-700">
                        Instagram Username or URL (Profile Bio + Niche)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={igImportHandle}
                          onChange={(e) => setIgImportHandle(e.target.value)}
                          placeholder="@yourshop or https://instagram.com/yourshop"
                          className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white text-xs font-mono focus:outline-none focus:border-[#6D28D9]"
                        />
                        <button
                          type="button"
                          disabled={igImporting}
                          onClick={() => handleImportInstagram()}
                          className="px-4 py-2 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold shrink-0 disabled:opacity-60"
                        >
                          {igImporting ? "Reading..." : "Scan Bio"}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-700">
                          Paste Post Captions &amp; Prices (Imports ALL items)
                        </label>
                        <label className="text-[11px] font-semibold text-[#6D28D9] hover:underline cursor-pointer">
                          Upload posts_1.json
                          <input
                            type="file"
                            accept=".json,application/json"
                            onChange={handleInstagramJsonFile}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <textarea
                        rows={3}
                        value={igBatchCaptions}
                        onChange={(e) => setIgBatchCaptions(e.target.value)}
                        placeholder={"Handcrafted Silver Jhumka • ₹2,499\n---\nKanchipuram Bridal Saree • ₹8,999"}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs font-mono focus:outline-none focus:border-[#6D28D9]"
                      />
                    </div>

                    <details className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                      <summary className="text-[11px] font-semibold text-slate-700 cursor-pointer">
                        Optional: Meta Instagram Graph API Token (up to 50 live posts)
                      </summary>
                      <input
                        type="password"
                        value={igImportToken}
                        onChange={(e) => setIgImportToken(e.target.value)}
                        placeholder="IGQVJ..."
                        className="mt-2 w-full px-2.5 py-1.5 rounded border border-slate-200 bg-white text-xs font-mono focus:outline-none"
                      />
                    </details>

                    <button
                      type="button"
                      disabled={igImporting}
                      onClick={() => handleImportInstagram()}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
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
                      <div
                        className={`p-3 rounded-xl border space-y-1 text-xs ${
                          igImportReport.realProductsImported
                            ? "bg-emerald-50 border-emerald-200"
                            : "bg-amber-50 border-amber-200"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          {igImportReport.profile?.avatarUrl && (
                            <img
                              src={igImportReport.profile.avatarUrl}
                              alt={igImportReport.profile.displayName || "IG"}
                              className="w-8 h-8 rounded-full object-cover border border-black/10"
                            />
                          )}
                          <div className="min-w-0">
                            <div
                              className={`font-bold truncate ${
                                igImportReport.realProductsImported ? "text-emerald-950" : "text-amber-950"
                              }`}
                            >
                              {igImportReport.profile?.displayName} ({igImportReport.profile?.handle || "Catalog"})
                            </div>
                            <div
                              className={`text-[11px] ${
                                igImportReport.realProductsImported ? "text-emerald-800" : "text-amber-800"
                              }`}
                            >
                              {igImportReport.realProductsImported
                                ? `${igImportReport.count} real product(s) imported • Edit photos & prices in Prices tab`
                                : `${igImportReport.count} starter template preview(s) loaded — add real photos/captions`}
                            </div>
                          </div>
                        </div>
                        {igImportReport.timelineNote && (
                          <p
                            className={`text-[11px] leading-relaxed ${
                              igImportReport.realProductsImported ? "text-emerald-900/90" : "text-amber-900/90"
                            }`}
                          >
                            {igImportReport.timelineNote}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {vibeLeftTab === "design" && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-slate-900">
                        Palette &amp; Typography Direction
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
                                  ? "border-[#6D28D9] bg-violet-50 ring-1 ring-[#6D28D9]"
                                  : "border-slate-200 bg-white hover:border-slate-400"
                              }`}
                            >
                              <div className="flex -space-x-1 shrink-0">
                                <span className="w-5 h-5 rounded-full border border-black/15" style={{ backgroundColor: m.swatchA }} />
                                <span className="w-5 h-5 rounded-full border border-black/15" style={{ backgroundColor: m.swatchB }} />
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-950 truncate">{m.label}</div>
                                <div className="text-[10px] text-slate-600 truncate">{m.hint}</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200 space-y-2">
                      <label className="block text-xs font-bold text-slate-900">
                        Toggle Storefront Sections
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {VIBE_SECTION_LABELS.map((sec) => {
                          const on = activePreviewBlueprint.sectionToggles?.[sec.key] ?? true;
                          return (
                            <button
                              key={sec.key}
                              type="button"
                              onClick={() => toggleVibeSection(sec.key)}
                              className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors ${
                                on
                                  ? "bg-slate-900 text-white border-slate-900"
                                  : "bg-slate-50 text-slate-600 border-slate-200"
                              }`}
                            >
                              <span className="truncate">{sec.label}</span>
                              <span>{on ? "ON" : "OFF"}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <form onSubmit={handleQuickAddVibeProduct} className="pt-3 border-t border-slate-200 space-y-2">
                      <label className="block text-xs font-bold text-slate-900">
                        Quick-Add Product to Preview
                      </label>
                      <div className="grid grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={newProdTitle}
                          onChange={(e) => setNewProdTitle(e.target.value)}
                          placeholder="Product name"
                          className="col-span-6 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs focus:bg-white focus:outline-none"
                        />
                        <input
                          type="number"
                          value={newProdPriceInr}
                          onChange={(e) => setNewProdPriceInr(e.target.value)}
                          placeholder="₹ INR"
                          className="col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-mono focus:bg-white focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="col-span-3 px-2.5 py-1.5 rounded-lg bg-[#6D28D9] text-white text-xs font-semibold hover:bg-[#5B21B6]"
                        >
                          + Add
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT INTERACTIVE PREVIEW & MANUAL COUNTRY RATES WORKBENCH */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-lg">
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 min-w-0">
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  </div>
                  <span className="font-bold text-slate-950 truncate max-w-[160px]">
                    {activePreviewBlueprint.storeName}
                  </span>
                  <span className="hidden sm:inline text-[10px] font-mono text-slate-600">
                    /s/{effectiveSlug || activePreviewBlueprint.slug}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="hidden sm:flex items-center bg-white border border-slate-200 rounded-lg p-0.5 text-[10px] font-bold">
                    {(["inr", "usd", "aed", "gbp", "eur"] as const).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setPreviewCountry(c)}
                        className={`px-2 py-1 rounded uppercase transition-colors ${
                          previewCountry === c ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-950"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center bg-white border border-slate-200 rounded-lg p-0.5 text-[10px] font-bold">
                    {(["desktop", "mobile"] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setPreviewDevice(d)}
                        className={`px-2 py-1 rounded capitalize transition-colors ${
                          previewDevice === d ? "bg-[#6D28D9] text-white" : "text-slate-600 hover:text-slate-950"
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center bg-white border border-slate-200 rounded-lg p-0.5 text-[11px] font-semibold">
                    {(
                      [
                        { id: "preview", label: "Store" },
                        { id: "analytics", label: "Analytics" },
                        { id: "pricing", label: `Prices (${activePreviewProducts.length})` },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setWorkspaceTab(t.id)}
                        className={`px-2.5 py-1 rounded-md transition-colors ${
                          workspaceTab === t.id ? "bg-slate-900 text-white" : "text-slate-700 hover:text-slate-950"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Workspace Body */}
              {workspaceTab === "preview" && (
                <div className="bg-slate-100 p-3 sm:p-4 max-h-[600px] overflow-y-auto">
                  <div
                    className={`mx-auto transition-all duration-300 rounded-xl overflow-hidden shadow-lg border border-black/10 ${
                      previewDevice === "mobile" ? "max-w-[360px]" : "w-full"
                    }`}
                    style={{
                      backgroundColor: activePreviewBlueprint.colors?.surfaceBase || "#FAF9F5",
                      color: activePreviewBlueprint.colors?.textPrimary || "#0F172A",
                    }}
                  >
                    {(activePreviewBlueprint.sectionToggles?.announcement ?? true) && (
                      <div
                        className="px-4 py-1.5 text-center text-[9px] font-semibold uppercase tracking-[0.18em]"
                        style={{
                          backgroundColor: activePreviewBlueprint.colors?.brandPrimary || "#6D28D9",
                          color: "#FFFFFF",
                        }}
                      >
                        {activePreviewBlueprint.announcementText}
                      </div>
                    )}

                    <div
                      className="px-5 py-3.5 border-b flex items-center justify-between"
                      style={{
                        backgroundColor: activePreviewBlueprint.colors?.headerBg || activePreviewBlueprint.colors?.surfaceBase,
                        borderColor: activePreviewBlueprint.colors?.borderSubtle || "#E6DFD3",
                      }}
                    >
                      <span
                        className="text-sm sm:text-base font-bold tracking-wider uppercase truncate"
                        style={{
                          fontFamily: `'${activePreviewBlueprint.typography?.displayFont || "Playfair Display"}', Georgia, serif`,
                        }}
                      >
                        {activePreviewBlueprint.storeName}
                      </span>
                      <span className="text-[10px] font-mono opacity-80">
                        {previewCountry.toUpperCase()} &bull; Bag (0)
                      </span>
                    </div>

                    {/* Hero inside Live Workbench */}
                    <div className="relative min-h-[240px] flex items-end p-6 sm:p-8 overflow-hidden">
                      <img
                        src={activePreviewBlueprint.heroSlide.desktopImageUrl}
                        alt={activePreviewBlueprint.heroSlide.heading}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background: isHeroLightHero
                            ? "linear-gradient(90deg, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0.78) 55%, rgba(255,255,255,0.22) 100%)"
                            : "linear-gradient(180deg, rgba(15,23,42,0.34) 0%, rgba(15,23,42,0.72) 55%, rgba(15,23,42,0.92) 100%)",
                        }}
                      />
                      <div className={`relative z-10 max-w-md space-y-2 ${isHeroLightHero ? "text-slate-950" : "text-white"}`}>
                        <div className="text-[10px] font-bold uppercase tracking-[0.2em]">
                          {activePreviewBlueprint.heroSlide.subheading}
                        </div>
                        <h3
                          className="text-2xl sm:text-3xl font-semibold leading-[1.08]"
                          style={{
                            fontFamily: `'${activePreviewBlueprint.typography?.displayFont || "Playfair Display"}', Georgia, serif`,
                          }}
                        >
                          {activePreviewBlueprint.heroSlide.heading}
                        </h3>
                        <p className="text-xs opacity-90 line-clamp-2">
                          {activePreviewBlueprint.heroSlide.description}
                        </p>
                      </div>
                    </div>

                    {/* Store Products */}
                    {(activePreviewBlueprint.sectionToggles?.featured_products ?? true) && (
                      <div className="p-5 sm:p-6 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4
                            className="text-lg font-semibold"
                            style={{
                              fontFamily: `'${activePreviewBlueprint.typography?.displayFont || "Playfair Display"}', Georgia, serif`,
                            }}
                          >
                            Curated Collection ({activePreviewProducts.length})
                          </h4>
                          <span className="text-[10px] font-mono opacity-80">
                            Showing {previewCountry.toUpperCase()} pricing
                          </span>
                        </div>
                        <div className={`grid gap-3 ${previewDevice === "mobile" ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4"}`}>
                          {activePreviewProducts.slice(0, 8).map((prod, idx) => (
                            <div
                              key={`${prod.title}-${idx}`}
                              className="rounded-lg border overflow-hidden flex flex-col"
                              style={{
                                backgroundColor: activePreviewBlueprint.colors?.surfaceSubtle || "#F4EFE6",
                                borderColor: activePreviewBlueprint.colors?.borderSubtle || "#E6DFD3",
                              }}
                            >
                              <div className="aspect-[4/5] w-full overflow-hidden">
                                <img src={prod.thumbnail} alt={prod.title} className="w-full h-full object-cover" />
                              </div>
                              <div className="p-2.5 space-y-1 flex-1 flex flex-col justify-between">
                                <div className="text-[11px] font-semibold leading-snug line-clamp-1">{prod.title}</div>
                                <div className="text-xs font-bold font-price">{formatPreviewPrice(prod)}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {workspaceTab === "analytics" && (
                <div className="p-6 space-y-4 bg-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-950">Merchant Payout &amp; Currency Telemetry</h3>
                      <p className="text-xs text-slate-600">Isolated tenant order tracking with 0% commission</p>
                    </div>
                    <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-slate-100 text-slate-700">
                      0% Platform Fee
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200/80">
                      <div className="text-[11px] text-slate-700">Direct Payout</div>
                      <div className="text-xl font-extrabold text-slate-950 mt-0.5">₹84,250</div>
                      <div className="text-[11px] font-semibold text-emerald-800 mt-0.5">100% Kept</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-[11px] text-slate-700">Auto Dispatches</div>
                      <div className="text-xl font-extrabold text-slate-950 mt-0.5">248</div>
                      <div className="text-[11px] font-semibold text-slate-600 mt-0.5">AWB Synced</div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-violet-50 border border-violet-200/80">
                      <div className="text-[11px] text-slate-700">Markets Active</div>
                      <div className="text-xl font-extrabold text-slate-950 mt-0.5">5</div>
                      <div className="text-[11px] font-semibold text-[#6D28D9] mt-0.5">INR–EUR</div>
                    </div>
                  </div>
                </div>
              )}

              {workspaceTab === "pricing" && (
                <div className="p-6 space-y-3 bg-white">
                  <div>
                    <h3 className="text-xs font-bold text-slate-950 uppercase tracking-wider">
                      Manual Foreign Country Pricing Matrix
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Customize exact rates across India (INR), USA (USD), UAE (AED), UK (GBP), and Europe (EUR).
                    </p>
                  </div>
                  {blueprintProducts.length > 0 ? (
                    <div className="overflow-x-auto max-h-[440px] overflow-y-auto rounded-xl border border-slate-200">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold text-[10px] uppercase">
                            <th className="py-2.5 px-2.5">Photo</th>
                            <th className="py-2.5 px-2.5">Product</th>
                            <th className="py-2.5 px-1.5">IN (₹)</th>
                            <th className="py-2.5 px-1.5">US ($)</th>
                            <th className="py-2.5 px-1.5">AE</th>
                            <th className="py-2.5 px-1.5">GB (£)</th>
                            <th className="py-2.5 px-1.5">EU (€)</th>
                            <th className="py-2.5 px-2 text-right">×</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {blueprintProducts.map((prod, idx) => (
                            <tr key={`${idx}-${prod.permalink || prod.subtitle}`}>
                              <td className="py-2 px-2.5">
                                <div className="flex flex-col items-center gap-0.5">
                                  <img
                                    src={prod.thumbnail}
                                    alt={prod.title}
                                    className="w-9 h-9 rounded-md object-cover border border-slate-200"
                                  />
                                  <label className="text-[9px] font-semibold text-[#6D28D9] hover:underline cursor-pointer whitespace-nowrap">
                                    {prod.isPlaceholderImage ? "Add Photo" : "Change"}
                                    <input
                                      type="file"
                                      accept="image/jpeg,image/png,image/webp"
                                      onChange={(e) => handleReplaceBlueprintProductPhoto(idx, e)}
                                      className="hidden"
                                    />
                                  </label>
                                </div>
                              </td>
                              <td className="py-2 px-2 min-w-[140px]">
                                <input
                                  type="text"
                                  value={prod.title}
                                  onChange={(e) => updateBlueprintProductTitle(idx, e.target.value)}
                                  className="w-full px-2 py-1 rounded border border-slate-200 bg-slate-50 focus:bg-white text-[11px] font-semibold text-slate-950 focus:outline-none focus:border-[#6D28D9]"
                                />
                                {prod.isPlaceholderImage && (
                                  <div className="text-[9px] text-amber-700 mt-0.5">Sample photo</div>
                                )}
                              </td>
                              {(["inr", "usd", "aed", "gbp", "eur"] as const).map((curr) => (
                                <td key={curr} className="py-1.5 px-1">
                                  <input
                                    type="number"
                                    step={curr === "inr" || curr === "aed" ? "1" : "0.01"}
                                    value={prod.prices[curr]}
                                    onChange={(e) => updateBlueprintProductPrice(idx, curr, e.target.value)}
                                    className="w-14 px-1.5 py-1 rounded border border-slate-200 bg-slate-50 focus:bg-white font-mono text-[11px] focus:outline-none focus:border-[#6D28D9]"
                                  />
                                </td>
                              ))}
                              <td className="py-1.5 px-2 text-right">
                                <button
                                  type="button"
                                  onClick={() => removeBlueprintProduct(idx)}
                                  title="Remove product"
                                  className="text-xs font-bold text-rose-500 hover:text-rose-700 px-1"
                                >
                                  ×
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                      Generate a store prompt or click any template card to edit per-country prices live.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 9. STOP RENTING. START OWNING. (COMPARISON TABLE + ZERO COMPETITOR) */}
      {/* ================================================================== */}
      <section id="ownership" className="py-16 sm:py-20 px-5 sm:px-8 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6D28D9]">
              Direct Commerce Sovereignty
            </span>
            <h2 className="text-3xl sm:text-4xl font-swiss-display font-extrabold text-slate-950 leading-[1.08]">
              Stop renting.<br />Start owning.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              A stronger foundation than rental subscription builders. Keep full brand control, own every customer email, customize regional country rates, and settle 100% of orders directly with zero platform cut.
            </p>
          </div>

          <div className="lg:col-span-7 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="py-3.5 px-4 font-bold text-slate-800">Features</th>
                  <th className="py-3.5 px-4 font-semibold text-slate-600">Typical Rental Platforms</th>
                  <th className="py-3.5 px-4 font-bold text-[#5B21B6] bg-[#F5F2FF] border-l border-violet-200/70">
                    TheEcomBuddy
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-semibold text-slate-900">{row.feature}</td>
                    <td className="py-3 px-4 text-slate-600">{row.other}</td>
                    <td className="py-3 px-4 font-semibold text-slate-950 bg-[#F5F2FF]/60 border-l border-violet-200/70">
                      <span className="inline-flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                          <IconCheck className="w-3 h-3" />
                        </span>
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
      {/* 10. TRANSPARENT PLANS + 60-SECOND STORE PROVISION FORM             */}
      {/* ================================================================== */}
      <section id="pricing" className="py-16 sm:py-20 px-5 sm:px-8 bg-[#FAF9FE] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto space-y-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6D28D9]">
                Transparent Plans
              </span>
              <h2 className="text-3xl sm:text-4xl font-swiss-display font-extrabold text-slate-950 mt-1">
                Simple Monthly Pricing. Zero Commission Cut.
              </h2>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
              {(["INR", "USD"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`px-4 py-1.5 rounded-lg transition-colors ${
                    currency === c ? "bg-[#0F172A] text-white" : "text-slate-700 hover:text-slate-950"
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
                  className={`rounded-2xl p-8 flex flex-col justify-between transition-all bg-white text-slate-950 ${
                    isFeatured
                      ? "border-2 border-[#6D28D9] shadow-lg"
                      : "border border-slate-200"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="text-xl font-swiss-display font-extrabold">{plan.name}</h3>
                      {isFeatured && (
                        <span className="px-2.5 py-0.5 rounded-full bg-violet-100 text-[#5B21B6] text-[10px] font-bold uppercase tracking-wider">
                          Most Popular
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed min-h-[42px] mb-5">
                      {plan.tagline}
                    </p>
                    <div className="pb-5 mb-5 border-b border-slate-200 flex items-baseline gap-1.5">
                      <span className="text-4xl font-swiss-display font-extrabold tracking-tight">
                        {currency === "INR" ? `₹${price.toLocaleString("en-IN")}` : `$${price}`}
                      </span>
                      <span className="text-sm text-slate-600">/month</span>
                    </div>
                    <ul className="space-y-2.5 mb-7 text-sm text-slate-700">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5">
                          <IconCheck className="w-4 h-4 mt-0.5 text-[#6D28D9] shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollToSection("store-builder", plan.id)}
                    className={`w-full py-3 rounded-xl text-sm font-semibold transition-colors ${
                      isFeatured || isSelected
                        ? "bg-[#0F172A] hover:bg-slate-800 text-white"
                        : "bg-slate-100 hover:bg-slate-200 text-slate-950"
                    }`}
                  >
                    {isSelected ? `Selected: ${plan.name}` : `Start ${plan.name} Trial`}
                  </button>
                </div>
              );
            })}
          </div>

          {/* 60-Second Live Store Provisioning Form */}
          <div
            id="store-builder"
            className="bg-white rounded-3xl border border-slate-200 p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center shadow-sm"
          >
            <div className="lg:col-span-5 space-y-4">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6D28D9]">
                INSTANT PROVISIONING
              </span>
              <h3 className="text-2xl sm:text-3xl font-swiss-display font-extrabold text-slate-950">
                Create Your Live Storefront
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Launch an isolated multi-currency store in 60 seconds with your generated theme, Instagram products, and Merchant Console credentials.
              </p>
              <div className="rounded-2xl overflow-hidden border border-slate-200 aspect-[16/10] bg-slate-100">
                <img
                  src={activePreviewBlueprint.heroSlide.desktopImageUrl}
                  alt={activePreviewBlueprint.storeName}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              {createdTenant ? (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 space-y-5">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      Store Provisioned Live
                    </span>
                    <h3 className="text-2xl font-swiss-display font-extrabold text-slate-950 mt-1">
                      {createdTenant.store_name} is live!
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div className="p-4 rounded-xl bg-white border border-slate-200">
                      <div className="text-[11px] uppercase tracking-wider text-slate-600">
                        Live Storefront URL
                      </div>
                      <div className="text-xs font-bold font-mono text-slate-950 break-all mt-1 mb-2">
                        {createdTenant.storefront_path}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy("url", `${window.location.origin}${createdTenant.storefront_path}`)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:underline"
                      >
                        <IconCopy className="w-3.5 h-3.5" />
                        {copiedField === "url" ? "Copied URL" : "Copy Storefront"}
                      </button>
                    </div>
                    <div className="p-4 rounded-xl bg-white border border-violet-200">
                      <div className="text-[11px] uppercase tracking-wider text-[#6D28D9] font-semibold">
                        Your Store Admin URL
                      </div>
                      <div className="text-xs font-bold font-mono text-slate-950 break-all mt-1 mb-2">
                        {createdTenant.admin_path || `/s/${createdTenant.slug}/admin`}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            "admin_url",
                            `${window.location.origin}${createdTenant.admin_path || `/s/${createdTenant.slug}/admin`}`
                          )
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:underline"
                      >
                        <IconCopy className="w-3.5 h-3.5" />
                        {copiedField === "admin_url" ? "Copied Admin URL" : "Copy Admin Link"}
                      </button>
                    </div>
                    <div className="p-4 rounded-xl bg-white border border-slate-200">
                      <div className="text-[11px] uppercase tracking-wider text-slate-600">
                        Store Owner Email
                      </div>
                      <div className="text-xs font-bold text-slate-950 break-all mt-1 mb-2">
                        {createdTenant.owner_email}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy("email", createdTenant.owner_email)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:underline"
                      >
                        <IconCopy className="w-3.5 h-3.5" />
                        {copiedField === "email" ? "Copied Email" : "Copy Login Email"}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <a
                      href={createdTenant.storefront_path}
                      className="px-6 py-3 rounded-xl bg-[#0F172A] text-white text-sm font-semibold hover:bg-slate-800 inline-flex items-center gap-2"
                    >
                      Open Live Website <IconArrowRight className="w-4 h-4" />
                    </a>
                    {createdTenant.sso_token ? (
                      <form
                        method="POST"
                        action={`${MERCHANT_CONSOLE_URL}/api/auth/sso`}
                        target="_blank"
                        className="inline-block"
                      >
                        <input type="hidden" name="sso_token" value={createdTenant.sso_token} />
                        <input type="hidden" name="redirect_to" value="/" />
                        <button
                          type="submit"
                          className="px-6 py-3 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm"
                        >
                          Enter {createdTenant.store_name} Admin <IconExternalLink className="w-4 h-4" />
                        </button>
                      </form>
                    ) : (
                      <a
                        href={createdTenant.admin_path || `${MERCHANT_CONSOLE_URL}/login?store=${encodeURIComponent(createdTenant.slug || "")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-6 py-3 rounded-xl bg-white border border-slate-300 text-slate-950 text-sm font-semibold hover:border-slate-950 inline-flex items-center gap-2"
                      >
                        Open {createdTenant.store_name} Admin <IconExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCreateStore} className="space-y-4">
                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Brand / Store Name
                      </label>
                      <input
                        type="text"
                        required
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                        placeholder="e.g. Kochi Silver Studio"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-[#6D28D9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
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
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm font-mono focus:outline-none focus:border-[#6D28D9]"
                      />
                      <p className="mt-1 text-[11px] text-slate-600 font-mono">
                        Live at /s/{effectiveSlug || "your-store"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Founder Name
                      </label>
                      <input
                        type="text"
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-[#6D28D9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Merchant Login Email
                      </label>
                      <input
                        type="email"
                        required
                        value={ownerEmail}
                        onChange={(e) => setOwnerEmail(e.target.value)}
                        placeholder="founder@yourbrand.com"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-[#6D28D9]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Console Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          minLength={8}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Minimum 8 characters"
                          className="w-full px-4 py-2.5 pr-14 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-[#6D28D9]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-600 hover:text-slate-950"
                        >
                          {showPassword ? "Hide" : "Show"}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Selected Trial Plan
                      </label>
                      <select
                        value={selectedPlan}
                        onChange={(e) => setSelectedPlan(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-[#6D28D9]"
                      >
                        {plans.map((pl) => (
                          <option key={pl.id} value={pl.id}>
                            {pl.name} — ₹{pl.monthly_price_inr.toLocaleString("en-IN")}/mo ({pl.product_limit >= 10000 ? "Unlimited" : `${pl.product_limit} products`})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={seedSamples}
                      onChange={(e) => setSeedSamples(e.target.checked)}
                      className="mt-0.5 accent-[#6D28D9]"
                    />
                    <span>
                      Publish {blueprintProducts.length > 0 ? `${blueprintProducts.length} drafted products` : "starter catalog"} with Manual Foreign Country Pricing (`INR`, `USD`, `AED`, `GBP`, `EUR`).
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                  >
                    {submitting ? "Provisioning Live Store..." : "Create Live Store Now"} <IconArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 11. SOFT PASTEL CTA BANNER + BOOK DEMO & FAQ SECTION               */}
      {/* ================================================================== */}
      <section className="pt-14 pb-8 px-5 sm:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          {/* Reference Pastel Gradient Callout Banner (Guaranteed high contrast) */}
          <div className="rounded-3xl bg-gradient-to-r from-[#DDD6FE] via-[#FCE7F3] to-[#FED7AA] px-8 py-9 sm:px-12 sm:py-11 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border border-violet-200/70 shadow-sm">
            <h2 className="text-2xl sm:text-3xl font-swiss-display font-extrabold text-slate-950 leading-tight max-w-lg">
              Build your e-commerce business with{" "}
              <span className="text-[#6D28D9]">TheEcomBuddy.</span>
            </h2>
            <button
              type="button"
              onClick={() => scrollToSection("contact")}
              className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-950 text-sm font-bold border border-slate-200/80 shadow-sm inline-flex items-center justify-center gap-2 shrink-0 transition-transform active:scale-95"
            >
              Book a Demo <IconArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Book Demo & Common Questions */}
      <section id="contact" className="py-12 sm:py-16 px-5 sm:px-8 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* FAQ */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6D28D9]">
                Frequently Asked Questions
              </span>
              <h2 className="text-2xl sm:text-3xl font-swiss-display font-extrabold text-slate-950 mt-1">
                Common Questions
              </h2>
            </div>

            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {COMMON_QUESTIONS.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={faq.q} className="py-4">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 text-left font-semibold text-sm text-slate-950"
                    >
                      <span>{faq.q}</span>
                      <span className="text-slate-600 font-mono text-lg leading-none shrink-0">
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>
                    {isOpen && (
                      <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed pr-4">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Real Onboarding Demo Booking Form */}
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-[#FAF9FE] p-7 space-y-5">
            <div>
              <h3 className="text-xl font-swiss-display font-extrabold text-slate-950">
                Book a Personal Onboarding Demo
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Ask about Instagram migration, agency white-labeling, or multi-country export pricing.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                "Live Platform Demo",
                "Instagram Migration",
                "White-Label Setup",
                "Export Pricing Help",
              ].map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setContactTopic(topic)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                    contactTopic === topic
                      ? "bg-[#0F172A] text-white border-[#0F172A]"
                      : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>

            {contactStatus && (
              <div
                className={`p-3 rounded-xl text-xs border ${
                  contactStatus.ok
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-rose-50 border-rose-200 text-rose-800"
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
                  placeholder="Your full name *"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#6D28D9]"
                />
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Business email *"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#6D28D9]"
                />
              </div>
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="WhatsApp / Phone number (optional)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#6D28D9]"
              />
              <textarea
                rows={3}
                required
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                placeholder="Tell us what you sell and the countries you plan to ship to *"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#6D28D9]"
              />
              <button
                type="submit"
                disabled={contactSubmitting}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {contactSubmitting ? "Sending..." : "Submit Demo Request"}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 12. DARK ARCHITECTURAL FOOTER MATCHING REFERENCE                     */}
      {/* ================================================================== */}
      <footer className="bg-[#12131A] text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-2 sm:grid-cols-5 gap-8 text-xs">
          <div className="col-span-2 sm:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#6D28D9] text-white flex items-center justify-center">
                <IconStoreBag className="w-4 h-4" />
              </span>
              <span className="font-swiss-display font-extrabold text-base text-white">
                TheEcomBuddy.
              </span>
            </div>
            <p className="text-slate-300 leading-relaxed max-w-xs">
              Build, customize, and launch your online storefront from a simple prompt — and import products from Instagram to grow worldwide.
            </p>
          </div>

          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-white">Product</div>
            <div className="space-y-2">
              <div><a href="#prompt-studio" className="hover:text-white transition-colors">Platform</a></div>
              <div><a href="#features" className="hover:text-white transition-colors">Features</a></div>
              <div><a href="#templates" className="hover:text-white transition-colors">Templates</a></div>
              <div><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-white">Resources</div>
            <div className="space-y-2">
              <div><Link href="/" className="hover:text-white transition-colors">Live Flagship Store</Link></div>
              <div><a href="/google-feed.xml?country=US" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">Google Shopping XML</a></div>
              <div><Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></div>
              <div><Link href="/terms-and-conditions" className="hover:text-white transition-colors">Terms of Service</Link></div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-white">Contact</div>
            <div className="space-y-2">
              <div><a href="#contact" className="hover:text-white transition-colors">Book Onboarding Call</a></div>
              <div><span className="text-slate-300">care@theecombuddy.in</span></div>
              <div><span className="text-slate-300">+91 98765 12345</span></div>
              <div><a href={`${MERCHANT_CONSOLE_URL}/login`} target="_blank" rel="noreferrer" className="hover:text-white transition-colors">Merchant Sign In</a></div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-300">
          <div>
            &copy; 2026 <strong className="text-white">TheEcomBuddy</strong>. All rights reserved.
          </div>
          <span className="font-mono text-slate-300">0% Platform Commission &bull; 5 Currencies</span>
        </div>
      </footer>
    </div>
  );
}
