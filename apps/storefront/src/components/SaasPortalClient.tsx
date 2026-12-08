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
    label: "IG Silver Jewellery (Kochi → India & Dubai)",
    ig: "@kochisilveratelier",
    buffer: 25,
    prompt:
      "I sell handmade 925 sterling silver jhumkas and layered pearl necklaces on Instagram from Kochi, shipping to India and Dubai.",
  },
  {
    label: "Cloud Bakery & Export Hampers",
    ig: "@hearthandcrumble",
    buffer: 20,
    prompt:
      "I run a small-batch Belgian chocolate brownie and artisan gift hamper bakery selling across India and international gifting.",
  },
  {
    label: "Botanical Skincare (India + USA)",
    ig: "@malabarbotanicals",
    buffer: 30,
    prompt:
      "I sell cold-pressed kumkumadi saffron facial oil and herbal barrier serums for Indian and USA customers.",
  },
  {
    label: "Streetwear & Sneaker Drops (IG Link)",
    ig: "@kinetikstreetclub",
    buffer: 20,
    prompt:
      "I sell heavyweight boxy hoodies and limited monochrome sneaker drops via Instagram links to India, UK and US.",
  },
];

const FALLBACK_PLANS: SaasPlanItem[] = [
  {
    id: "starter",
    name: "Starter",
    tagline: "Launch your store with built-in checkout and automatic currency detection.",
    monthly_price_inr: 999,
    monthly_price_usd: 19,
    product_limit: 25,
    custom_domain_allowed: false,
    features: [
      "Hosted storefront (/s/<slug> + subdomain)",
      "Up to 25 products & unlimited variants",
      "Razorpay UPI, Cards & COD checkout",
      "Auto Geo-IP 5 currencies (INR, USD, AED, GBP, EUR)",
      "0% platform transaction fee",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    tagline: "Full custom domain brand control, automated couriers & WhatsApp dispatches.",
    monthly_price_inr: 2499,
    monthly_price_usd: 49,
    product_limit: 250,
    custom_domain_allowed: true,
    features: [
      "Custom domain (shop.yourbrand.com) + SSL",
      "Up to 250 products & full Visual Theme CMS",
      "Resend email & Meta WhatsApp order notifications",
      "Shiprocket & Delhivery AWB + live tracking",
      "Verified customer reviews, coupons & legal policies",
      "0% platform transaction fee",
    ],
  },
  {
    id: "scale",
    name: "Scale",
    tagline: "Unlimited catalog throughput with priority concierge onboarding.",
    monthly_price_inr: 5999,
    monthly_price_usd: 99,
    product_limit: 100000,
    custom_domain_allowed: true,
    features: [
      "Custom domain + priority edge delivery",
      "Unlimited products & traffic capacity",
      "All payment, logistics & messaging integrations",
      "Multi-currency analytics + CSV revenue exports",
      "Dedicated technical onboarding specialist",
    ],
  },
];

const THEME_SHOWCASE = [
  {
    id: "studio_bento",
    name: "Studio Bento Architectural",
    category: "Contemporary Lifestyle",
    summary: "Chalk-white fanned hero showcase paired with an asymmetric dark bento product gallery.",
    specs: "Plus Jakarta Sans • 4-Col Square Grid • Interactive Fanned Deck",
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "velora",
    name: "Velora Editorial Atelier",
    category: "Apparel & Heritage",
    summary: "Warm ivory surfaces paired with serif display headlines and full-bleed campaign banners.",
    specs: "Playfair Display • 3:4 Portrait Grid • Editorial Lookbooks",
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "crescendo",
    name: "Crescendo Dark Audio",
    category: "Consumer Electronics",
    summary: "High-contrast obsidian workspace engineered for acoustic hardware, gadgets & gear specs.",
    specs: "Plus Jakarta Sans • Split 50/50 Showcase • Wide Technical Cards",
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "harvest",
    name: "Harvest & Artisan Home",
    category: "Artisan Craft & Tableware",
    summary: "Earth-toned tactile presentation built for stoneware, brass & copper vessels, and organics.",
    specs: "Instrument Serif • Split Showcase • Craft Provenance Sections",
    image: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=85",
  },
];

const LAUNCH_SOP = [
  {
    num: "01",
    title: "Provision Store Sandbox",
    time: "60 Seconds",
    owner: "Brand Founder",
    screen: "Instant Builder",
    description:
      "Enter your brand name and handle to provision an isolated storefront URL (/s/brand), dedicated API key, multi-currency price rules, and legal policy pages automatically.",
    actions: [
      "Reserve brand handle and generate isolated tenant credentials.",
      "Upload SKU images and pricing or launch with sample multi-currency products.",
      "Verify live Geo-IP pricing across INR, USD, AED, GBP, and EUR.",
    ],
  },
  {
    num: "02",
    title: "Configure Visual Storefront",
    time: "10 Minutes",
    owner: "Brand / Design Lead",
    screen: "Merchant -> Appearance",
    description:
      "Pick from 10 industry themes, upload your logo and hero photography, then customize Lookbook banners, FAQ accordions, navigation links, and footer columns with live preview.",
    actions: [
      "Select theme architecture (Full Template or Visual Styling Only).",
      "Upload brand logo and campaign imagery directly via the CMS uploader.",
      "Preview desktop/mobile viewports cleanly before publishing Version 1 live.",
    ],
  },
  {
    num: "03",
    title: "Connect Payments & Logistics",
    time: "5 Minutes",
    owner: "Finance & Ops",
    screen: "Merchant -> Settings",
    description:
      "Connect your own Razorpay account, configure Cash on Delivery rules, enter Shiprocket or Delhivery tokens, and activate Resend email plus Meta WhatsApp alerts.",
    actions: [
      "Add Razorpay Key ID & Secret — funds settle straight to your bank account.",
      "Connect Shiprocket / Delhivery credentials for automated AWB tracking.",
      "Verify automated order confirmation email and WhatsApp message dispatch.",
    ],
  },
  {
    num: "04",
    title: "Bind Domain & Monitor Sales",
    time: "2 Minutes",
    owner: "Technical Lead / Ops",
    screen: "Merchant -> Billing & Analytics",
    description:
      "Point shop.yourbrand.com via a single CNAME record, run instant DNS verification, place a live test order, and track net revenue inside the analytics console.",
    actions: [
      "Add custom domain CNAME and click Verify DNS inside Billing & Domains.",
      "Complete one test checkout to inspect live inventory deduction & order logs.",
      "Export GST-ready currency-wise sales reports directly to CSV.",
    ],
  },
];

const COMMON_QUESTIONS = [
  {
    q: "Do I pay any percentage commission on my sales?",
    a: "Never. Your platform subscription covers hosting, storefront themes, multi-currency Geo-IP, logistics sync, and messaging automation with a 0% transaction cut across all plans.",
  },
  {
    q: "How quickly can I launch and test a real order?",
    a: "Provisioning completes in under 60 seconds. Optionally pre-seed showcase products and 7 legal pages during signup so you can test multi-currency pricing and Cash on Delivery checkout right away.",
  },
  {
    q: "Can we connect our existing custom domain with SSL?",
    a: "Yes. Growth and Scale plans allow connecting any domain (such as shop.yourbrand.com) directly from Merchant Console -> Billing & Domains via one CNAME record and automatic DNS verification.",
  },
  {
    q: "What logistics and notification tools come built in?",
    a: "Every workspace includes direct integration settings for Razorpay + COD, Shiprocket & Delhivery tracking, Resend transactional order emails, and Meta WhatsApp Cloud order updates.",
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

  // Navigation / Interactive Showcase State
  const [activeThemeIdx, setActiveThemeIdx] = useState(0);
  const [activeSopIdx, setActiveSopIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [heroEmail, setHeroEmail] = useState("");

  // Prompt-to-Store Studio State (Beginner / Instagram Seller Friendly)
  const [promptInput, setPromptInput] = useState("");
  const [igHandleInput, setIgHandleInput] = useState("");
  const [exportBufferPct, setExportBufferPct] = useState<number>(20);
  const [promptLoading, setPromptLoading] = useState(false);
  const [promptError, setPromptError] = useState<string | null>(null);
  const [generatedBlueprint, setGeneratedBlueprint] = useState<StoreBlueprint | null>(null);
  const [blueprintProducts, setBlueprintProducts] = useState<BlueprintProduct[]>([]);

  // Store Builder State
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

  const handleCopy = (label: string, val: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(val);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 1800);
    }
  };

  const scrollToBuilder = (planId?: string, prefillEmail?: string, targetId = "store-builder") => {
    if (planId) setSelectedPlan(planId);
    if (prefillEmail && prefillEmail.includes("@")) {
      setOwnerEmail(prefillEmail.trim());
    }
    const el = document.getElementById(targetId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDraftBlueprint = async (opts?: { prompt?: string; ig?: string; buffer?: number }) => {
    const activePrompt = (opts?.prompt ?? promptInput).trim();
    const activeIg = (opts?.ig ?? igHandleInput).trim();
    const activeBuffer = opts?.buffer ?? exportBufferPct;

    if (opts?.prompt !== undefined) setPromptInput(opts.prompt);
    if (opts?.ig !== undefined) setIgHandleInput(opts.ig);
    if (opts?.buffer !== undefined) setExportBufferPct(opts.buffer);

    setPromptError(null);
    if (activePrompt.length < 6) {
      setPromptError("Describe what you sell in one sentence (e.g. handmade jewellery on Instagram).");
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
    } catch (err: any) {
      setPromptError(err?.message || "Network error while generating storefront blueprint.");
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
          email: contactEmail.trim().toLowerCase(),
          phone: contactPhone.trim() || undefined,
          subject: `[Commerce Concierge] ${contactTopic}`,
          message: contactMessage.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setContactStatus({
          ok: false,
          text: data.error || "Unable to submit request right now. Please try again.",
        });
        return;
      }
      setContactStatus({
        ok: true,
        text: "Inquiry received. Our onboarding team will reply within 2 business hours.",
      });
      setContactName("");
      setContactEmail("");
      setContactPhone("");
      setContactMessage("");
    } catch {
      setContactStatus({ ok: false, text: "Network error sending inquiry. Please retry." });
    } finally {
      setContactSubmitting(false);
    }
  };

  React.useEffect(() => {
    if (initialSection === "pricing") {
      document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" });
    } else if (initialSection === "builder") {
      document.getElementById("store-builder")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [initialSection]);

  const activeTheme = THEME_SHOWCASE[activeThemeIdx] || THEME_SHOWCASE[0];
  const activeSop = LAUNCH_SOP[activeSopIdx] || LAUNCH_SOP[0];

  return (
    <div className="min-h-screen bg-white text-zinc-950 antialiased">
      {/* ================================================================== */}
      {/* 1. CLEAN ARCHITECTURAL HEADER */}
      {/* ================================================================== */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          <Link href="/saas" className="font-bold tracking-tight text-lg text-zinc-950 shrink-0">
            The Ecom Buddy
          </Link>

          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-zinc-600">
            <a href="#advantages" className="hover:text-zinc-950 transition-colors">
              Why Independent
            </a>
            <a href="#themes" className="hover:text-zinc-950 transition-colors">
              Storefronts
            </a>
            <a href="#prompt-studio" className="hover:text-zinc-950 transition-colors">
              Prompt Setup
            </a>
            <a href="#sop" className="hover:text-zinc-950 transition-colors">
              Launch SOP
            </a>
            <a href="#pricing" className="hover:text-zinc-950 transition-colors">
              Pricing
            </a>
            <a href="#contact" className="hover:text-zinc-950 transition-colors">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-4 shrink-0">
            <Link
              href="/"
              className="hidden sm:inline-block text-sm font-medium text-zinc-600 hover:text-zinc-950 transition-colors"
            >
              Live Demo
            </Link>
            <a
              href={`${MERCHANT_CONSOLE_URL}/login`}
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-block text-sm font-medium text-zinc-600 hover:text-zinc-950 transition-colors"
            >
              Merchant Login
            </a>
            <button
              type="button"
              onClick={() => scrollToBuilder()}
              className="px-5 py-2 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-medium transition-colors"
            >
              Start free trial
            </button>
          </div>
        </div>
      </header>

      {/* ================================================================== */}
      {/* 2. EDITORIAL HERO WITH FULL STUDIO PHOTOGRAPHY & REAL ORDER SNAPSHOT */}
      {/* ================================================================== */}
      <section className="pt-14 pb-20 sm:pt-20 sm:pb-24 px-5 sm:px-8 border-b border-zinc-200">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
              Independent Global Storefront OS
            </p>

            <h1 className="text-4xl sm:text-5xl xl:text-[58px] font-semibold tracking-[-0.035em] leading-[1.05] text-zinc-950">
              Own your traffic, international pricing, and direct checkout.
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
              Launch an independent multi-country e-commerce storefront in under 60 seconds—built with
              manual per-country export pricing (INR, USD, AED, GBP, EUR), Instagram-friendly prompt
              setup, direct Razorpay &amp; COD settlement, courier tracking, and 0% commission.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                scrollToBuilder("growth", heroEmail);
              }}
              className="flex flex-col sm:flex-row gap-3 max-w-md pt-1"
            >
              <input
                type="email"
                value={heroEmail}
                onChange={(e) => setHeroEmail(e.target.value)}
                placeholder="Enter your work email"
                className="flex-1 px-4 py-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-950 placeholder-zinc-400 focus:outline-none focus:border-zinc-950 transition-colors"
              />
              <button
                type="submit"
                className="px-6 py-3.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 shrink-0"
              >
                Create Store <IconArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-5 text-sm text-zinc-500 pt-1">
              <button
                type="button"
                onClick={() => scrollToBuilder(undefined, undefined, "prompt-studio")}
                className="font-semibold text-zinc-950 hover:underline inline-flex items-center gap-1.5"
              >
                Build via 1-sentence prompt <IconArrowRight className="w-3.5 h-3.5" />
              </button>
              <span className="text-zinc-300">&bull;</span>
              <Link href="/" className="font-semibold text-zinc-700 hover:text-zinc-950 hover:underline inline-flex items-center gap-1.5">
                Explore live flagship store <IconExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right: Editorial Lifestyle Retail Image + Minimalist Commerce Card */}
          <div className="lg:col-span-6 relative">
            <div className="rounded-2xl overflow-hidden bg-zinc-100 aspect-[4/3] shadow-lg">
              <img
                src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1400&q=85"
                alt="Boutique merchant fulfilling multi-currency customer order"
                className="w-full h-full object-cover object-center"
              />
            </div>

            {/* Clean Uncluttered Live Transaction Readout Card */}
            <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:left-6 sm:right-6 bg-white/95 backdrop-blur-md border border-zinc-200 rounded-xl p-4 sm:p-5 shadow-xl grid grid-cols-3 gap-4">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-zinc-500">Settlement</div>
                <div className="text-sm sm:text-base font-semibold text-zinc-950 mt-0.5 font-price tabular-nums">
                  0% Commission
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-zinc-500">Global Pricing</div>
                <div className="text-sm sm:text-base font-semibold text-zinc-950 mt-0.5">
                  5 Geo-IP Currencies
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-zinc-500">Logistics</div>
                <div className="text-sm sm:text-base font-semibold text-zinc-950 mt-0.5">
                  Auto AWB + Alerts
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 3. CORE PLATFORM ADVANTAGES & MERCHANT BENEFITS (EDITORIAL HAIRLINES) */}
      {/* ================================================================== */}
      <section id="advantages" className="py-20 sm:py-28 px-5 sm:px-8 bg-[#F6F5F1]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
              Direct Commerce Sovereignty
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 leading-[1.12]">
              Built so growing brands never surrender customer data or export margins.
            </h2>
            <p className="text-base text-zinc-600 leading-relaxed">
              Modern closed search-checkout partnerships intercept direct store clicks inside in-app
              protocol layers while pulling margin and customer identity into pooled feeds. Here you
              own your URLs, set country prices manually, and accept payments directly.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => scrollToBuilder()}
                className="text-sm font-semibold text-zinc-950 underline underline-offset-4 hover:text-zinc-600 transition-colors"
              >
                Launch your independent storefront &rarr;
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-zinc-300 border-y border-zinc-300">
            {[
              {
                num: "01",
                title: "Zero Walled-Garden Checkout Interception",
                body: "Closed search and chat-checkout alliances route orders through intermediary flows that obscure buyer contact telemetry. Visitors land on your isolated URL where every email, WhatsApp opt-in, and repeat purchase relationship remains yours.",
              },
              {
                num: "02",
                title: "Manual Per-Country Rates Beyond Blind FX Math",
                body: "Set exact custom rates per export market—India (INR), United States (USD), United Arab Emirates (AED), United Kingdom (GBP), and Europe (EUR)—on every single product variant to absorb international couriers and customs cleanly.",
              },
              {
                num: "03",
                title: "Describe-to-Launch For Instagram Sellers & Beginners",
                body: "Turn a simple sentence and Instagram handle into a full storefront blueprint with matched theme architecture, sample SKUs, and country pricing—ready to edit and launch live without hiring developers.",
              },
              {
                num: "04",
                title: "Direct Payment Settlement With 0% Platform Commission",
                body: "Connect your own Razorpay keys alongside region-aware Cash on Delivery rules. Revenue settles directly into your bank account with zero platform surcharges.",
              },
              {
                num: "05",
                title: "Automated Shiprocket, Delhivery & WhatsApp Dispatches",
                body: "Generate shipping waybills, sync live tracking inside customer portals, and trigger Resend email plus Meta WhatsApp Cloud delivery notifications from one console.",
              },
              {
                num: "06",
                title: "Open Data Portability & Custom Domain SSL",
                body: "In alignment with global digital portability mandates, export your complete catalog, customer roster, and GST order ledgers in CSV anytime—running on custom domains (shop.yourbrand.com) with instant SSL.",
              },
            ].map((adv) => (
              <div key={adv.num} className="py-7 sm:py-8 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline">
                <span className="sm:col-span-2 text-xs font-mono font-semibold text-zinc-400">
                  {adv.num}
                </span>
                <div className="sm:col-span-10 space-y-2">
                  <h3 className="text-lg sm:text-xl font-semibold text-zinc-950">{adv.title}</h3>
                  <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">{adv.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 4. INTERACTIVE EDITORIAL THEME STAGE (ONE STAGE, NOT CARD GRID SOUP) */}
      {/* ================================================================== */}
      <section id="themes" className="py-20 sm:py-28 px-5 sm:px-8 bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
                Visual Storefront CMS
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950">
                Design architecture tailored to what you actually sell.
              </h2>
            </div>
            <Link
              href="/"
              className="text-sm font-semibold text-zinc-950 underline underline-offset-4 hover:text-zinc-600 shrink-0"
            >
              Inspect live flagship storefront &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Vertical Style Switcher */}
            <div className="lg:col-span-4 divide-y divide-zinc-200 border-y border-zinc-200">
              {THEME_SHOWCASE.map((item, idx) => {
                const isSelected = idx === activeThemeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveThemeIdx(idx)}
                    className={`w-full text-left py-5 px-2 transition-colors flex items-center justify-between gap-4 ${
                      isSelected ? "text-zinc-950" : "text-zinc-400 hover:text-zinc-700"
                    }`}
                  >
                    <div>
                      <div className="text-[11px] font-mono uppercase tracking-wider mb-1">
                        {item.category}
                      </div>
                      <div className="text-lg font-semibold">{item.name}</div>
                    </div>
                    <span className={`text-sm transition-transform ${isSelected ? "translate-x-1 font-bold" : ""}`}>
                      &rarr;
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Full-Scale Photography & Caption Stage */}
            <div className="lg:col-span-8">
              <div className="rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-200 grid grid-cols-1 md:grid-cols-12">
                <div className="md:col-span-7 aspect-[4/3] md:aspect-auto md:h-[400px] overflow-hidden">
                  <img
                    src={activeTheme.image}
                    alt={activeTheme.name}
                    className="w-full h-full object-cover object-center transition-all duration-500"
                  />
                </div>
                <div className="md:col-span-5 p-7 sm:p-9 bg-[#F6F5F1] flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-500">
                      {activeTheme.category}
                    </span>
                    <h3 className="text-2xl font-semibold text-zinc-950">{activeTheme.name}</h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">{activeTheme.summary}</p>
                    <p className="text-xs font-mono text-zinc-500 pt-2 border-t border-zinc-300">
                      {activeTheme.specs}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => scrollToBuilder()}
                      className="px-5 py-2.5 rounded-full bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors"
                    >
                      Launch with this style
                    </button>
                    <Link
                      href="/"
                      className="px-4 py-2.5 rounded-full border border-zinc-300 text-xs font-semibold text-zinc-900 hover:bg-white transition-colors"
                    >
                      View Demo
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 5. STANDARD OPERATING PROCEDURE (SOP) — CLEAN CARBON WORKFLOW */}
      {/* ================================================================== */}
      <section id="sop" className="py-20 sm:py-28 px-5 sm:px-8 bg-[#0F1115] text-white">
        <div className="max-w-7xl mx-auto space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
                Standard Operating Procedure (SOP)
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                From signup to your first dispatched order in four documented steps.
              </h2>
            </div>
            <div className="lg:col-span-5 lg:text-right">
              <button
                type="button"
                onClick={() => scrollToBuilder()}
                className="px-6 py-3 rounded-full bg-white text-zinc-950 text-xs font-semibold uppercase tracking-wider hover:bg-zinc-200 transition-colors"
              >
                Begin Step 01 &rarr;
              </button>
            </div>
          </div>

          {/* 4 Interactive Architectural Step Columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {LAUNCH_SOP.map((item, idx) => {
              const isSelected = idx === activeSopIdx;
              return (
                <button
                  key={item.num}
                  type="button"
                  onClick={() => setActiveSopIdx(idx)}
                  className={`text-left pt-6 pb-4 border-t-2 transition-all ${
                    isSelected
                      ? "border-white text-white"
                      : "border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono mb-3">
                    <span>SOP {item.num}</span>
                    <span>{item.time}</span>
                  </div>
                  <div className="text-lg font-semibold leading-snug">{item.title}</div>
                </button>
              );
            })}
          </div>

          {/* Active SOP Operational Detail Panel */}
          <div className="border-t border-zinc-800 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="text-xs font-mono text-zinc-400">
                OWNER: {activeSop.owner.toUpperCase()} &bull; CONSOLE: {activeSop.screen}
              </div>
              <h3 className="text-2xl font-semibold text-white">
                {activeSop.num}. {activeSop.title}
              </h3>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                {activeSop.description}
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-zinc-800 border-y border-zinc-800">
              {activeSop.actions.map((stepText, idx) => (
                <div key={idx} className="py-4 flex items-start gap-4">
                  <span className="text-xs font-mono text-zinc-400 pt-0.5">0{idx + 1}</span>
                  <span className="text-sm sm:text-base text-zinc-100 leading-relaxed">
                    {stepText}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 6. PRICING PLANS (CLEAN ARCHITECTURAL TIERS) */}
      {/* ================================================================== */}
      <section id="pricing" className="py-20 sm:py-28 px-5 sm:px-8 bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
                Transparent Plans
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950">
                Simple monthly pricing. Zero sales commission.
              </h2>
            </div>

            <div className="inline-flex p-1 rounded-full bg-zinc-100 border border-zinc-200 self-start">
              <button
                type="button"
                onClick={() => setCurrency("INR")}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  currency === "INR" ? "bg-zinc-950 text-white" : "text-zinc-600"
                }`}
              >
                INR (₹)
              </button>
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  currency === "USD" ? "bg-zinc-950 text-white" : "text-zinc-600"
                }`}
              >
                USD ($)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {plans.map((plan) => {
              const isFeatured = plan.id === "growth";
              const isSelected = selectedPlan === plan.id;
              const price =
                currency === "INR"
                  ? `₹${Number(plan.monthly_price_inr).toLocaleString("en-IN")}`
                  : `$${Number(plan.monthly_price_usd)}`;
              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl p-8 flex flex-col justify-between transition-all ${
                    isFeatured
                      ? "bg-[#0F1115] text-white border border-zinc-800 shadow-xl"
                      : "bg-[#F6F5F1] text-zinc-950 border border-zinc-200/80"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="text-xl font-semibold">{plan.name}</h3>
                      {isFeatured && (
                        <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-300 border border-zinc-700 px-2.5 py-0.5 rounded-full">
                          Recommended
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-sm min-h-[42px] mb-6 ${
                        isFeatured ? "text-zinc-400" : "text-zinc-600"
                      }`}
                    >
                      {plan.tagline}
                    </p>

                    <div className="flex items-baseline gap-1.5 pb-7 mb-7 border-b border-current/10 font-price tabular-nums">
                      <span className="text-4xl font-bold">{price}</span>
                      <span className={`text-sm ${isFeatured ? "text-zinc-400" : "text-zinc-500"}`}>
                        / month
                      </span>
                    </div>

                    <ul className="space-y-3.5 mb-8">
                      {(plan.features || []).map((f) => (
                        <li
                          key={f}
                          className={`flex items-start gap-2.5 text-sm ${
                            isFeatured ? "text-zinc-200" : "text-zinc-700"
                          }`}
                        >
                          <IconCheck className="w-4 h-4 mt-0.5 shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollToBuilder(plan.id)}
                    className={`w-full py-3.5 rounded-full text-sm font-semibold transition-colors ${
                      isFeatured
                        ? isSelected
                          ? "bg-white text-zinc-950"
                          : "bg-white/90 text-zinc-950 hover:bg-white"
                        : isSelected
                          ? "bg-zinc-950 text-white"
                          : "bg-white text-zinc-950 border border-zinc-300 hover:bg-zinc-100"
                    }`}
                  >
                    {isSelected ? `Selected: ${plan.name}` : `Start ${plan.name} Trial`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 7. PROMPT-TO-STORE STUDIO & INSTANT PROVISIONING (60-SEC BUILDER) */}
      {/* ================================================================== */}
      <section id="store-builder" className="py-20 sm:py-24 px-5 sm:px-8 bg-[#F6F5F1]">
        <div className="max-w-6xl mx-auto space-y-12">
          {/* PROMPT-TO-STORE FOR BEGINNERS & INSTAGRAM SELLERS */}
          <div
            id="prompt-studio"
            className="bg-white rounded-2xl border border-zinc-200 p-7 sm:p-10 shadow-xs space-y-7"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-zinc-200 pb-6">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
                  Zero-Code Prompt Storefront Studio
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950">
                  Sell on Instagram or starting from scratch? Describe what you sell.
                </h2>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  Type a plain description and optionally paste your Instagram handle. We assemble
                  a matching storefront theme, tailored starter products, and country rates you can
                  fine-tune before launching live.
                </p>
              </div>
              {generatedBlueprint && (
                <button
                  type="button"
                  onClick={() => {
                    setGeneratedBlueprint(null);
                    setBlueprintProducts([]);
                  }}
                  className="text-xs font-semibold text-zinc-500 hover:text-zinc-950 underline underline-offset-4 shrink-0 self-start lg:self-end"
                >
                  Clear blueprint &amp; set up manually
                </button>
              )}
            </div>

            {/* 1-Click IG & Beginner Starters */}
            <div className="space-y-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Try a Real Seller Starter Example
              </div>
              <div className="flex flex-wrap gap-2">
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
                    className="px-3.5 py-2 rounded-full border border-zinc-300 bg-[#F6F5F1] hover:bg-zinc-950 hover:text-white hover:border-zinc-950 text-xs font-medium text-zinc-800 transition-colors"
                  >
                    {starter.label}
                  </button>
                ))}
              </div>
            </div>

            {promptError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                {promptError}
              </div>
            )}

            {/* Prompt Input Controls */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
              <div className="lg:col-span-6">
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Describe your products, origin city &amp; target countries
                </label>
                <textarea
                  rows={2}
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="e.g. I sell handmade 925 silver jewellery on Instagram from Kochi, shipping across India and Dubai"
                  className="w-full px-4 py-3 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-950 focus:outline-none focus:border-zinc-950 transition-colors"
                />
              </div>

              <div className="lg:col-span-3">
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Instagram Handle (Optional)
                </label>
                <input
                  type="text"
                  value={igHandleInput}
                  onChange={(e) => setIgHandleInput(e.target.value)}
                  placeholder="@yourpage"
                  className="w-full px-4 py-3 rounded-xl border border-zinc-300 bg-white text-sm font-mono focus:outline-none focus:border-zinc-950 transition-colors"
                />
              </div>

              <div className="lg:col-span-3 flex items-center gap-2">
                <div className="w-24 shrink-0">
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Export +%
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={exportBufferPct}
                    onChange={(e) => setExportBufferPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
                    className="w-full px-3 py-3 rounded-xl border border-zinc-300 bg-white text-sm font-mono focus:outline-none focus:border-zinc-950"
                  />
                </div>
                <button
                  type="button"
                  disabled={promptLoading}
                  onClick={() => handleDraftBlueprint()}
                  className="flex-1 py-3 px-4 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2"
                >
                  {promptLoading ? (
                    <>
                      <IconLoader2 className="w-4 h-4 animate-spin" /> Drafting...
                    </>
                  ) : (
                    <>Draft Blueprint</>
                  )}
                </button>
              </div>
            </div>

            {/* Live Blueprint Preview + Manual Foreign Country Rate Editor */}
            {generatedBlueprint && (
              <div className="pt-6 border-t border-zinc-200 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#F6F5F1] rounded-xl p-5 border border-zinc-200">
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                      Matched Theme Architecture
                    </div>
                    <div className="text-base font-semibold text-zinc-950 mt-1">
                      {generatedBlueprint.presetName}
                    </div>
                    <div className="text-xs text-zinc-600 mt-0.5">{generatedBlueprint.niche}</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                      Store Headline Preview
                    </div>
                    <div className="text-sm font-semibold text-zinc-950 mt-1">
                      {generatedBlueprint.heroSlide.heading}
                    </div>
                    <div className="text-xs text-zinc-600 mt-0.5 line-clamp-1">
                      {generatedBlueprint.tagline}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                      Channel Identity
                    </div>
                    <div className="text-sm font-semibold text-zinc-950 mt-1">
                      /s/{effectiveSlug || generatedBlueprint.slug}
                    </div>
                    <div className="text-xs text-zinc-600 mt-0.5">
                      {generatedBlueprint.instagramHandle
                        ? `Linked Instagram: ${generatedBlueprint.instagramHandle}`
                        : "Direct multi-currency storefront ready"}
                    </div>
                  </div>
                </div>

                {/* Editable Pre-Launch Foreign Country Pricing Table */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-zinc-950">
                        Review &amp; Manually Override Country Rates Before Launch
                      </h3>
                      <p className="text-xs text-zinc-500">
                        Adjust exact selling prices for India (INR) or international buyers (USA USD, UAE AED, UK GBP, EU EUR).
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-zinc-200">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-[#F6F5F1] border-b border-zinc-200 text-zinc-600 font-semibold uppercase tracking-wider text-[11px]">
                          <th className="py-2.5 px-3">Generated Product</th>
                          <th className="py-2.5 px-3 font-mono">IN (₹ INR)</th>
                          <th className="py-2.5 px-3 font-mono">US ($ USD)</th>
                          <th className="py-2.5 px-3 font-mono">AE (AED)</th>
                          <th className="py-2.5 px-3 font-mono">GB (£ GBP)</th>
                          <th className="py-2.5 px-3 font-mono">EU (€ EUR)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-200 bg-white">
                        {blueprintProducts.map((bpProd, pIdx) => (
                          <tr key={bpProd.title}>
                            <td className="py-2.5 px-3">
                              <div className="font-semibold text-zinc-950">{bpProd.title}</div>
                              <div className="text-[11px] text-zinc-500">
                                {bpProd.optionTitle}: {bpProd.optionValues.join(", ")}
                              </div>
                            </td>
                            {(["inr", "usd", "aed", "gbp", "eur"] as const).map((curr) => (
                              <td key={curr} className="py-2.5 px-3">
                                <input
                                  type="number"
                                  step="any"
                                  min="0"
                                  value={bpProd.prices[curr]}
                                  onChange={(e) =>
                                    updateBlueprintProductPrice(pIdx, curr, e.target.value)
                                  }
                                  className="w-20 px-2 py-1.5 text-xs font-mono border border-zinc-300 rounded-md focus:outline-none focus:border-zinc-950"
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Narrative + Retail Workshop Visual */}
          <div className="lg:col-span-5 space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
              Instant Store Setup
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950">
              Create Your Store in 60 Seconds
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
              Reserve your storefront URL, initialize multi-currency checkout and legal policies, and
              sign straight into your Merchant Console—no card required during your 14-day trial.
            </p>

            <div className="rounded-2xl overflow-hidden aspect-[16/10] bg-zinc-200 border border-zinc-300">
              <img
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85"
                alt="Curated boutique showroom and inventory"
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 text-xs text-zinc-600">
              <div className="border-t border-zinc-300 pt-3">
                <div className="font-semibold text-zinc-950">Isolated Environment</div>
                <p className="mt-1">Dedicated database records &amp; API credentials per brand.</p>
              </div>
              <div className="border-t border-zinc-300 pt-3">
                <div className="font-semibold text-zinc-950">7 Ready Legal Pages</div>
                <p className="mt-1">Terms, privacy, shipping, refunds &amp; FAQ auto-provisioned.</p>
              </div>
            </div>
          </div>

          {/* Right Spacious Provisioning Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-zinc-200 p-7 sm:p-10 shadow-xs">
            {createdTenant ? (
              <div className="space-y-6">
                <div className="space-y-2">
                  <span className="text-xs font-mono uppercase tracking-wider text-emerald-700 font-semibold">
                    Provisioning Complete
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-semibold text-zinc-950">
                    {createdTenant.store_name} is ready.
                  </h3>
                  <p className="text-sm text-zinc-600">
                    Your hosted storefront and Merchant Admin Console have been created and isolated.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[#F6F5F1] border border-zinc-200">
                    <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
                      Storefront Path
                    </div>
                    <div className="text-sm font-semibold text-zinc-950 break-all mb-2">
                      {createdTenant.storefront_path}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy("url", `${window.location.origin}${createdTenant.storefront_path}`)
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-900 underline"
                    >
                      <IconCopy className="w-3.5 h-3.5" />
                      {copiedField === "url" ? "Copied URL" : "Copy Storefront URL"}
                    </button>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F6F5F1] border border-zinc-200">
                    <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
                      Admin Email
                    </div>
                    <div className="text-sm font-semibold text-zinc-950 break-all mb-2">
                      {createdTenant.owner_email}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy("email", createdTenant.owner_email)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-900 underline"
                    >
                      <IconCopy className="w-3.5 h-3.5" />
                      {copiedField === "email" ? "Copied Email" : "Copy Login Email"}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <a
                    href={createdTenant.storefront_path}
                    className="px-7 py-3.5 rounded-full bg-zinc-950 text-white text-sm font-semibold hover:bg-zinc-800 transition-colors inline-flex items-center justify-center gap-2"
                  >
                    Open Live Storefront <IconArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href={`${MERCHANT_CONSOLE_URL}/login`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-7 py-3.5 rounded-full border border-zinc-300 bg-white text-zinc-950 text-sm font-semibold hover:bg-zinc-50 transition-colors inline-flex items-center justify-center gap-2"
                  >
                    Open Merchant Console <IconExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateStore} className="space-y-5">
                {errorMsg && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                      Brand or Store Name
                    </label>
                    <input
                      type="text"
                      required
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      placeholder="e.g. Malabar Botanicals"
                      className="w-full px-4 py-3 rounded-xl border border-zinc-300 bg-white text-sm focus:outline-none focus:border-zinc-950 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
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
                      placeholder="malabar-botanicals"
                      className="w-full px-4 py-3 rounded-xl border border-zinc-300 bg-white text-sm font-mono focus:outline-none focus:border-zinc-950 transition-colors"
                    />
                    <p className="mt-1 text-[11px] text-zinc-500 font-mono">
                      Hosted at /s/{effectiveSlug || "your-store"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                      Founder Full Name
                    </label>
                    <input
                      type="text"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-4 py-3 rounded-xl border border-zinc-300 bg-white text-sm focus:outline-none focus:border-zinc-950 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                      Merchant Login Email
                    </label>
                    <input
                      type="email"
                      required
                      value={ownerEmail}
                      onChange={(e) => setOwnerEmail(e.target.value)}
                      placeholder="founder@yourbrand.com"
                      className="w-full px-4 py-3 rounded-xl border border-zinc-300 bg-white text-sm focus:outline-none focus:border-zinc-950 transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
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
                        className="w-full px-4 py-3 pr-16 rounded-xl border border-zinc-300 bg-white text-sm focus:outline-none focus:border-zinc-950 transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-zinc-500 hover:text-zinc-950"
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                      Starting Plan (14-Day Trial)
                    </label>
                    <select
                      value={selectedPlan}
                      onChange={(e) => setSelectedPlan(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-zinc-300 bg-white text-sm focus:outline-none focus:border-zinc-950 transition-colors"
                    >
                      {plans.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — ₹{p.monthly_price_inr}/mo
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F6F5F1] border border-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={seedSamples}
                    onChange={(e) => setSeedSamples(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-zinc-400 text-zinc-950 focus:ring-0"
                  />
                  <span className="text-xs sm:text-sm text-zinc-700 leading-relaxed">
                    {generatedBlueprint
                      ? `Apply "${generatedBlueprint.presetName}" theme & pre-seed your ${blueprintProducts.length} drafted products with manual country rates + 7 legal policy pages`
                      : "Pre-seed my store with 2 multi-currency sample products and 7 legal policy pages for immediate testing"}
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <IconLoader2 className="w-4 h-4 animate-spin" />
                      Provisioning Store Environment...
                    </>
                  ) : generatedBlueprint ? (
                    <>
                      Launch Drafted Storefront Now <IconArrowRight className="w-4 h-4" />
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
      {/* 8. HUMAN CONCIERGE & DIRECT CONTACT SECTION */}
      {/* ================================================================== */}
      <section id="contact" className="py-20 sm:py-24 px-5 sm:px-8 bg-white border-t border-zinc-200">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
              Speak With Onboarding
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950">
              Book a personal walkthrough or agency consultation.
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
              Need catalog import assistance, multi-store white-label setup for your agency clients,
              or tailored courier routing? Talk directly with a human specialist.
            </p>

            <div className="rounded-2xl overflow-hidden aspect-[16/9] bg-zinc-100 border border-zinc-200">
              <img
                src="https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=1400&q=85"
                alt="Onboarding consultant reviewing live store metrics"
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-sm border-t border-zinc-200">
              <div>
                <div className="text-xs uppercase tracking-wider text-zinc-400">Direct Email</div>
                <div className="font-semibold text-zinc-950 mt-0.5">care@theecombuddy.in</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-zinc-400">Phone / WhatsApp</div>
                <div className="font-semibold text-zinc-950 mt-0.5">+91 98765 12345</div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-xs uppercase tracking-wider text-zinc-400">Studio Office</div>
                <div className="text-zinc-700 mt-0.5">
                  Maker Maxity, BKC, Mumbai, MH 400051 &bull; Mon–Sat, 9 AM – 7 PM IST
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#F6F5F1] rounded-2xl border border-zinc-200 p-7 sm:p-10 space-y-6">
            <div>
              <h3 className="text-xl font-semibold text-zinc-950">Send a Message</h3>
              <p className="text-xs text-zinc-500 mt-1">
                Typical response time under 2 business hours.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                "Product Walkthrough",
                "Catalog Migration",
                "White-Label Agency Account",
                "Custom Domain & Logistics",
              ].map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setContactTopic(topic)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                    contactTopic === topic
                      ? "bg-zinc-950 text-white border-zinc-950"
                      : "bg-white text-zinc-700 border-zinc-300 hover:border-zinc-500"
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>

            {contactStatus && (
              <div
                className={`p-4 rounded-xl text-sm border ${
                  contactStatus.ok
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-red-50 border-red-200 text-red-700"
                }`}
              >
                {contactStatus.text}
              </div>
            )}

            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Arjun Nair"
                    className="w-full px-4 py-3 rounded-xl border border-zinc-300 bg-white text-sm focus:outline-none focus:border-zinc-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Work Email
                  </label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="arjun@brand.com"
                    className="w-full px-4 py-3 rounded-xl border border-zinc-300 bg-white text-sm focus:outline-none focus:border-zinc-950"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Phone or WhatsApp (Optional)
                </label>
                <input
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-3 rounded-xl border border-zinc-300 bg-white text-sm focus:outline-none focus:border-zinc-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  How can we help?
                </label>
                <textarea
                  rows={3}
                  required
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Share your brand category, SKU count, or preferred time for a live walkthrough..."
                  className="w-full px-4 py-3 rounded-xl border border-zinc-300 bg-white text-sm focus:outline-none focus:border-zinc-950"
                />
              </div>

              <button
                type="submit"
                disabled={contactSubmitting}
                className="px-8 py-3.5 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold transition-colors inline-flex items-center gap-2 disabled:opacity-60"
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
      {/* 9. CLEAN FAQ & FOOTER */}
      {/* ================================================================== */}
      <section className="py-16 px-5 sm:px-8 bg-[#F6F5F1] border-t border-zinc-200">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-semibold text-zinc-950 mb-8">
            Common Questions
          </h2>
          <div className="divide-y divide-zinc-300 border-y border-zinc-300">
            {COMMON_QUESTIONS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={faq.q} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left font-semibold text-sm sm:text-base text-zinc-950"
                  >
                    <span>{faq.q}</span>
                    <span className="text-zinc-500 font-mono text-lg leading-none">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-sm text-zinc-600 leading-relaxed pr-6">{faq.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="bg-[#0F1115] text-zinc-400 py-14 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-10 pb-10 border-b border-zinc-800">
          <div className="space-y-3 max-w-md">
            <div className="text-white font-bold text-lg">The Ecom Buddy</div>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Multi-tenant white-label commerce platform with built-in regional pricing, direct
              payments, logistics dispatch, and visual store management.
            </p>
          </div>
          <div className="flex flex-wrap gap-12 text-sm">
            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Platform
              </div>
              <div><a href="#advantages" className="hover:text-white">Advantages</a></div>
              <div><a href="#themes" className="hover:text-white">Storefronts</a></div>
              <div><a href="#sop" className="hover:text-white">Launch SOP</a></div>
              <div><a href="#pricing" className="hover:text-white">Pricing</a></div>
            </div>
            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Access
              </div>
              <div><Link href="/" className="hover:text-white">Live Storefront Demo</Link></div>
              <div><a href="#store-builder" className="hover:text-white">Create Store</a></div>
              <div><a href="#contact" className="hover:text-white">Contact Onboarding</a></div>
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
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <span>&copy; 2026 The Ecom Buddy. All rights reserved.</span>
          <span>INR &bull; USD &bull; AED &bull; GBP &bull; EUR</span>
        </div>
      </footer>
    </div>
  );
}
