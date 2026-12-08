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
  };
  editorialStory: {
    headline: string;
    paragraph: string;
  };
  colors: Record<string, any>;
  typography: {
    displayFont: string;
    bodyFont: string;
  };
  styling: Record<string, any>;
  customProducts: BlueprintProduct[];
}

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
  const [workspaceTab, setWorkspaceTab] = useState<"preview" | "analytics" | "pricing">("analytics");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [heroPromptInput, setHeroPromptInput] = useState("");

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
          editorialStory: generatedBlueprint.editorialStory,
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

                {/* Crisp Storefront Banner */}
                <div className="grid grid-cols-12 items-stretch bg-[#FAF9F6]">
                  <div className="col-span-6 p-5 flex flex-col justify-center space-y-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                      {generatedBlueprint.presetName}
                    </span>
                    <h3 className="text-xl font-swiss-display font-black leading-tight text-neutral-950">
                      {generatedBlueprint.heroSlide.heading}
                    </h3>
                    <p className="text-xs text-neutral-600 line-clamp-2">
                      {generatedBlueprint.tagline}
                    </p>
                    <button
                      type="button"
                      onClick={() => scrollToSection("store-builder")}
                      className="w-fit px-3.5 py-1.5 rounded-lg bg-[#0066FF] text-white text-xs font-semibold hover:bg-[#0052CC] transition-colors"
                    >
                      Launch Live &rarr;
                    </button>
                  </div>
                  <div className="col-span-6 aspect-[4/3] overflow-hidden bg-neutral-100">
                    <img
                      src={generatedBlueprint.heroSlide.desktopImageUrl}
                      alt={generatedBlueprint.heroSlide.heading}
                      className="w-full h-full object-cover object-center"
                    />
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
      {/* 5. INTERACTIVE PROMPT WORKSPACE + CONVERSATIONAL REFINER */}
      {/* ================================================================== */}
      <section id="prompt-studio" className="py-16 sm:py-24 px-5 sm:px-8 bg-[#FAFAFA] border-y border-neutral-200/80">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0066FF]">
              Zero-Code Prompt Storefront Studio
            </span>

            <h2 className="text-3xl sm:text-4xl font-swiss-display font-black text-neutral-950 leading-[1.05]">
              Describe what you sell. Customize every country price.
            </h2>

            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              Type a plain description and optional Instagram handle. Preview your design palette, set Manual Country Export Rates for India or foreign buyers, or refine colors by chat.
            </p>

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
                  className="px-3 py-1.5 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-950 hover:text-white text-xs font-medium text-neutral-700 transition-colors"
                >
                  {starter.label}
                </button>
              ))}
            </div>

            {promptError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {promptError}
              </div>
            )}

            <div className="bg-white border border-neutral-200 rounded-2xl p-4 space-y-3 shadow-xs">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  What do you sell &amp; where do you ship?
                </label>
                <textarea
                  rows={2}
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="e.g. I sell handmade silver jhumkas from Kochi across India, Dubai, and UK"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-neutral-50 focus:bg-white text-sm text-neutral-950 focus:outline-none focus:border-[#0066FF]"
                />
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
                    placeholder="@yourpage"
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

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={promptLoading}
                  onClick={() => handleDraftBlueprint()}
                  className="px-5 py-2.5 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-semibold transition-all inline-flex items-center gap-2 disabled:opacity-60 active:scale-95"
                >
                  {promptLoading ? (
                    <>
                      <IconLoader2 className="w-3.5 h-3.5 animate-spin" /> Generating...
                    </>
                  ) : (
                    <>
                      Draft Storefront Blueprint <IconArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
                {generatedBlueprint && (
                  <button
                    type="button"
                    onClick={() => scrollToSection("store-builder")}
                    className="px-4 py-2.5 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold transition-colors"
                  >
                    Publish Live Now &rarr;
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Workspace Studio Card */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl overflow-hidden border border-neutral-200 bg-white shadow-xl">
              <div className="px-4 py-2.5 bg-neutral-50 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3 text-xs font-semibold text-neutral-700">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                  </div>
                  <span className="font-bold text-neutral-950 truncate max-w-[160px]">
                    {generatedBlueprint ? generatedBlueprint.storeName : "Merchant Console"}
                  </span>
                </div>
                <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-neutral-200 text-[11px] font-semibold">
                  {(
                    [
                      { id: "analytics", label: "Store Overview" },
                      { id: "preview", label: "Prompt Blueprint" },
                      { id: "pricing", label: "Manual Country Rates" },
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

              <div className="p-6 min-h-[380px] bg-white">
                {workspaceTab === "analytics" && (
                  <div key="tab-analytics" className="space-y-4 animate-panel-reveal">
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

                    <div className="rounded-xl border border-neutral-200 divide-y divide-neutral-100 text-xs">
                      <div className="px-4 py-2.5 flex items-center justify-between">
                        <span className="font-mono font-semibold text-neutral-900">#TEB-1048</span>
                        <span className="text-neutral-500">Dubai (AED)</span>
                        <span className="font-mono font-bold text-neutral-900">AED 169</span>
                        <span className="px-2 py-0.5 rounded bg-[#D7FBE6] text-[#065F3A] font-semibold text-[10px]">
                          AWB Dispatched
                        </span>
                      </div>
                      <div className="px-4 py-2.5 flex items-center justify-between">
                        <span className="font-mono font-semibold text-neutral-900">#TEB-1047</span>
                        <span className="text-neutral-500">Kochi (INR)</span>
                        <span className="font-mono font-bold text-neutral-900">₹2,499</span>
                        <span className="px-2 py-0.5 rounded bg-[#DCE8FF] text-[#14429E] font-semibold text-[10px]">
                          Razorpay Settled
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {workspaceTab === "preview" && (
                  <div key="tab-preview" className="space-y-4 animate-panel-reveal">
                    {generatedBlueprint ? (
                      <>
                        <div className="rounded-xl border border-neutral-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-neutral-50">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <img
                              src={generatedBlueprint.heroSlide.desktopImageUrl}
                              alt={generatedBlueprint.storeName}
                              className="w-16 h-12 rounded-lg object-cover border border-neutral-200 shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-swiss-display font-black text-neutral-950 truncate">
                                  {generatedBlueprint.storeName}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-neutral-200 text-neutral-800 text-[10px] font-semibold">
                                  {generatedBlueprint.presetName}
                                </span>
                              </div>
                              <div className="text-xs font-mono text-neutral-500 mt-0.5 truncate">
                                /s/{effectiveSlug || generatedBlueprint.slug}
                                {generatedBlueprint.instagramHandle
                                  ? ` • ${generatedBlueprint.instagramHandle}`
                                  : ""}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setWorkspaceTab("pricing")}
                            className="px-3.5 py-2 rounded-lg bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 shrink-0"
                          >
                            Edit Country Rates &rarr;
                          </button>
                        </div>

                        <div className="rounded-xl border border-neutral-200 divide-y divide-neutral-100">
                          {blueprintProducts.map((item) => (
                            <div
                              key={item.title}
                              className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <img
                                  src={item.thumbnail}
                                  alt={item.title}
                                  className="w-11 h-11 rounded-lg object-cover border border-neutral-200 shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-neutral-950">{item.title}</div>
                                  <div className="text-[11px] text-neutral-500">
                                    {item.optionTitle}: {item.optionValues.join(" / ")}
                                  </div>
                                </div>
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] shrink-0">
                                <span className="px-2 py-1 rounded bg-neutral-100 text-neutral-900 whitespace-nowrap">
                                  IN ₹{item.prices.inr}
                                </span>
                                <span className="px-2 py-1 rounded bg-neutral-100 text-neutral-900 whitespace-nowrap">
                                  US ${item.prices.usd}
                                </span>
                                <span className="px-2 py-1 rounded bg-neutral-100 text-neutral-900 whitespace-nowrap">
                                  AE AED {item.prices.aed}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Conversational Chat Editor */}
                        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold text-neutral-900">
                              Chat Refine Storefront
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {[
                                { label: "Dark Emerald Theme", cmd: "Make theme dark emerald" },
                                { label: "US +20% Export", cmd: "Increase US and Dubai prices by 20%" },
                                { label: "Gold Accent", cmd: "Use royal gold accent" },
                              ].map((chip) => (
                                <button
                                  key={chip.label}
                                  type="button"
                                  disabled={promptLoading}
                                  onClick={() => handleRefineBlueprint(chip.cmd)}
                                  className="px-2.5 py-0.5 rounded-md bg-white border border-neutral-200 hover:border-neutral-950 text-[10.5px] font-semibold text-neutral-700 transition-colors"
                                >
                                  {chip.label}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={refineInput}
                              onChange={(e) => setRefineInput(e.target.value)}
                              placeholder="e.g. Make dark green, raise Dubai price 15%, rename to Kochi Loom..."
                              className="flex-1 px-3 py-2 rounded-lg border border-neutral-200 bg-white text-xs focus:outline-none focus:border-[#0066FF]"
                            />
                            <button
                              type="button"
                              disabled={promptLoading || !refineInput.trim()}
                              onClick={() => handleRefineBlueprint()}
                              className="px-4 py-2 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-semibold disabled:opacity-50"
                            >
                              Apply
                            </button>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="p-8 text-center rounded-xl border border-dashed border-neutral-300 space-y-3">
                        <div className="text-sm font-bold text-neutral-900">
                          Ready when you type a prompt
                        </div>
                        <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                          Pick a starter tag on the left or describe your store to inspect tailored products and regional export rates.
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            handleDraftBlueprint({
                              prompt: PROMPT_STARTERS[0].prompt,
                              ig: PROMPT_STARTERS[0].ig,
                              buffer: PROMPT_STARTERS[0].buffer,
                            })
                          }
                          className="px-5 py-2 rounded-lg bg-[#0066FF] text-white text-xs font-semibold hover:bg-[#0052CC]"
                        >
                          Load Silver Jewellery Example
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {workspaceTab === "pricing" && (
                  <div key="tab-pricing" className="space-y-3 animate-panel-reveal">
                    <div>
                      <h3 className="text-xs font-bold text-neutral-950 uppercase tracking-wider">
                        Manual Foreign Country Pricing Matrix
                      </h3>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Override India (INR) or international buyer prices (USA USD, UAE AED, UK GBP, EU EUR).
                      </p>
                    </div>
                    {blueprintProducts.length > 0 ? (
                      <div className="overflow-x-auto rounded-xl border border-neutral-200">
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
                              <tr key={bpProd.title}>
                                <td className="py-2.5 px-3 font-semibold text-neutral-950 max-w-[150px] truncate">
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
                        Draft a Prompt Blueprint first to edit per-country prices live before provisioning, or customize any SKU rate inside Merchant Console &rarr; Global Selling anytime.
                      </div>
                    )}
                  </div>
                )}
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
