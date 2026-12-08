"use client";

import React, { useState, useMemo } from "react";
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
const IconBagBrand = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
);
const IconSpark = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v3" /><path d="M12 18v3" /><path d="m4.93 4.93 2.12 2.12" /><path d="m16.95 16.95 2.12 2.12" /><path d="M3 12h3" /><path d="M18 12h3" /><path d="m4.93 19.07 2.12-2.12" /><path d="m16.95 7.05 2.12-2.12" /></svg>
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
    tagline: "Launch a prompt-built storefront with Razorpay, COD, and automatic Geo-IP currency support.",
    monthly_price_inr: 999,
    monthly_price_usd: 19,
    product_limit: 25,
    custom_domain_allowed: false,
    features: [
      "Instant /s/<slug> & branded subdomain URL",
      "Up to 25 products & unlimited SKU variants",
      "Manual per-country pricing (INR, USD, AED, GBP, EUR)",
      "Direct Razorpay UPI, Cards & COD checkout",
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
      "Resend transactional emails & WhatsApp order alerts",
      "Reviews, discount coupons & 7 legal policy pages",
      "0% platform transaction fee",
    ],
  },
  {
    id: "scale",
    name: "Scale",
    tagline: "Unlimited catalog throughput with priority export onboarding and multi-market reporting.",
    monthly_price_inr: 5999,
    monthly_price_usd: 99,
    product_limit: 100000,
    custom_domain_allowed: true,
    features: [
      "Unlimited products & edge-cached storefront capacity",
      "Custom domain + priority DNS routing",
      "All payment, shipping & messaging integrations",
      "Multi-currency analytics & open CSV ledger exports",
      "Dedicated onboarding specialist",
    ],
  },
];

const STOREFRONT_FAMILIES = [
  {
    id: "atelier_fashion",
    label: "Atelier Fashion",
    title: "New Season Collection",
    category: "Boutique & Handloom",
    badge: "Bestseller Showcase",
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1200&q=85",
    samplePrompt: "I sell organic linen shirts and boutique apparel across India, UAE and Europe.",
  },
  {
    id: "luxe_jewel",
    label: "Luxe Jewellery",
    title: "Handcrafted Silver & Gold",
    category: "Jewellery & Fragrance",
    badge: "Editorial Noir",
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=85",
    samplePrompt: "I sell handmade sterling silver jhumkas and pearl necklaces in Kochi for India & Dubai buyers.",
  },
  {
    id: "volt_tech",
    label: "Studio Electronics",
    title: "Reference Acoustic Gear",
    category: "Tech & Audio",
    badge: "Dark Split Stage",
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=85",
    samplePrompt: "I sell wireless noise-cancelling headphones and desk tech accessories.",
  },
  {
    id: "pure_botanica",
    label: "Clean Skincare",
    title: "Cold-Pressed Botanicals",
    category: "Beauty & Wellness",
    badge: "Minimal Studio Grid",
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1200&q=85",
    samplePrompt: "I sell kumkumadi saffron facial oil and natural skincare serums globally.",
  },
  {
    id: "harvest_market",
    label: "Bakery & Home",
    title: "Small-Batch Craft & Bakes",
    category: "Gourmet & Living",
    badge: "Warm Ceramic Accent",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=85",
    samplePrompt: "I run an artisan brownie bakery and copper homeware studio.",
  },
];

const FEATURE_CARDS = [
  {
    title: "Product & Variant Matrix",
    body: "Organize sizes, finishes, custom images, stock levels, and instant SKUs cleanly without messy spreadsheets.",
    gradient: "from-violet-50/90 via-purple-50/70 to-white",
    border: "border-violet-100",
    iconBg: "bg-violet-100 text-violet-700",
    thumb: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=400&q=80",
  },
  {
    title: "Manual Country Export Rates",
    body: "Set exact custom rates for India (INR), USA (USD), UAE (AED), UK (GBP), and Europe (EUR) per variant—zero blind FX markups.",
    gradient: "from-amber-50/90 via-orange-50/60 to-white",
    border: "border-amber-100",
    iconBg: "bg-amber-100 text-amber-700",
    thumb: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=400&q=80",
  },
  {
    title: "Order & Courier Dispatch",
    body: "Manage COD approvals, Razorpay payouts, Shiprocket & Delhivery AWBs, and live customer tracking inside one dashboard.",
    gradient: "from-emerald-50/90 via-teal-50/60 to-white",
    border: "border-emerald-100",
    iconBg: "bg-emerald-100 text-emerald-700",
    thumb: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=400&q=80",
  },
  {
    title: "100% Direct Customer Ownership",
    body: "Never lose shopper emails or pricing authority to closed search-checkout gatekeepers. Every customer stays in your first-party list.",
    gradient: "from-sky-50/90 via-blue-50/60 to-white",
    border: "border-sky-100",
    iconBg: "bg-sky-100 text-sky-700",
    thumb: "https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=400&q=80",
  },
  {
    title: "Discounts, Reviews & Instagram Links",
    body: "Create flash coupon codes, collect moderated buyer reviews, and turn Instagram profile clicks directly into completed checkouts.",
    gradient: "from-rose-50/90 via-pink-50/60 to-white",
    border: "border-rose-100",
    iconBg: "bg-rose-100 text-rose-700",
    thumb: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=400&q=80",
  },
  {
    title: "SEO-Ready Architecture & SSL",
    body: "Sub-second SSR storefronts with structured schema, custom domains, automated SSL, and clean open CSV data exports anytime.",
    gradient: "from-lime-50/80 via-emerald-50/50 to-white",
    border: "border-emerald-100",
    iconBg: "bg-teal-100 text-teal-700",
    thumb: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=400&q=80",
  },
];

const COMPARISON_ROWS = [
  {
    feature: "Platform Fee / Commission",
    other: "2%–5% per transaction + App Add-ons",
    ours: "0% Commission (Direct Bank Payout)",
  },
  {
    feature: "Manual Country Pricing",
    other: "Locked to Expensive Tiers / Auto FX",
    ours: "Exact INR, USD, AED, GBP, EUR Per SKU",
  },
  {
    feature: "Zero-Code Prompt Builder",
    other: "Manual Setup / Developer Needed",
    ours: "1-Sentence Prompt Storefront Studio",
  },
  {
    feature: "Checkout & Customer Data",
    other: "Routed via Intermediary Gateways",
    ours: "100% First-Party Customer Ownership",
  },
  {
    feature: "Couriers, Email & WhatsApp",
    other: "Requires Paid Monthly Plugins",
    ours: "Built-In Shiprocket, Delhivery & WhatsApp",
  },
  {
    feature: "Open Data Portability",
    other: "Restricted Ecosystem Lock-In",
    ours: "Full Open CSV Export Anytime",
  },
];

const COMMON_QUESTIONS = [
  {
    q: "Do I need any coding or design skills to build my store?",
    a: "None at all. Just type one sentence describing what you sell—like 'handmade silver jewellery sold on Instagram in Kochi'—and our Prompt Studio builds your storefront design, sample items, and international pricing automatically.",
  },
  {
    q: "Can I set completely different prices manually for USA, Dubai, UK & Europe?",
    a: "Yes. Every product variant allows setting independent manual amounts in INR (India), USD (USA/Global), AED (UAE/GCC), GBP (UK), and EUR (Europe), with exact 2-decimal precision.",
  },
  {
    q: "How is this different from closed search & chat-checkout platforms?",
    a: "Closed search-checkout programs keep shoppers inside intermediary layers and limit first-party telemetry. With The Ecom Buddy, visitors shop directly on your store URL, emails/WhatsApp opt-ins stay 100% yours, and you keep full pricing freedom.",
  },
  {
    q: "Which payment gateways and shipping partners work out of the box?",
    a: "Razorpay (UPI, Cards, NetBanking, International Cards) and Cash on Delivery (India) are ready natively alongside Shiprocket and Delhivery automated AWB tracking.",
  },
  {
    q: "Can I connect my existing custom domain like shop.mybrand.com?",
    a: "Yes. Start immediately on your hosted /s/<slug> URL and link any custom domain directly inside Merchant Console -> Billing & Domains via one CNAME record with automatic SSL.",
  },
  {
    q: "Are there any per-order transaction fees or hidden charges?",
    a: "Never. We charge 0% commission on your orders. Your Razorpay payouts settle straight to your linked bank account.",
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

  // Interactive Showcase & UI State
  const [activeFamilyIdx, setActiveFamilyIdx] = useState(0);
  const [workspaceTab, setWorkspaceTab] = useState<"preview" | "analytics" | "pricing">("analytics");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [heroPromptInput, setHeroPromptInput] = useState("");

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

  // Contact / Demo Inquiry Form State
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

  // Dynamic values reflected in Hero Laptop + Mobile Mockup
  const heroStoreTitle = generatedBlueprint?.storeName || "The Ecom Buddy Flagship";
  const heroHeadingText = generatedBlueprint?.heroSlide.heading || "New Season Collection";
  const heroImg =
    generatedBlueprint?.heroSlide.desktopImageUrl ||
    "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=85";

  return (
    <div
      className="min-h-screen bg-[#FAFAFC] text-slate-900 selection:bg-violet-600 selection:text-white antialiased"
      data-initial-section={initialSection}
    >
      {/* ================================================================== */}
      {/* 1. CLEAN LIGHT NAVBAR WITH VIOLET SQUIRCLE MARK */}
      {/* ================================================================== */}
      <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          <Link href="/saas" className="flex items-center gap-2.5 shrink-0">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center shadow-xs">
              <IconBagBrand className="w-4 h-4" />
            </span>
            <span className="font-bold tracking-tight text-lg text-slate-950">
              The Ecom Buddy
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#prompt-studio" className="hover:text-slate-950 transition-colors">
              Prompt Builder
            </a>
            <a href="#features" className="hover:text-slate-950 transition-colors">
              Features
            </a>
            <a href="#storefronts" className="hover:text-slate-950 transition-colors">
              Storefronts
            </a>
            <a href="#ownership" className="hover:text-slate-950 transition-colors">
              Ownership
            </a>
            <a href="#how-it-works" className="hover:text-slate-950 transition-colors">
              How It Works
            </a>
            <a href="#pricing" className="hover:text-slate-950 transition-colors">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              className="hidden sm:inline-block text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors"
            >
              View Demo
            </Link>
            <a
              href={`${MERCHANT_CONSOLE_URL}/login`}
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-block text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors"
            >
              Console
            </a>
            <button
              type="button"
              onClick={() => scrollToSection("store-builder")}
              className="px-5 py-2.5 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs"
            >
              Build Store Free
            </button>
          </div>
        </div>
      </header>

      {/* ================================================================== */}
      {/* 2. HERO WITH PASTEL WASH + BEGINNER PROMPT BAR + LAPTOP/PHONE MOCKUP */}
      {/* ================================================================== */}
      <section className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-20 px-5 sm:px-8 border-b border-slate-200/70 bg-gradient-to-b from-white via-[#FAF8FF] to-[#FAFAFC]">
        {/* Soft Ambient Pastel Glows (matching reference composition) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 w-[560px] h-[560px] rounded-full bg-gradient-to-br from-violet-200/50 via-fuchsia-100/40 to-amber-100/45 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 w-[420px] h-[420px] rounded-full bg-gradient-to-tr from-sky-100/50 to-purple-100/40 blur-3xl"
        />

        <div className="max-w-7xl mx-auto relative grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Hero Copy + No-Code Prompt Input Box */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-50 border border-violet-200/80 text-violet-700 text-xs font-semibold">
              <IconSpark className="w-3.5 h-3.5" />
              No-Code Prompt Storefront OS
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-[54px] font-bold tracking-[-0.03em] leading-[1.08] text-slate-950">
              A Complete <span className="whitespace-nowrap">E&#8209;Commerce</span> Store Built From{" "}
              <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-500 bg-clip-text text-transparent">
                Your Prompt.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Anyone can launch a complete store without coding—just describe what you sell or link
              your Instagram. Get tailored design themes, manual foreign country pricing (INR, USD,
              AED, GBP, EUR), Razorpay &amp; COD checkout, and full data ownership.
            </p>

            {/* Elevated Instant Prompt Bar for Ordinary Users / Beginners */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg shadow-violet-950/5 p-3 space-y-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleDraftBlueprint({
                    prompt: heroPromptInput || PROMPT_STARTERS[0].prompt,
                    ig: "",
                  });
                }}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="text"
                  value={heroPromptInput}
                  onChange={(e) => setHeroPromptInput(e.target.value)}
                  placeholder="Describe what you sell (e.g. Silver jewellery in Kochi shipped to India & Dubai)..."
                  className="flex-1 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-violet-500 transition-colors"
                />
                <button
                  type="submit"
                  disabled={promptLoading}
                  className="px-6 py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 shrink-0 disabled:opacity-60"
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

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="text-[11px] font-medium text-slate-400 mr-1">Try 1-click prompt:</span>
                {PROMPT_STARTERS.slice(0, 4).map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    disabled={promptLoading}
                    onClick={() =>
                      handleDraftBlueprint({ prompt: s.prompt, ig: s.ig, buffer: s.buffer })
                    }
                    className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-violet-600 hover:text-white text-[11px] font-medium text-slate-700 transition-colors"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {generatedBlueprint ? (
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-900">
                <span>
                  Preview generated for <strong>{generatedBlueprint.storeName}</strong> ({generatedBlueprint.presetName})
                </span>
                <button
                  type="button"
                  onClick={() => scrollToSection("prompt-studio")}
                  className="font-semibold underline underline-offset-4 text-emerald-950 hover:text-emerald-700"
                >
                  Customize prices &amp; launch &rarr;
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => scrollToSection("prompt-studio")}
                  className="px-6 py-3 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2"
                >
                  Open Full Prompt Studio <IconArrowRight className="w-4 h-4" />
                </button>
                <Link
                  href="/"
                  className="px-6 py-3 rounded-full bg-white border border-slate-200 hover:border-slate-300 text-slate-800 text-sm font-semibold transition-colors shadow-2xs"
                >
                  View Live Demo
                </Link>
              </div>
            )}
          </div>

          {/* Right Hero Stage: Studio MacBook Pro Unibody + Tall iPhone 16 Pro Titanium */}
          <div className="lg:col-span-6 relative pb-8 sm:pb-6 sm:pr-4">
            {/* MacBook Pro Lid Frame */}
            <div className="relative">
              <div className="bg-[#0E1015] rounded-t-[18px] p-[8px] pb-[10px] shadow-[0_32px_70px_-15px_rgba(15,23,42,0.28)] ring-1 ring-slate-900/15">
                {/* Centered Hardware Camera Notch + Address Strip */}
                <div className="flex items-center justify-between px-3 pb-1.5 text-[10px] text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#FF5F57]" />
                    <span className="w-2 h-2 rounded-full bg-[#FEBC2E]" />
                    <span className="w-2 h-2 rounded-full bg-[#28C840]" />
                  </div>
                  <div className="px-3 py-0.5 rounded-full bg-slate-800/80 border border-slate-700/60 font-mono text-[9.5px] text-slate-200 truncate max-w-[200px]">
                    {generatedBlueprint ? `/s/${generatedBlueprint.slug}` : "shop.yourbrand.com"}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[9.5px] text-emerald-400 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    SSL Active
                  </span>
                </div>

                {/* Inner Retina Browser Storefront Canvas */}
                <div className="bg-white rounded-[10px] overflow-hidden text-slate-900">
                  {/* Editorial Boutique Navbar inside MacBook */}
                  <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between text-[11px] bg-white">
                    <span className="font-bold tracking-tight text-slate-950 truncate max-w-[160px]">
                      {heroStoreTitle}
                    </span>
                    <div className="flex items-center gap-3.5 text-slate-500">
                      <span className="hidden sm:inline">Catalog</span>
                      <span className="hidden sm:inline">Lookbook</span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 font-semibold text-[10px]">
                        {generatedBlueprint?.targetsForeign ? "USD / AED" : "INR ₹"}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-950">
                        <IconBagBrand className="w-3 h-3" /> 2
                      </span>
                    </div>
                  </div>

                  {/* Boutique Editorial Split Banner */}
                  <div className="grid grid-cols-12 items-stretch bg-[#F7F6F3]">
                    <div className="col-span-6 p-4 sm:p-5 flex flex-col justify-center space-y-2.5">
                      <span className="inline-block w-fit text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-violet-100/90 text-violet-800">
                        {generatedBlueprint?.presetName || "Atelier Edition"}
                      </span>
                      <h3 className="text-sm sm:text-lg font-bold leading-snug tracking-tight text-slate-950">
                        {heroHeadingText}
                      </h3>
                      <p className="text-[10.5px] text-slate-500 leading-relaxed line-clamp-2">
                        {generatedBlueprint?.tagline || "Handcrafted capsules with localized pricing & express courier delivery."}
                      </p>
                      <span className="inline-flex items-center gap-1.5 w-fit px-3 py-1.5 rounded-md bg-slate-950 text-white text-[10px] font-semibold">
                        Shop Collection &rarr;
                      </span>
                    </div>
                    <div className="col-span-6 aspect-[16/11] overflow-hidden bg-slate-200">
                      <img
                        src={heroImg}
                        alt={heroHeadingText}
                        className="w-full h-full object-cover object-center transition-all duration-500"
                      />
                    </div>
                  </div>

                  {/* Clean Aligned 2-Col Featured Product Strip (reserves clean right corridor for iPhone without empty orphan grid gaps!) */}
                  <div className="p-3 sm:pr-[168px] grid grid-cols-2 gap-2.5 bg-white border-t border-slate-100">
                    {(generatedBlueprint?.customProducts || [
                      {
                        title: "Organic Linen Overshirt",
                        optionTitle: "Sizes",
                        optionValues: ["S", "M", "L", "XL"],
                        thumbnail: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=400&q=80",
                        prices: { inr: 2499, usd: 34 },
                      },
                      {
                        title: "925 Silver Jhumka",
                        optionTitle: "Finish",
                        optionValues: ["Oxidised", "Gold"],
                        thumbnail: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=400&q=80",
                        prices: { inr: 1899, usd: 28 },
                      },
                    ]).slice(0, 2).map((p: any, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2.5 rounded-xl bg-slate-50/90 border border-slate-100 p-2 hover:border-slate-200 transition-colors"
                      >
                        <img
                          src={p.thumbnail}
                          alt={p.title}
                          className="w-14 h-14 rounded-lg object-cover shrink-0 bg-white"
                        />
                        <div className="min-w-0 space-y-0.5">
                          <div className="text-[10.5px] font-bold text-slate-900 leading-tight line-clamp-1">
                            {p.title}
                          </div>
                          <div className="text-[9px] text-slate-400">
                            {p.optionValues?.length ? `${p.optionValues.length} options` : "Ready to ship"}
                          </div>
                          <div className="text-[10px] font-mono font-semibold text-slate-800 whitespace-nowrap">
                            ₹{p.prices?.inr?.toLocaleString?.("en-IN") || p.prices?.inr} &bull; ${p.prices?.usd}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Silver Anodized Aluminum Unibody Laptop Deck Lip */}
              <div className="relative mx-[-10px] sm:mx-[-16px] h-3.5 bg-gradient-to-b from-[#E5E7EB] via-[#CFD5DF] to-[#9CA3AF] rounded-b-xl shadow-md flex justify-center">
                <div className="w-20 h-1.5 bg-[#94A3B8]/80 rounded-b-md" />
              </div>
            </div>

            {/* Overlapping Tall Titanium iPhone Frame */}
            <div className="hidden sm:block absolute -bottom-2 -right-1 w-[184px] rounded-[30px] p-[5px] bg-gradient-to-b from-[#2E323D] via-[#171920] to-[#0A0B0E] shadow-[0_28px_60px_-10px_rgba(15,23,42,0.45)] ring-1 ring-white/25">
              <div className="bg-white rounded-[25px] overflow-hidden pt-2 pb-1.5 px-2.5 space-y-2">
                {/* Hardware Dynamic Island */}
                <div className="w-12 h-3 rounded-full bg-slate-950 mx-auto flex items-center justify-end pr-1">
                  <span className="w-1 h-1 rounded-full bg-indigo-950 ring-1 ring-slate-700" />
                </div>

                <div className="flex items-center justify-between pt-0.5 text-[9.5px]">
                  <span className="font-bold text-slate-950">Merchant App</span>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200/70">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Live
                  </span>
                </div>

                {/* Net Settlement KPI Block */}
                <div className="bg-gradient-to-br from-emerald-50/90 via-teal-50/50 to-white border border-emerald-200/70 rounded-xl p-2 space-y-1">
                  <div className="text-[8.5px] font-medium text-slate-500">Direct Payout (0% Fee)</div>
                  <div className="text-[15px] font-bold tracking-tight text-slate-950 font-mono">
                    ₹84,250
                  </div>
                  <div className="flex items-center justify-between text-[8.5px]">
                    <span className="font-semibold text-emerald-700">+12.4% wk</span>
                    <span className="text-slate-400">Razorpay + COD</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[9.5px]">
                  <div className="bg-slate-50 rounded-lg p-1.5 border border-slate-100">
                    <div className="text-[8px] text-slate-400">Orders</div>
                    <div className="font-bold text-slate-950">248</div>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-1.5 border border-slate-100">
                    <div className="text-[8px] text-slate-400">Currencies</div>
                    <div className="font-bold text-violet-700">5 Active</div>
                  </div>
                </div>

                {/* Live Fulfillment Event Row */}
                <div className="rounded-lg bg-slate-950 text-white px-2 py-1.5 flex items-center justify-between text-[8.5px]">
                  <div>
                    <div className="font-semibold">#1048 &bull; Dubai</div>
                    <div className="text-slate-400">AED 169 Paid</div>
                  </div>
                  <span className="px-1.5 py-0.5 rounded bg-violet-500/30 text-violet-200 font-semibold">
                    AWB Ready
                  </span>
                </div>

                {/* iOS Home Indicator */}
                <div className="w-12 h-1 rounded-full bg-slate-300 mx-auto pt-0.5" />
              </div>
            </div>
          </div>
        </div>

        {/* 3-Column Benefit Strip under Hero (matching exact mockup icons + copy layout) */}
        <div className="max-w-6xl mx-auto mt-14 pt-8 border-t border-slate-200/80 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center shrink-0">
              <IconSpark className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-950">Simple Prompt-to-Website</h3>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                No coding or complex setup—describe what you sell and get a launch-ready store.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <IconBagBrand className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-950">100% Store &amp; Buyer Ownership</h3>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                Zero closed gatekeeper interception—your domain, customers, and margins stay yours.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
              <IconCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-950">Manual Foreign Country Pricing</h3>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                Control India (INR) and international (USD, AED, GBP, EUR) prices on every item.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 3. ZERO-CODE PROMPT STUDIO & LIVE WORKSPACE CARD ("Meet your workspace") */}
      {/* ================================================================== */}
      <section id="prompt-studio" className="py-18 sm:py-24 px-5 sm:px-8 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Interactive Prompt Studio Controls */}
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-100">
              Zero-Code Prompt Storefront Studio
            </span>

            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 leading-[1.12]">
              Meet your no-code storefront builder &amp; workspace.
            </h2>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Even if you only sell on Instagram today, type one simple description below. We pair
              a fitting storefront theme with tailored starter products and manual export prices you
              can customize directly.
            </p>

            {/* Starter Quick Chips */}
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
                  className="px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-violet-600 hover:text-white hover:border-violet-600 text-xs font-medium text-slate-700 transition-colors"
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

            <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  What do you sell &amp; where do you ship?
                </label>
                <textarea
                  rows={2}
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="e.g. I sell handmade silver jhumkas from Kochi across India, Dubai, and UK"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-950 focus:outline-none focus:border-violet-600"
                />
              </div>

              <div className="grid grid-cols-12 gap-2.5 items-end">
                <div className="col-span-7">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Instagram Handle (Optional)
                  </label>
                  <input
                    type="text"
                    value={igHandleInput}
                    onChange={(e) => setIgHandleInput(e.target.value)}
                    placeholder="@yourpage"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono focus:outline-none focus:border-violet-600"
                  />
                </div>
                <div className="col-span-5">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Export Shipping +%
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={exportBufferPct}
                    onChange={(e) => setExportBufferPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono focus:outline-none focus:border-violet-600"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={promptLoading}
                  onClick={() => handleDraftBlueprint()}
                  className="px-5 py-2.5 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold transition-colors inline-flex items-center gap-2 disabled:opacity-60"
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
                    className="px-4 py-2.5 rounded-full bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold transition-colors"
                  >
                    Launch This Store Now &rarr;
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Workspace Mockup Card (exact dark sidebar + interactive dashboard tabs from mockup!) */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl overflow-hidden border border-slate-200/90 shadow-2xl shadow-violet-950/10 bg-white">
              {/* Top Authentic Browser Console Chrome */}
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3 text-xs font-semibold text-slate-700">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
                  </div>
                  <span className="text-slate-300">|</span>
                  <span className="font-semibold text-slate-900 truncate max-w-[160px]">
                    {generatedBlueprint ? generatedBlueprint.storeName : "Flagship Console"}
                  </span>
                </div>
                <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-slate-200 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setWorkspaceTab("analytics")}
                    className={`px-2.5 py-1 rounded-md transition-colors ${
                      workspaceTab === "analytics"
                        ? "bg-slate-950 text-white"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    Store Overview
                  </button>
                  <button
                    type="button"
                    onClick={() => setWorkspaceTab("preview")}
                    className={`px-2.5 py-1 rounded-md transition-colors ${
                      workspaceTab === "preview"
                        ? "bg-violet-600 text-white"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    Prompt Blueprint
                  </button>
                  <button
                    type="button"
                    onClick={() => setWorkspaceTab("pricing")}
                    className={`px-2.5 py-1 rounded-md transition-colors ${
                      workspaceTab === "pricing"
                        ? "bg-slate-950 text-white"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    Manual Country Rates
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-12">
                {/* Dark Slate Sidebar matching authentic production Merchant Console */}
                <div className="hidden sm:flex sm:col-span-3 bg-[#12141E] text-slate-400 p-4 flex-col justify-between text-xs min-h-[395px]">
                  <div className="space-y-5">
                    <div className="flex items-center gap-2 text-white font-semibold">
                      <span className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-xs">
                        <IconBagBrand className="w-3.5 h-3.5 text-white" />
                      </span>
                      Console
                    </div>
                    <div className="space-y-1">
                      {[
                        { label: "Overview", tab: "analytics" as const },
                        { label: "Prompt Builder", tab: "preview" as const },
                        { label: "Country Pricing", tab: "pricing" as const },
                        { label: "Orders & AWB", tab: "analytics" as const },
                        { label: "Customers", tab: "analytics" as const },
                        { label: "Visual Themes", tab: "preview" as const },
                      ].map((nav) => (
                        <button
                          key={nav.label}
                          type="button"
                          onClick={() => setWorkspaceTab(nav.tab)}
                          className={`w-full text-left px-2.5 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                            workspaceTab === nav.tab &&
                            (nav.label === "Overview" ||
                              nav.label === "Prompt Builder" ||
                              nav.label === "Country Pricing")
                              ? "bg-white/10 text-white font-semibold"
                              : "hover:text-white hover:bg-white/5"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              workspaceTab === nav.tab &&
                              (nav.label === "Overview" ||
                                nav.label === "Prompt Builder" ||
                                nav.label === "Country Pricing")
                                ? "bg-violet-400"
                                : "bg-slate-600"
                            }`}
                          />
                          {nav.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-800/80 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-violet-600/30 text-violet-200 text-[10px] font-bold flex items-center justify-center">
                      S
                    </span>
                    <div className="leading-tight">
                      <div className="text-[11px] text-slate-200 font-medium">Store Admin</div>
                      <div className="text-[9.5px] text-emerald-400">SSL Active</div>
                    </div>
                  </div>
                </div>

                {/* Dense Realistic Workspace Content Area */}
                <div className="col-span-12 sm:col-span-9 p-5 bg-[#FAFAFC]">
                  {workspaceTab === "analytics" && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-bold text-slate-950">Store Overview</h3>
                          <p className="text-[11px] text-slate-500">Multi-currency revenue &amp; direct settlement health</p>
                        </div>
                        <span className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-600">
                          Last 30 Days
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-50 to-white border border-emerald-100">
                          <div className="text-[10.5px] text-slate-500">Direct Payout</div>
                          <div className="text-lg font-bold text-slate-950 mt-0.5 font-mono">
                            ₹84,250
                          </div>
                          <div className="text-[10.5px] font-semibold text-emerald-700 mt-0.5">+12.4% &bull; 0% Fee</div>
                        </div>
                        <div className="p-3 rounded-xl bg-white border border-slate-200">
                          <div className="text-[10.5px] text-slate-500">Total Orders</div>
                          <div className="text-lg font-bold text-slate-950 mt-0.5 font-mono">
                            248
                          </div>
                          <div className="text-[10.5px] font-semibold text-emerald-600 mt-0.5">AWB Synced</div>
                        </div>
                        <div className="p-3 rounded-xl bg-white border border-slate-200">
                          <div className="text-[10.5px] text-slate-500">Customers</div>
                          <div className="text-lg font-bold text-slate-950 mt-0.5 font-mono">
                            182
                          </div>
                          <div className="text-[10.5px] font-semibold text-violet-700 mt-0.5">100% Owned</div>
                        </div>
                      </div>

                      {/* Sales Performance Chart with Subtle Gridlines */}
                      <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">Sales Performance</span>
                          <span className="text-[10.5px] font-mono text-violet-700 bg-violet-50 px-2 py-0.5 rounded">
                            Peak: ₹4,820/day
                          </span>
                        </div>
                        <svg viewBox="0 0 400 84" className="w-full h-24 overflow-visible">
                          <defs>
                            <linearGradient id="chartWash" x1="0" x2="0" y1="0" y2="1">
                              <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.22" />
                              <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <line x1="0" y1="20" x2="400" y2="20" stroke="#e2e8f0" strokeDasharray="3 3" strokeWidth="1" />
                          <line x1="0" y1="50" x2="400" y2="50" stroke="#e2e8f0" strokeDasharray="3 3" strokeWidth="1" />
                          <path
                            d="M 0 72 C 45 64, 75 34, 125 40 C 175 46, 205 60, 248 34 C 290 12, 338 18, 400 8 L 400 84 L 0 84 Z"
                            fill="url(#chartWash)"
                          />
                          <path
                            d="M 0 72 C 45 64, 75 34, 125 40 C 175 46, 205 60, 248 34 C 290 12, 338 18, 400 8"
                            fill="none"
                            stroke="#7c3aed"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                          />
                          <circle cx="248" cy="34" r="3.5" fill="#7c3aed" stroke="#ffffff" strokeWidth="2" />
                          <circle cx="400" cy="8" r="4" fill="#7c3aed" stroke="#ffffff" strokeWidth="2" />
                        </svg>
                      </div>

                      {/* Compact Recent Orders Table */}
                      <div className="rounded-xl bg-white border border-slate-200 divide-y divide-slate-100 text-[11px]">
                        <div className="px-3.5 py-2 flex items-center justify-between">
                          <span className="font-mono font-semibold text-slate-900">#TEB-1048</span>
                          <span className="text-slate-500">Dubai (AED)</span>
                          <span className="font-mono font-semibold text-slate-900">AED 169</span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[10px]">
                            AWB Dispatched
                          </span>
                        </div>
                        <div className="px-3.5 py-2 flex items-center justify-between">
                          <span className="font-mono font-semibold text-slate-900">#TEB-1047</span>
                          <span className="text-slate-500">Kochi (INR)</span>
                          <span className="font-mono font-semibold text-slate-900">₹2,499</span>
                          <span className="px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 font-semibold text-[10px]">
                            Razorpay Settled
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {workspaceTab === "preview" && (
                    <div className="space-y-3.5">
                      {generatedBlueprint ? (
                        <>
                          {/* Storefront Banner Header Card inside Console */}
                          <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5 min-w-0">
                              <img
                                src={generatedBlueprint.heroSlide.desktopImageUrl}
                                alt={generatedBlueprint.storeName}
                                className="w-16 h-12 rounded-lg object-cover border border-slate-100 shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-bold text-slate-950 truncate">
                                    {generatedBlueprint.storeName}
                                  </span>
                                  <span className="px-2 py-0.5 rounded bg-violet-50 text-violet-700 text-[10px] font-semibold">
                                    {generatedBlueprint.presetName}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5 truncate">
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
                              className="px-3 py-1.5 rounded-lg bg-slate-950 text-white text-[11px] font-semibold hover:bg-slate-800 shrink-0 self-start sm:self-center"
                            >
                              Adjust Country Rates &rarr;
                            </button>
                          </div>

                          {/* Crisp Populated Catalog Rows (zero wrapped currency strings!) */}
                          <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
                            <div className="px-4 py-2.5 flex items-center justify-between text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                              <span>Ready Starter Products</span>
                              <span>India &bull; USA &bull; UAE Rates</span>
                            </div>
                            {blueprintProducts.map((item) => (
                              <div
                                key={item.title}
                                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <img
                                    src={item.thumbnail}
                                    alt={item.title}
                                    className="w-11 h-11 rounded-lg object-cover border border-slate-100 shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-slate-950">
                                      {item.title}
                                    </div>
                                    <div className="text-[11px] text-slate-500">
                                      {item.optionTitle}: {item.optionValues.join(" / ")}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 shrink-0 font-mono text-[10.5px]">
                                  <span className="px-2 py-1 rounded bg-slate-100 text-slate-800 whitespace-nowrap">
                                    IN ₹{item.prices.inr}
                                  </span>
                                  <span className="px-2 py-1 rounded bg-slate-100 text-slate-800 whitespace-nowrap">
                                    US ${item.prices.usd}
                                  </span>
                                  <span className="px-2 py-1 rounded bg-slate-100 text-slate-800 whitespace-nowrap">
                                    AE AED {item.prices.aed}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Setup Readiness Strip */}
                          <div className="grid grid-cols-3 gap-2.5 text-[11px]">
                            <div className="bg-white rounded-xl border border-slate-200 px-3 py-2.5 flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                              <span className="font-semibold text-slate-800">Razorpay &amp; COD</span>
                            </div>
                            <div className="bg-white rounded-xl border border-slate-200 px-3 py-2.5 flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                              <span className="font-semibold text-slate-800">Courier AWB Sync</span>
                            </div>
                            <div className="bg-white rounded-xl border border-slate-200 px-3 py-2.5 flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-violet-500 shrink-0" />
                              <span className="font-semibold text-slate-800">7 Legal Policies</span>
                            </div>
                          </div>

                          {/* Conversational Store Editor (Ask changes in plain words) */}
                          <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-slate-800">
                                Chat Edit Your Storefront
                              </span>
                              <div className="flex flex-wrap gap-1">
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
                                    className="px-2 py-0.5 rounded-full bg-slate-100 hover:bg-violet-600 hover:text-white text-[10px] font-semibold text-slate-700 transition-colors"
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
                                placeholder="e.g. Dark green look, raise Dubai price 15%, rename to Kochi Loom..."
                                className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white text-xs focus:outline-none focus:border-violet-600"
                              />
                              <button
                                type="button"
                                disabled={promptLoading || !refineInput.trim()}
                                onClick={() => handleRefineBlueprint()}
                                className="px-3.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold disabled:opacity-50"
                              >
                                Apply
                              </button>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="p-6 text-center bg-white rounded-xl border border-dashed border-slate-300 space-y-3">
                          <div className="text-sm font-semibold text-slate-900">
                            No Prompt Blueprint Generated Yet
                          </div>
                          <p className="text-xs text-slate-500 max-w-sm mx-auto">
                            Click any starter example on the left or describe your store in plain words to preview your custom design &amp; country rates live.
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
                            className="px-4 py-2 rounded-full bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700"
                          >
                            Load Example Storefront Now
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {workspaceTab === "pricing" && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-xs font-bold text-slate-950 uppercase tracking-wider">
                            Manual Per-Country Rates
                          </h3>
                          <p className="text-[11px] text-slate-500">
                            Override India (INR) or foreign rates (USA USD, UAE AED, UK GBP, EU EUR) before publishing.
                          </p>
                        </div>
                      </div>

                      {blueprintProducts.length > 0 ? (
                        <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold text-[10px] uppercase">
                                <th className="py-2 px-2.5">Product</th>
                                <th className="py-2 px-2">IN (₹)</th>
                                <th className="py-2 px-2">US ($)</th>
                                <th className="py-2 px-2">AE (AED)</th>
                                <th className="py-2 px-2">GB (£)</th>
                                <th className="py-2 px-2">EU (€)</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {blueprintProducts.map((bpProd, pIdx) => (
                                <tr key={bpProd.title}>
                                  <td className="py-2 px-2.5 font-semibold text-slate-900 max-w-[140px] truncate">
                                    {bpProd.title}
                                  </td>
                                  {(["inr", "usd", "aed", "gbp", "eur"] as const).map((curr) => (
                                    <td key={curr} className="py-2 px-1.5">
                                      <input
                                        type="number"
                                        step="any"
                                        min="0"
                                        value={bpProd.prices[curr]}
                                        onChange={(e) =>
                                          updateBlueprintProductPrice(pIdx, curr, e.target.value)
                                        }
                                        className="w-16 px-1.5 py-1 text-xs font-mono border border-slate-200 rounded focus:outline-none focus:border-violet-600"
                                      />
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="p-5 bg-white rounded-xl border border-slate-200 text-xs text-slate-600">
                          Generate a Prompt Blueprint first (via the prompt box on the left) to customize manual per-country rates before launch, or edit all catalog pricing inside Merchant Console &rarr; Global Selling anytime.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 4. PASTEL-TINTED FEATURE SHOWCASE ("Everything You Need. Nothing You Don't.") */}
      {/* ================================================================== */}
      <section id="features" className="py-18 sm:py-24 px-5 sm:px-8 bg-[#FAFAFC] border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-100">
                Features
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
                Everything You Need. Nothing You Don&apos;t.
              </h2>
            </div>
            <p className="text-sm sm:text-base text-slate-600 max-w-md leading-relaxed">
              Every essential tool to design, price, ship, and grow an independent global storefront—pre-wired without plugin bloat.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURE_CARDS.map((card) => (
              <div
                key={card.title}
                className={`relative overflow-hidden rounded-2xl border ${card.border} bg-gradient-to-br ${card.gradient} p-6 sm:p-7 min-h-[210px] flex flex-col justify-between shadow-2xs hover:shadow-md transition-shadow`}
              >
                <div className="space-y-3 relative z-10 pr-20">
                  <div className={`w-9 h-9 rounded-xl ${card.iconBg} flex items-center justify-center`}>
                    <IconCheck className="w-4 h-4" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-950">{card.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{card.body}</p>
                </div>
                <div className="absolute -bottom-3 -right-3 w-24 h-24 rounded-2xl overflow-hidden shadow-md rotate-6 border-2 border-white/90 opacity-95">
                  <img
                    src={card.thumb}
                    alt={card.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 5. STOREFRONT ARCHITECTURES ("Different Businesses. One Powerful Platform.") */}
      {/* ================================================================== */}
      <section id="storefronts" className="relative overflow-hidden py-18 sm:py-24 px-5 sm:px-8 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-100">
              Storefronts
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 leading-[1.12]">
              Different Businesses. One Powerful Platform.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Flexible, conversion-ready theme families tailored to fashion, jewellery, electronics,
              botanical skincare, and gourmet food—every layout is editable visually or via prompts.
            </p>

            {/* Theme Selector Pills */}
            <div className="flex flex-wrap gap-2">
              {STOREFRONT_FAMILIES.map((fam, idx) => (
                <button
                  key={fam.id}
                  type="button"
                  onClick={() => setActiveFamilyIdx(idx)}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all border ${
                    idx === activeFamilyIdx
                      ? "bg-slate-950 text-white border-slate-950 shadow-xs"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300"
                  }`}
                >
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
                className="px-5 py-2.5 rounded-full bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold transition-colors inline-flex items-center gap-2"
              >
                Use {activeFamily.label} For My Store <IconArrowRight className="w-3.5 h-3.5" />
              </button>
              <Link
                href="/"
                className="px-5 py-2.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                Live Demo
              </Link>
            </div>
          </div>

          {/* Right Fanned Overlapping Storefront Browser Cards */}
          <div className="lg:col-span-7 relative py-4">
            <div className="relative flex items-center justify-center">
              {/* Left Angled Preview Card */}
              <div className="hidden sm:block w-52 -mr-10 -rotate-3 scale-90 bg-slate-900 rounded-2xl overflow-hidden shadow-xl border border-slate-800 opacity-85">
                <div className="px-3 py-1.5 text-[10px] text-slate-400 border-b border-slate-800">
                  Audio &amp; Gear
                </div>
                <img
                  src="https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=500&q=80"
                  alt="Acoustic Gear Storefront"
                  className="w-full h-44 object-cover"
                />
              </div>

              {/* Center Featured Active Storefront Browser Card */}
              <div className="relative z-10 w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200">
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="font-bold text-slate-900">{activeFamily.label}</span>
                  <span className="px-2 py-0.5 rounded bg-violet-100 text-violet-700 font-semibold text-[10px]">
                    {activeFamily.badge}
                  </span>
                </div>
                <div className="aspect-[16/10] overflow-hidden bg-slate-100 relative">
                  <img
                    src={activeFamily.image}
                    alt={activeFamily.title}
                    className="w-full h-full object-cover object-center transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent flex flex-col justify-end p-5 text-white">
                    <div className="text-[10px] font-mono uppercase tracking-widest text-violet-200">
                      {activeFamily.category}
                    </div>
                    <div className="text-xl font-bold mt-0.5">{activeFamily.title}</div>
                  </div>
                </div>
              </div>

              {/* Right Angled Preview Card */}
              <div className="hidden sm:block w-52 -ml-10 rotate-3 scale-90 bg-white rounded-2xl overflow-hidden shadow-xl border border-slate-200 opacity-90">
                <div className="px-3 py-1.5 text-[10px] text-slate-500 border-b border-slate-100">
                  Skincare Atelier
                </div>
                <img
                  src="https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=500&q=80"
                  alt="Skincare Storefront"
                  className="w-full h-44 object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 6. OWNERSHIP & ADVANTAGES COMPARISON ("Stop Renting. Start Owning.") */}
      {/* ================================================================== */}
      <section id="ownership" className="py-18 sm:py-24 px-5 sm:px-8 bg-[#FAFAFC] border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-100">
              Direct Commerce Sovereignty
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 leading-[1.12]">
              Stop Surrendering Margin. Start Owning Every Buyer.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Closed search-checkout alliances route buyer telemetry inside walled intermediaries and
              strip manual country margin control. Build an independent business with 0% commission,
              custom export rates, and full open data portability.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => scrollToSection("store-builder")}
                className="px-5 py-2.5 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold transition-colors inline-flex items-center gap-2"
              >
                Launch Independent Store <IconArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-lg shadow-slate-900/5">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="py-4 px-4 sm:px-5 font-semibold text-slate-500">Capability</th>
                      <th className="py-4 px-4 sm:px-5 font-semibold text-slate-500">
                        Closed Gatekeeper Platforms
                      </th>
                      <th className="py-4 px-4 sm:px-5 font-bold text-violet-950 bg-violet-50/90 border-l border-violet-100">
                        The Ecom Buddy
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.feature} className="hover:bg-slate-50/50">
                        <td className="py-3.5 px-4 sm:px-5 font-semibold text-slate-900">
                          {row.feature}
                        </td>
                        <td className="py-3.5 px-4 sm:px-5 text-slate-500">{row.other}</td>
                        <td className="py-3.5 px-4 sm:px-5 font-semibold text-slate-950 bg-violet-50/60 border-l border-violet-100">
                          <span className="inline-flex items-center gap-2">
                            <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                              <IconCheck className="w-2.5 h-2.5" />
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
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 7. HOW IT WORKS — 3 CONNECTED BEGINNER STEPS */}
      {/* ================================================================== */}
      <section id="how-it-works" className="py-18 sm:py-24 px-5 sm:px-8 bg-white border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-100">
              How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
              Get started in 3 simple steps.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {[
              {
                num: "01",
                bg: "bg-violet-50 text-violet-700",
                badge: "bg-violet-100 text-violet-700",
                title: "Describe your store in plain words",
                desc: "Type one sentence or click an Instagram starter example—no coding, HTML, or plugins required.",
              },
              {
                num: "02",
                bg: "bg-amber-50 text-amber-700",
                badge: "bg-amber-100 text-amber-800",
                title: "Adjust country rates & theme",
                desc: "Customize India (INR) or US/Dubai/UK/EU selling rates manually and pick a curated design style.",
              },
              {
                num: "03",
                bg: "bg-sky-50 text-sky-700",
                badge: "bg-sky-100 text-sky-800",
                title: "Launch & sell globally in 60s",
                desc: "Go live on /s/<your-brand> or your custom domain with Razorpay, COD, WhatsApp & AWB tracking.",
              },
            ].map((step) => (
              <div
                key={step.num}
                className="relative rounded-2xl bg-[#FAFAFC] border border-slate-200 p-7 flex flex-col justify-between gap-5 shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <div className={`w-11 h-11 rounded-2xl ${step.bg} flex items-center justify-center`}>
                    <IconCheck className="w-5 h-5" />
                  </div>
                  <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-md ${step.badge}`}>
                    {step.num}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base sm:text-lg font-bold text-slate-950">{step.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 8. PRICING BANNER + TRANSPARENT PLANS + 60-SECOND LAUNCH STUDIO */}
      {/* ================================================================== */}
      <section id="pricing" className="relative overflow-hidden py-18 sm:py-24 px-5 sm:px-8 bg-[#FAFAFC]">
        <div className="max-w-7xl mx-auto space-y-14">
          {/* Top Highlight Banner (matching reference lavender boxed card) */}
          <div className="rounded-3xl bg-gradient-to-br from-[#F4EEFF] via-[#FBF7FF] to-[#FFF5ED] border border-violet-200/70 p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-sm">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white text-violet-700 border border-violet-200">
                Pricing &amp; Ownership
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 leading-tight">
                Transparent Plans. Zero Per-Order Commission.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
                Start with a 14-day free trial without credit cards. Pay flat predictable software
                pricing while keeping 100% of your revenue across India and international exports.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => scrollToSection("store-builder")}
                  className="px-6 py-3 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2"
                >
                  Start 14-Day Free Trial <IconArrowRight className="w-4 h-4" />
                </button>
                <div className="inline-flex rounded-full border border-slate-200 bg-white p-1 text-xs font-semibold">
                  {(["INR", "USD"] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCurrency(c)}
                      className={`px-4 py-1.5 rounded-full transition-colors ${
                        currency === c ? "bg-slate-950 text-white" : "text-slate-600 hover:text-slate-950"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Clean Visual Package Card (replacing stock/generic with crisp product badge) */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-64 rounded-2xl bg-gradient-to-br from-slate-950 via-violet-950 to-indigo-950 text-white p-6 shadow-2xl space-y-5 border border-violet-700/40">
                <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center">
                  <IconBagBrand className="w-6 h-6 text-violet-200" />
                </div>
                <div>
                  <div className="text-lg font-bold tracking-tight">The Ecom Buddy</div>
                  <div className="text-xs text-violet-200/80 mt-0.5">All-in-One Commerce Kit</div>
                </div>
                <div className="pt-2 border-t border-white/15 flex items-center justify-between text-xs font-mono text-violet-200">
                  <span>0% Commission</span>
                  <span>5 Currencies</span>
                </div>
              </div>
            </div>
          </div>

          {/* 3-Tier Plan Cards (live DB backed Starter / Growth / Scale) */}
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
                      ? "bg-[#141320] text-white border border-violet-500/40 shadow-xl"
                      : "bg-white text-slate-900 border border-slate-200 shadow-2xs"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h3 className="text-xl font-bold">{plan.name}</h3>
                      {isFeatured && (
                        <span className="px-2.5 py-0.5 rounded-full bg-violet-600 text-white text-[10px] font-bold uppercase tracking-wider">
                          Recommended
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-sm leading-relaxed min-h-[42px] mb-6 ${
                        isFeatured ? "text-slate-300" : "text-slate-600"
                      }`}
                    >
                      {plan.tagline}
                    </p>
                    <div className="pb-6 mb-6 border-b border-slate-200/20 flex items-baseline gap-1.5">
                      <span className="text-4xl font-bold tracking-tight font-mono">
                        {currency === "INR"
                          ? `₹${price.toLocaleString("en-IN")}`
                          : `$${price}`}
                      </span>
                      <span className={`text-sm ${isFeatured ? "text-slate-400" : "text-slate-500"}`}>
                        /month
                      </span>
                    </div>
                    <ul className="space-y-3 mb-8 text-sm">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5">
                          <IconCheck
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              isFeatured ? "text-emerald-400" : "text-violet-600"
                            }`}
                          />
                          <span className={isFeatured ? "text-slate-200" : "text-slate-700"}>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollToSection("store-builder", plan.id)}
                    className={`w-full py-3.5 rounded-full text-sm font-semibold transition-colors ${
                      isFeatured
                        ? isSelected
                          ? "bg-violet-500 text-white"
                          : "bg-white text-slate-950 hover:bg-slate-100"
                        : isSelected
                          ? "bg-slate-950 text-white"
                          : "bg-slate-100 text-slate-900 hover:bg-slate-200"
                    }`}
                  >
                    {isSelected ? `Selected: ${plan.name}` : `Choose ${plan.name}`}
                  </button>
                </div>
              );
            })}
          </div>

          {/* 60-Second Store Launch Studio Form */}
          <div
            id="store-builder"
            className="bg-white rounded-3xl border border-slate-200 p-7 sm:p-10 shadow-lg shadow-slate-900/5 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
          >
            <div className="lg:col-span-5 space-y-5">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-100">
                Publish Live in 60 Seconds
              </span>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950">
                {generatedBlueprint
                  ? `Launch "${generatedBlueprint.storeName}" Now`
                  : "Create Your Live Storefront"}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {generatedBlueprint
                  ? `Your prompt already configured "${generatedBlueprint.presetName}" theme, starter products, and country pricing. Just enter your email and password below to publish live.`
                  : "Reserve your store handle, initialize 5-currency checkout and legal policy pages, and enter your Merchant Console immediately."}
              </p>
              <div className="rounded-2xl overflow-hidden aspect-[16/9] border border-slate-200 bg-slate-100">
                <img
                  src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=85"
                  alt="Retail store inventory workspace"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              {createdTenant ? (
                <div className="space-y-6 p-6 rounded-2xl bg-emerald-50/60 border border-emerald-200">
                  <div className="space-y-1.5">
                    <span className="text-xs font-mono uppercase tracking-wider text-emerald-700 font-bold">
                      Provisioning Complete
                    </span>
                    <h3 className="text-2xl font-bold text-slate-950">
                      {createdTenant.store_name} is live.
                    </h3>
                    <p className="text-sm text-slate-600">
                      Your independent storefront and Merchant Console are ready to accept test orders.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-white border border-slate-200">
                      <div className="text-[11px] uppercase tracking-wider text-slate-400">
                        Storefront URL
                      </div>
                      <div className="text-sm font-bold text-slate-950 font-mono break-all mt-1 mb-2">
                        {createdTenant.storefront_path}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy("url", `${window.location.origin}${createdTenant.storefront_path}`)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 hover:underline"
                      >
                        <IconCopy className="w-3.5 h-3.5" />
                        {copiedField === "url" ? "Copied URL" : "Copy Storefront URL"}
                      </button>
                    </div>
                    <div className="p-4 rounded-xl bg-white border border-slate-200">
                      <div className="text-[11px] uppercase tracking-wider text-slate-400">
                        Merchant Login Email
                      </div>
                      <div className="text-sm font-bold text-slate-950 break-all mt-1 mb-2">
                        {createdTenant.owner_email}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy("email", createdTenant.owner_email)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 hover:underline"
                      >
                        <IconCopy className="w-3.5 h-3.5" />
                        {copiedField === "email" ? "Copied Email" : "Copy Login Email"}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <a
                      href={createdTenant.storefront_path}
                      className="px-6 py-3 rounded-full bg-slate-950 text-white text-sm font-semibold hover:bg-slate-800 inline-flex items-center gap-2"
                    >
                      Open Live Website <IconArrowRight className="w-4 h-4" />
                    </a>
                    <a
                      href={`${MERCHANT_CONSOLE_URL}/login`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-6 py-3 rounded-full bg-white border border-slate-200 text-slate-900 text-sm font-semibold hover:bg-slate-50 inline-flex items-center gap-2"
                    >
                      Open Merchant Console <IconExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCreateStore} className="space-y-4">
                  {errorMsg && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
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
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-violet-600 transition-colors"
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
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm font-mono focus:outline-none focus:border-violet-600 transition-colors"
                      />
                      <p className="mt-1 text-[11px] text-slate-400 font-mono">
                        Live at /s/{effectiveSlug || "your-store"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Your Full Name
                      </label>
                      <input
                        type="text"
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        placeholder="Founder Name"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-violet-600 transition-colors"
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
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-violet-600 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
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
                          className="w-full px-4 py-3 pr-16 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-violet-600 transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-slate-950"
                        >
                          {showPassword ? "Hide" : "Show"}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        14-Day Trial Plan
                      </label>
                      <select
                        value={selectedPlan}
                        onChange={(e) => setSelectedPlan(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-violet-600 transition-colors"
                      >
                        {plans.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} — ₹{p.monthly_price_inr}/mo
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <label className="flex items-start gap-3 p-3.5 rounded-xl bg-violet-50/70 border border-violet-100 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={seedSamples}
                      onChange={(e) => setSeedSamples(e.target.checked)}
                      className="w-4 h-4 mt-0.5 rounded border-slate-300 text-violet-600"
                    />
                    <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {generatedBlueprint
                        ? `Apply "${generatedBlueprint.presetName}" theme & pre-seed ${blueprintProducts.length} drafted products with manual country rates + 7 legal policy pages`
                        : "Pre-seed my store with starter multi-currency items and 7 legal policy pages"}
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-4 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-sm font-semibold disabled:opacity-60 transition-colors flex items-center justify-center gap-2 shadow-md"
                  >
                    {submitting ? (
                      <>
                        <IconLoader2 className="w-4 h-4 animate-spin" />
                        Provisioning Your Website...
                      </>
                    ) : generatedBlueprint ? (
                      <>
                        Publish Drafted Website Live <IconArrowRight className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        Launch My Store Now <IconArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 9. 2-COLUMN FAQ SECTION + PERSONAL DEMO / CONTACT FORM */}
      {/* ================================================================== */}
      <section className="py-18 sm:py-20 px-5 sm:px-8 bg-white border-t border-slate-200/70">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-100 mb-2">
                FAQ
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-950">
                Frequently Asked Questions
              </h2>
            </div>
            <a href="#contact" className="text-xs font-semibold text-violet-700 hover:underline">
              Ask onboarding team &rarr;
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {COMMON_QUESTIONS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl border border-slate-200 bg-[#FAFAFC] px-5 py-4 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left font-semibold text-sm text-slate-950"
                  >
                    <span>{faq.q}</span>
                    <span className="text-slate-400 font-mono text-lg leading-none shrink-0">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed pr-4">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Direct Onboarding / Concierge Contact Section */}
      <section id="contact" className="py-18 sm:py-20 px-5 sm:px-8 bg-[#FAFAFC] border-t border-slate-200/70">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-100">
              Concierge Onboarding
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-slate-950">
              Need a live walkthrough or catalog setup help?
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Speak directly with our onboarding specialists for migration, multi-country export
              tax setup, or agency white-label accounts.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2 text-xs sm:text-sm border-t border-slate-200">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-400">Direct Email</div>
                <div className="font-semibold text-slate-950 mt-0.5">care@theecombuddy.in</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-slate-400">Phone / WhatsApp</div>
                <div className="font-semibold text-slate-950 mt-0.5">+91 98765 12345</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-7 shadow-sm space-y-5">
            <div className="flex flex-wrap gap-2">
              {[
                "Product Walkthrough",
                "Instagram Store Migration",
                "White-Label Agency Setup",
                "Global Export Pricing",
              ].map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setContactTopic(topic)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors border ${
                    contactTopic === topic
                      ? "bg-slate-950 text-white border-slate-950"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>

            {contactStatus && (
              <div
                className={`p-3.5 rounded-xl text-sm border ${
                  contactStatus.ok
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-rose-50 border-rose-200 text-rose-700"
                }`}
              >
                {contactStatus.text}
              </div>
            )}

            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-violet-600"
                />
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Work email address"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-violet-600"
                />
              </div>
              <input
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="WhatsApp / Phone number (Optional)"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-violet-600"
              />
              <textarea
                rows={3}
                required
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                placeholder="Share what products you sell or preferred demo time..."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-violet-600"
              />
              <button
                type="submit"
                disabled={contactSubmitting}
                className="px-7 py-3 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 disabled:opacity-60"
              >
                {contactSubmitting ? (
                  <>
                    <IconLoader2 className="w-4 h-4 animate-spin" /> Sending...
                  </>
                ) : (
                  <>
                    Request Personal Demo <IconArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 10. GRADIENT FINAL CTA BANNER + DEEP OBSIDIAN FOOTER */}
      {/* ================================================================== */}
      <section className="px-5 sm:px-8 pb-16 pt-4 bg-[#FAFAFC]">
        <div className="max-w-7xl mx-auto rounded-3xl overflow-hidden bg-gradient-to-r from-[#231F3D] via-[#4C3575] to-[#D97757] px-7 sm:px-12 py-9 sm:py-11 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1.5 text-white">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Build it. Own it. Grow it.
            </h2>
            <p className="text-sm text-white/80">
              Launch your storefront with one simple prompt—no code and 0% transaction fees.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection("prompt-studio")}
              className="px-6 py-3 rounded-full bg-white text-slate-950 hover:bg-slate-100 text-sm font-bold transition-colors inline-flex items-center gap-2 shadow-md"
            >
              Build Store With Prompt <IconArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      <footer className="bg-[#0F1118] text-slate-400 py-14 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-slate-800">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5 text-white font-bold text-lg">
              <span className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center">
                <IconBagBrand className="w-4 h-4 text-white" />
              </span>
              The Ecom Buddy
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Independent multi-currency e-commerce operating system built for beginners, creators,
              and global D2C brands with 0% commission.
            </p>
          </div>
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Platform
              </div>
              <div><a href="#prompt-studio" className="hover:text-white">Prompt Studio</a></div>
              <div><a href="#features" className="hover:text-white">Features</a></div>
              <div><a href="#storefronts" className="hover:text-white">Storefronts</a></div>
              <div><a href="#pricing" className="hover:text-white">Pricing</a></div>
            </div>
            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Ownership
              </div>
              <div><a href="#ownership" className="hover:text-white">Compare Platforms</a></div>
              <div><a href="#how-it-works" className="hover:text-white">How It Works</a></div>
              <div><Link href="/" className="hover:text-white">Live Store Demo</Link></div>
              <div>
                <a
                  href={`${MERCHANT_CONSOLE_URL}/login`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white"
                >
                  Merchant Login
                </a>
              </div>
            </div>
            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Get In Touch
              </div>
              <div className="text-slate-300">care@theecombuddy.in</div>
              <div className="text-slate-300">+91 98765 12345</div>
              <div><a href="#contact" className="hover:text-white">Request Demo</a></div>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>&copy; 2026 The Ecom Buddy. All rights reserved.</span>
          <span>INR &bull; USD &bull; AED &bull; GBP &bull; EUR</span>
        </div>
      </footer>
    </div>
  );
}
