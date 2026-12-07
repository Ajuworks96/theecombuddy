"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { SaasHeroSimulator } from "./SaasHeroSimulator";

const IconCheck = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
);
const IconMinus = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><path d="M5 12h14" /></svg>
);
const IconGlobe = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></svg>
);
const IconCreditCard = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2" /><line x1="2" x2="22" y1="10" y2="10" /></svg>
);
const IconTruck = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /><path d="M15 18H9" /><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" /></svg>
);
const IconMessageSquare = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
);
const IconLayers = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" /><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" /><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" /></svg>
);
const IconShieldCheck = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" /></svg>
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
const IconStore = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" /><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" /><path d="M2 7h20" /></svg>
);
const IconLoader2 = ({ className = "w-4 h-4 animate-spin" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
);
const IconRocket = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" /><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" /><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" /><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" /></svg>
);
const IconMail = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>
);
const IconPhone = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
);
const IconMapPin = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" /></svg>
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

const FALLBACK_PLANS: SaasPlanItem[] = [
  {
    id: "starter",
    name: "Starter",
    tagline: "Launch your D2C brand with built-in payments & auto Geo-IP",
    monthly_price_inr: 999,
    monthly_price_usd: 19,
    product_limit: 25,
    custom_domain_allowed: false,
    features: [
      "Instant Storefront (/s/<slug> + Subdomain)",
      "Up to 25 Products & Unlimited Variants",
      "Razorpay + COD Native Checkout",
      "Auto Geo-IP 5 Currencies (INR, USD, AED, GBP, EUR)",
      "0% Platform Transaction Fee Forever",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    tagline: "Scale with custom domain SSL, automated courier & WhatsApp",
    monthly_price_inr: 2499,
    monthly_price_usd: 49,
    product_limit: 250,
    custom_domain_allowed: true,
    features: [
      "Custom Domain (shop.brand.com) + Free SSL",
      "Up to 250 Products & Visual Theme CMS",
      "Resend Email + WhatsApp Order Alerts",
      "Shiprocket & Delhivery Auto-Tracking & AWB",
      "Customer Reviews, Discounts & Legal Policies",
      "0% Platform Transaction Fee Forever",
    ],
  },
  {
    id: "scale",
    name: "Scale",
    tagline: "Unlimited catalog & enterprise multi-currency commerce",
    monthly_price_inr: 5999,
    monthly_price_usd: 99,
    product_limit: 100000,
    custom_domain_allowed: true,
    features: [
      "Custom Domain + Priority Edge SSL",
      "Unlimited Products & High-Volume Throughput",
      "All Courier, Payment & Marketing Integrations",
      "Live Analytics Dashboard + CSV Revenue Exports",
      "Dedicated Onboarding & Priority Concierge",
    ],
  },
];

const THEME_GALLERY = [
  {
    name: "Studio Bento Architectural",
    category: "Flagship Modern",
    layout: "Fanned 3-Card Deck + Carbon Bento",
    swatches: ["#F8F8F8", "#111112", "#C28E5C"],
    desc: "High-contrast chalk-white showcase paired with dark bento grid cards for signature multi-SKU houses.",
  },
  {
    name: "Velora Luxury Atelier",
    category: "Luxury & Lifestyle",
    layout: "Full-Bleed Editorial + 3:4 Portrait",
    swatches: ["#FAFAF9", "#1C1917", "#C28E5C"],
    desc: "Warm ivory alabaster palette with serif headings designed for designer fashion & curated living.",
  },
  {
    name: "Volt Hardware & Tech",
    category: "Electronics & Audio",
    layout: "Split 50/50 Showcase + 4:3 Grid",
    swatches: ["#FFFFFF", "#18181B", "#2563EB"],
    desc: "Crisp industrial layout highlighting hardware specs, acoustics, and consumer tech accessories.",
  },
  {
    name: "Pure Botanica Skincare",
    category: "Beauty & Skincare",
    layout: "Arched Botanical Hero + Soft Greens",
    swatches: ["#F7F9F6", "#1F4B2C", "#D4E2D4"],
    desc: "Calm organic apothecary storefront crafted for skincare rituals, serums, and clean wellness.",
  },
  {
    name: "Sovereign Fine Jewellery",
    category: "Jewellery & Watches",
    layout: "Obsidian Gallery + Antique Gold",
    swatches: ["#0F0D0B", "#D4AF37", "#F5EFE6"],
    desc: "Deep velvet background with warm metallic gold accents that make fine pieces stand out.",
  },
  {
    name: "Philox High-Conversion D2C",
    category: "D2C Essentials",
    layout: "Bold Center Drop + FAQ & Reviews",
    swatches: ["#FFFFFF", "#059669", "#111827"],
    desc: "Built for fast-moving social commerce with social proof rows, sticky quick-buy, and FAQ trust.",
  },
];

const COMPARISON_ROWS = [
  {
    feature: "Platform Commission / Transaction Surcharge",
    ecomBuddy: "₹0 (0% Forever)",
    shopify: "0.5% – 2.0% extra on 3rd-party gateways",
    woo: "0% (requires paid gateway extensions)",
    highlight: true,
  },
  {
    feature: "Auto Geo-IP 5-Currency Conversion (INR, USD, AED, GBP, EUR)",
    ecomBuddy: "Included Native (SSR)",
    shopify: "Requires Shopify Plus or ₹2,500+/mo apps",
    woo: "Paid plugin + caching conflicts",
    highlight: true,
  },
  {
    feature: "India Payments (BYO Razorpay UPI + Cash on Delivery)",
    ecomBuddy: "Direct Merchant Account Settlement",
    shopify: "Extra gateway fees on COD & Indian UPI apps",
    woo: "Separate plugin setup & webhook debugging",
    highlight: false,
  },
  {
    feature: "Shiprocket & Delhivery Automated AWB + Live Tracking",
    ecomBuddy: "Native Built-In (Zero Extra App Cost)",
    shopify: "Third-party app ₹1,500 – ₹4,000/mo",
    woo: "Complex paid courier plugins",
    highlight: false,
  },
  {
    feature: "WhatsApp & Resend Transactional Notifications",
    ecomBuddy: "Native Cloud API Built-In",
    shopify: "Separate ₹2,000 – ₹5,000/mo SaaS subscription",
    woo: "Multiple fragile plugins required",
    highlight: false,
  },
  {
    feature: "Storefront Speed, Security, SSL & Backups",
    ecomBuddy: "Managed Cloud + Isolated DB + Auto SSL",
    shopify: "Managed CDN",
    woo: "Self-managed VPS, manual SSL & updates",
    highlight: false,
  },
];

const LAUNCH_SOPS = [
  {
    step: "SOP 01",
    duration: "60 Seconds",
    title: "Automated Tenant & Catalog Provisioning",
    route: "/saas -> Merchant Console -> Products",
    summary:
      "Instant backend isolation creates your dedicated Medusa sales channel, publishable API key, currency price lists, and legal policies.",
    checklist: [
      "Enter brand name & URL handle on /saas — live URL at /s/<slug> spins up immediately.",
      "Log in to Merchant Console with owner credentials; upload products or activate showcase SKUs.",
      "Configure INR base price and multi-currency price rules across USD, AED, GBP, and EUR.",
    ],
  },
  {
    step: "SOP 02",
    duration: "5–10 Mins",
    title: "Visual Theme Store & Homepage CMS",
    route: "Merchant Console -> Store Appearance",
    summary:
      "Launch a custom-branded look without developers using 10 pre-built industry themes and our live section CMS editor.",
    checklist: [
      "Choose a template (Full Template or Colors/Layout Only) from the 10-theme library.",
      "Upload store logo & hero slide imagery directly to CDN media storage.",
      "Add, reorder, or customize Lookbook Banners, Product Grids, FAQ Accordions & Testimonials.",
    ],
  },
  {
    step: "SOP 03",
    duration: "5 Mins",
    title: "BYO Payments, Courier & Customer Alerts",
    route: "Merchant Console -> Settings",
    summary:
      "Connect your own Razorpay, courier, and communication credentials once — funds settle directly to your bank account.",
    checklist: [
      "Enter your own Razorpay Key ID & Secret + enable or cap Cash on Delivery orders.",
      "Connect Shiprocket or Delhivery API credentials for 1-click AWB & tracking sync.",
      "Authorize Resend Email & Meta WhatsApp Cloud tokens for automated order dispatches.",
    ],
  },
  {
    step: "SOP 04",
    duration: "2 Mins",
    title: "Custom Domain CNAME & Live Go-Live Check",
    route: "Merchant Console -> Billing & Analytics",
    summary:
      "Map your own custom brand domain, verify DNS propagation with 1 click, place a test COD order, and publish live.",
    checklist: [
      "Add CNAME record pointing shop.yourbrand.com and trigger instant DNS + SSL verification.",
      "Run a live ₹0 test checkout via Cash on Delivery to verify Email, WhatsApp & Inventory sync.",
      "Track currency-wise revenue, traffic sources, and GST-ready CSV exports inside Analytics.",
    ],
  },
];

const PRESALES_FAQS = [
  {
    q: "How does 0% platform commission work compared to Shopify?",
    a: "Unlike platforms that charge 0.5% to 2% extra on every Razorpay or UPI order, The Ecom Buddy takes zero cut from your sales. You pay only your flat monthly SaaS subscription and standard payment gateway fees directly to Razorpay.",
  },
  {
    q: "Can we connect a custom domain like shop.mybrand.com?",
    a: "Yes. Growth and Scale plans let you connect any custom domain from Merchant Console -> Billing & Domains by adding one CNAME record, with automated DNS verification and SSL provisioning.",
  },
  {
    q: "Are Shiprocket, Delhivery, WhatsApp, and Multi-Currency already built in?",
    a: "Yes. Every store includes native support for Razorpay + COD, Shiprocket & Delhivery tracking, Resend transactional emails, Meta WhatsApp notifications, 7 legal policy pages, and 5-currency auto Geo-IP — saving ₹6,000+ monthly in external plugins.",
  },
  {
    q: "Can agencies or freelancers white-label storefronts for multiple clients?",
    a: "Yes! Every brand provisioned on The Ecom Buddy gets its own isolated database records, publishable API key, custom theme configuration, and dedicated Merchant Console login, managed centrally from Super Admin.",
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

  // Store Builder State
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [selectedPlan, setSelectedPlan] = useState<string>("growth");
  const [heroEmailInput, setHeroEmailInput] = useState("");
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

  // Interactive Sections State (SOPs, Contact / Book Demo, FAQ)
  const [activeSopIdx, setActiveSopIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Live Enterprise Demo & Contact Form State (wired to /api/contact -> PostgreSQL)
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactTopic, setContactTopic] = useState("Live Platform Demo");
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

  const scrollToBuilder = (planId?: string, prefillEmail?: string) => {
    if (planId) setSelectedPlan(planId);
    if (prefillEmail && prefillEmail.includes("@")) {
      setOwnerEmail(prefillEmail.trim());
    }
    const el = document.getElementById("store-builder");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleHeroFastStart = (e: React.FormEvent) => {
    e.preventDefault();
    scrollToBuilder("growth", heroEmailInput);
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
      const res = await fetch("/api/saas/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          store_name: storeName.trim(),
          slug: effectiveSlug,
          owner_name: ownerName.trim() || storeName.trim(),
          owner_email: ownerEmail.trim().toLowerCase(),
          password,
          plan_id: selectedPlan,
          seed_samples: seedSamples,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(json.message || "Could not provision store. Please check your details.");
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
          subject: `[SaaS Demo Request] ${contactTopic}`,
          message: contactMessage.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setContactStatus({
          ok: false,
          text: data.error || "Unable to send request right now. Please try again.",
        });
        return;
      }
      setContactStatus({
        ok: true,
        text: "Thank you! Our onboarding concierge has logged your request and will reach out within 2 business hours.",
      });
      setContactName("");
      setContactEmail("");
      setContactPhone("");
      setContactMessage("");
    } catch {
      setContactStatus({ ok: false, text: "Network error sending message. Please retry." });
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

  const activeSop = LAUNCH_SOPS[activeSopIdx] || LAUNCH_SOPS[0];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141413]">
      {/* ================================================================== */}
      {/* 1. BRAND-GRADE TOP NAVIGATION */}
      {/* ================================================================== */}
      <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#FAF9F6]/92 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/saas" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#0D2B20] text-[#E6C79C] flex items-center justify-center shadow-xs transition-transform group-hover:scale-105">
              <IconStore className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-[#141413] text-base">
                The Ecom Buddy
              </span>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#0D2B20]/10 text-[#0D2B20]">
                Commerce OS
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-stone-600">
            <a href="#advantages" className="hover:text-[#0D2B20] transition-colors">
              Advantages
            </a>
            <a href="#themes" className="hover:text-[#0D2B20] transition-colors">
              Store Themes
            </a>
            <a href="#compare" className="hover:text-[#0D2B20] transition-colors">
              vs Shopify
            </a>
            <a href="#sop" className="hover:text-[#0D2B20] transition-colors">
              Launch SOP
            </a>
            <a href="#pricing" className="hover:text-[#0D2B20] transition-colors">
              Pricing
            </a>
            <a href="#contact" className="hover:text-[#0D2B20] transition-colors">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <Link
              href="/"
              className="hidden md:inline-flex items-center gap-1 text-xs font-semibold text-stone-700 hover:text-[#0D2B20] px-2.5 py-1.5 transition-colors"
            >
              Live Demo Store
            </Link>
            <a
              href={`${MERCHANT_CONSOLE_URL}/login`}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-stone-700 hover:text-[#0D2B20] px-2.5 py-1.5 transition-colors"
            >
              Login <IconExternalLink className="w-3 h-3" />
            </a>
            <button
              onClick={() => scrollToBuilder()}
              className="px-4 sm:px-5 py-2.5 rounded-full bg-[#0D2B20] text-white text-xs font-semibold hover:bg-[#164232] transition-colors shadow-xs inline-flex items-center gap-1.5"
            >
              Start Free Trial <IconArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* ================================================================== */}
      {/* 2. EDITORIAL HERO + INTERACTIVE LIVE PRODUCT SIMULATOR */}
      {/* ================================================================== */}
      <section className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24 px-5 sm:px-8 border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Narrative + Instant Email CTA */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-semibold text-stone-700 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              Built for Modern D2C &amp; Agency Brands • 0% Commission
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-[56px] font-semibold tracking-[-0.03em] leading-[1.06] text-[#141413]">
              Sell everywhere.{" "}
              <span className="block mt-1">
                Keep{" "}
                <span
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  className="italic font-medium text-[#0D2B20]"
                >
                  100% of every margin.
                </span>
              </span>
            </h1>

            <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-xl">
              Everything Shopify &amp; WooCommerce charge extra apps for — native{" "}
              <strong className="font-semibold text-stone-800">Razorpay UPI + COD</strong>, automatic{" "}
              <strong className="font-semibold text-stone-800">5-currency Geo-IP</strong>,{" "}
              <strong className="font-semibold text-stone-800">Shiprocket &amp; Delhivery</strong>{" "}
              AWB tracking, WhatsApp order alerts, and 10 CMS storefront themes — unified in one
              white-label commerce engine.
            </p>

            {/* Shopify-Style Inline Start Trial Form */}
            <form
              onSubmit={handleHeroFastStart}
              className="flex flex-col sm:flex-row gap-2.5 p-2 rounded-2xl sm:rounded-full bg-white border border-stone-300 shadow-sm max-w-lg focus-within:border-[#0D2B20] focus-within:ring-2 focus-within:ring-[#0D2B20]/10 transition-all"
            >
              <input
                type="email"
                value={heroEmailInput}
                onChange={(e) => setHeroEmailInput(e.target.value)}
                placeholder="Enter your work email address"
                className="flex-1 px-4 py-2.5 text-sm bg-transparent text-stone-900 placeholder-stone-400 focus:outline-none"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-xl sm:rounded-full bg-[#0D2B20] hover:bg-[#164232] text-white text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 shrink-0"
              >
                Start 14-Day Free Trial <IconArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-stone-500 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <IconCheck className="w-3.5 h-3.5 text-emerald-700" />
                No credit card required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <IconCheck className="w-3.5 h-3.5 text-emerald-700" />
                Live in 60 seconds
              </span>
              <Link
                href="/"
                className="inline-flex items-center gap-1 font-semibold text-[#0D2B20] hover:underline"
              >
                Explore Live Storefront <IconExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Right Live Interactive Store Simulator */}
          <div className="lg:col-span-6">
            <SaasHeroSimulator />
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 3. CREDIBILITY METRICS STRIP */}
      {/* ================================================================== */}
      <section className="bg-white border-b border-stone-200/80 py-10 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { num: "0%", label: "Platform Transaction Fee", sub: "Direct BYO Razorpay & COD payouts" },
            { num: "5 Currencies", label: "Auto Geo-IP Detection", sub: "INR, USD, AED, GBP & EUR at SSR" },
            { num: "10 Themes", label: "Visual Storefront CMS", sub: "Customize heroes, FAQs & sections live" },
            { num: "60 sec", label: "Isolated Provisioning", sub: "API keys, policies & catalog ready" },
          ].map((stat) => (
            <div key={stat.label} className="space-y-1">
              <div className="text-2xl sm:text-4xl font-bold font-price tabular-nums tracking-tight text-[#0D2B20]">
                {stat.num}
              </div>
              <div className="text-sm font-semibold text-stone-900">{stat.label}</div>
              <div className="text-xs text-stone-500">{stat.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================== */}
      {/* 4. KEY ADVANTAGES & OPERATIONAL BENEFITS */}
      {/* ================================================================== */}
      <section id="advantages" className="py-20 sm:py-24 px-5 sm:px-8 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-14">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A6B3F] block mb-2.5">
              BUILT FOR REAL REVENUE
            </span>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#141413] mb-4">
              Core Advantages That Save Thousands Every Month
            </h2>
            <p className="text-base text-stone-600 leading-relaxed">
              Instead of stitching 8 expensive monthly apps onto Shopify or debugging WordPress plugins on
              WooCommerce, every growth lever ships natively inside your workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: IconCreditCard,
                tag: "Direct Payouts",
                title: "0% Commission + Native COD & UPI",
                desc: "Plug in your own Razorpay keys with zero platform cut. Built-in Cash on Delivery rules and instant order verification reduce checkout drop-offs.",
              },
              {
                icon: IconGlobe,
                tag: "Global Ready",
                title: "Automatic 5-Currency Geo-IP",
                desc: "Visitors in India see INR, UAE shoppers see AED, UK & EU buyers see GBP/EUR — rendered cleanly on the server before checkout.",
              },
              {
                icon: IconTruck,
                tag: "Dispatch Sync",
                title: "Shiprocket & Delhivery Integrated",
                desc: "Stop paying extra per month for shipping connectors. Create AWB waybills, schedule pickups, and update tracking statuses directly from /orders.",
              },
              {
                icon: IconMessageSquare,
                tag: "Customer Care",
                title: "Automated WhatsApp & Email Alerts",
                desc: "Send instant order confirmation, shipping links, and delivery updates via Resend and Meta WhatsApp Cloud API with zero code.",
              },
              {
                icon: IconLayers,
                tag: "No-Code Design",
                title: "Shopify-Grade Visual CMS Studio",
                desc: "Switch between 10 vertical storefront themes, edit hero decks, dual lookbooks, FAQs, customer testimonials, nav menus, and footer columns live.",
              },
              {
                icon: IconShieldCheck,
                tag: "White-Label",
                title: "Isolated DB, Custom Domain & SSL",
                desc: "Host immediately at /s/your-brand or bind shop.yourbrand.com in one click with verified CNAME DNS checks and dedicated API keys.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-7 rounded-2xl bg-white border border-stone-200/90 hover:border-[#0D2B20]/40 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-xl bg-[#0D2B20]/8 text-[#0D2B20] flex items-center justify-center">
                      <item.icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9A6B3F] bg-[#C28E5C]/10 px-2.5 py-1 rounded-full">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#141413] mb-2">{item.title}</h3>
                  <p className="text-sm text-stone-600 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 5. 10 INDUSTRY STOREFRONT THEMES SHOWCASE */}
      {/* ================================================================== */}
      <section id="themes" className="py-20 px-5 sm:px-8 bg-white border-y border-stone-200/80">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A6B3F] block mb-2.5">
                VISUAL THEME STORE
              </span>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#141413] mb-3">
                10 Industry-Tailored Themes. Not Generic AI Boxes.
              </h2>
              <p className="text-sm sm:text-base text-stone-600">
                Each merchant chooses from crafted storefronts with dedicated typography, card ratios,
                hero structures, and instant Visual CMS section editing.
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-900 text-xs font-semibold transition-colors shrink-0 self-start md:self-auto"
            >
              Inspect Live Demo Storefront <IconExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {THEME_GALLERY.map((themeItem) => (
              <div
                key={themeItem.name}
                className="p-6 rounded-2xl border border-stone-200 bg-[#FAF9F6] flex flex-col justify-between gap-4 hover:border-stone-300 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                      {themeItem.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {themeItem.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="w-4 h-4 rounded-full border border-black/15"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-[#141413]">{themeItem.name}</h3>
                  <p className="text-sm text-stone-600 leading-relaxed">{themeItem.desc}</p>
                </div>

                <div className="pt-3 border-t border-stone-200/80 flex items-center justify-between text-xs font-mono text-stone-500">
                  <span>{themeItem.layout}</span>
                  <button
                    type="button"
                    onClick={() => scrollToBuilder()}
                    className="text-[#0D2B20] font-sans font-semibold hover:underline"
                  >
                    Use Theme &rarr;
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 6. SHOPIFY VS WOOCOMMERCE VS THE ECOM BUDDY COMPARISON MATRIX */}
      {/* ================================================================== */}
      <section id="compare" className="py-20 sm:py-24 px-5 sm:px-8 bg-[#FAF9F6]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A6B3F] block mb-2.5">
              HONEST PLATFORM COMPARISON
            </span>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#141413] mb-3">
              Why Growing Brands Move Off Shopify &amp; WooCommerce
            </h2>
            <p className="text-sm sm:text-base text-stone-600">
              See what you get on Day 1 without monthly app subscriptions, gateway cuts, or server patching.
            </p>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-stone-200 bg-white shadow-xs">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-stone-200 text-xs uppercase tracking-wider">
                  <th className="py-5 px-6 text-stone-500 font-semibold w-[34%]">Capability</th>
                  <th className="py-5 px-6 bg-[#0D2B20] text-white font-bold w-[24%]">
                    The Ecom Buddy
                  </th>
                  <th className="py-5 px-6 text-stone-700 font-semibold w-[21%]">Shopify</th>
                  <th className="py-5 px-6 text-stone-700 font-semibold w-[21%]">WooCommerce</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-sm">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="hover:bg-stone-50/70 transition-colors">
                    <td className="py-4 px-6 font-medium text-stone-800">{row.feature}</td>
                    <td className="py-4 px-6 bg-[#0D2B20]/[0.04] font-semibold text-[#0D2B20]">
                      <span className="inline-flex items-center gap-2">
                        <IconCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span>{row.ecomBuddy}</span>
                      </span>
                    </td>
                    <td className="py-4 px-6 text-stone-600">
                      <span className="inline-flex items-start gap-2">
                        <IconMinus className="w-4 h-4 text-stone-400 mt-0.5 shrink-0" />
                        <span>{row.shopify}</span>
                      </span>
                    </td>
                    <td className="py-4 px-6 text-stone-600">
                      <span className="inline-flex items-start gap-2">
                        <IconMinus className="w-4 h-4 text-stone-400 mt-0.5 shrink-0" />
                        <span>{row.woo}</span>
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
      {/* 7. OPERATIONAL SOP ROADMAP (FROM SIGNUP TO FIRST LIVE ORDER) */}
      {/* ================================================================== */}
      <section id="sop" className="py-20 sm:py-24 px-5 sm:px-8 bg-[#0D2B20] text-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#E6C79C] block mb-2.5">
                STANDARD OPERATING PROCEDURE (SOP)
              </span>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white mb-3">
                Zero-Friction Launch SOP: Live in 4 Guided Stages
              </h2>
              <p className="text-sm sm:text-base text-emerald-100/80">
                Clear step-by-step operations so founders, store managers, or agency clients know
                exact workflows from signup to first dispatched courier.
              </p>
            </div>
            <button
              type="button"
              onClick={() => scrollToBuilder()}
              className="px-6 py-3 rounded-full bg-[#E6C79C] hover:bg-[#d8b482] text-[#0D2B20] text-xs font-bold uppercase tracking-wider transition-colors self-start lg:self-auto shrink-0"
            >
              Start SOP Step 01 Now &rarr;
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Step Selectors */}
            <div className="lg:col-span-5 space-y-3">
              {LAUNCH_SOPS.map((item, idx) => {
                const isSelected = idx === activeSopIdx;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveSopIdx(idx)}
                    className={`w-full text-left p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                      isSelected
                        ? "bg-white text-[#141413] border-white shadow-xl"
                        : "bg-white/5 text-white border-white/10 hover:bg-white/10"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2.5 mb-1">
                        <span
                          className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                            isSelected ? "bg-[#0D2B20] text-[#E6C79C]" : "bg-white/10 text-[#E6C79C]"
                          }`}
                        >
                          {item.step}
                        </span>
                        <span
                          className={`text-xs font-mono ${
                            isSelected ? "text-stone-500" : "text-emerald-200/75"
                          }`}
                        >
                          ~{item.duration}
                        </span>
                      </div>
                      <div className="text-base font-semibold">{item.title}</div>
                    </div>
                    <IconArrowRight
                      className={`w-4 h-4 mt-1 shrink-0 ${
                        isSelected ? "text-[#0D2B20]" : "text-white/40"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Right Active SOP Action Card */}
            <div className="lg:col-span-7 rounded-3xl bg-[#143B2D] border border-emerald-700/50 p-7 sm:p-10 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-700/60 pb-5">
                <div>
                  <span className="text-xs font-mono uppercase tracking-widest text-[#E6C79C]">
                    {activeSop.step} WORKFLOW • EST. {activeSop.duration.toUpperCase()}
                  </span>
                  <h3 className="text-2xl font-semibold text-white mt-1">{activeSop.title}</h3>
                </div>
                <span className="px-3 py-1 rounded-full bg-black/25 border border-white/10 text-[11px] font-mono text-emerald-100">
                  {activeSop.route}
                </span>
              </div>

              <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed">
                {activeSop.summary}
              </p>

              <div className="space-y-3 pt-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#E6C79C]">
                  Actionable Operator Checklist
                </div>
                {activeSop.checklist.map((point, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-4 rounded-xl bg-black/20 border border-white/10"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#E6C79C] text-[#0D2B20] text-xs font-bold flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-sm text-white/95 leading-relaxed">{point}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 8. FOUNDER OUTCOMES & SOCIAL PROOF */}
      {/* ================================================================== */}
      <section className="py-20 px-5 sm:px-8 bg-white border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A6B3F] block mb-2.5">
              DESIGNED FOR OUTCOMES
            </span>
            <h2 className="text-3xl font-semibold text-[#141413]">
              Built With Real Indian &amp; Cross-Border Merchandising Workflows
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                metric: "₹18,400/mo Saved",
                quote:
                  "Replacing paid Shopify apps for Shiprocket sync, WhatsApp notifications, and AED multi-currency conversion cut our fixed overhead from Day 1.",
                author: "Meera Nair",
                role: "Founder • Pure Botanica Skincare",
              },
              {
                metric: "Launched in 1 Afternoon",
                quote:
                  "We picked Obsidian Audio in Appearance CMS, uploaded our product banners, wired our Razorpay keys, and pointed our custom domain before evening.",
                author: "Karthik Menon",
                role: "Director • Crescendo Acoustics",
              },
              {
                metric: "White-Label Agency Scale",
                quote:
                  "Giving each client store its own isolated dashboard while managing billing and custom domain verification under one Super Admin saves hours every week.",
                author: "Rohan Deshmukh",
                role: "Partner • Atelier Digital Commerce",
              },
            ].map((story) => (
              <div
                key={story.author}
                className="p-7 rounded-2xl bg-[#FAF9F6] border border-stone-200 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <span className="inline-block px-3 py-1 rounded-full bg-[#0D2B20] text-[#E6C79C] text-xs font-semibold">
                    {story.metric}
                  </span>
                  <p className="text-sm text-stone-700 leading-relaxed">&ldquo;{story.quote}&rdquo;</p>
                </div>
                <div className="pt-4 border-t border-stone-200">
                  <div className="text-sm font-semibold text-[#141413]">{story.author}</div>
                  <div className="text-xs text-stone-500">{story.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 9. TRANSPARENT SAAS PRICING */}
      {/* ================================================================== */}
      <section id="pricing" className="py-20 sm:py-24 px-5 sm:px-8 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A6B3F] block mb-2.5">
                SIMPLE SUBSCRIPTION PRICING
              </span>
              <h2 className="text-3xl sm:text-4xl font-semibold text-[#141413] mb-2">
                Predictable Plans. Zero Hidden Revenue Cut.
              </h2>
              <p className="text-stone-600 text-sm sm:text-base">
                Start with a full 14-day free trial. Upgrade cleanly via Razorpay anytime inside
                Merchant Console.
              </p>
            </div>
            <div className="inline-flex p-1 rounded-full bg-stone-200/80 self-start">
              <button
                type="button"
                onClick={() => setCurrency("INR")}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  currency === "INR" ? "bg-white text-stone-950 shadow-xs" : "text-stone-600"
                }`}
              >
                INR (₹)
              </button>
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  currency === "USD" ? "bg-white text-stone-950 shadow-xs" : "text-stone-600"
                }`}
              >
                USD ($)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
            {plans.map((plan) => {
              const isPopular = plan.id === "growth";
              const isSelected = selectedPlan === plan.id;
              const price =
                currency === "INR"
                  ? `₹${Number(plan.monthly_price_inr).toLocaleString("en-IN")}`
                  : `$${Number(plan.monthly_price_usd)}`;
              return (
                <div
                  key={plan.id}
                  className={`relative rounded-3xl p-8 transition-all flex flex-col justify-between ${
                    isPopular
                      ? "bg-[#0D2B20] text-white shadow-2xl border border-[#1a4a38]"
                      : "bg-white text-[#141413] border border-stone-200 shadow-xs"
                  }`}
                >
                  {isPopular && (
                    <span className="absolute -top-3.5 left-8 px-3.5 py-1 rounded-full bg-[#E6C79C] text-[#0D2B20] text-[10px] font-bold uppercase tracking-wider shadow">
                      Most Popular
                    </span>
                  )}
                  <div>
                    <h3 className={`text-xl font-semibold mb-1.5 ${isPopular ? "text-white" : "text-[#141413]"}`}>
                      {plan.name}
                    </h3>
                    <p className={`text-sm mb-6 min-h-[40px] ${isPopular ? "text-emerald-100/80" : "text-stone-600"}`}>
                      {plan.tagline}
                    </p>

                    <div className="flex items-baseline gap-1.5 mb-7 font-price tabular-nums">
                      <span className={`text-4xl font-bold ${isPopular ? "text-white" : "text-[#141413]"}`}>
                        {price}
                      </span>
                      <span className={`text-sm ${isPopular ? "text-emerald-200/75" : "text-stone-500"}`}>
                        / month
                      </span>
                    </div>

                    <ul className="space-y-3 mb-8">
                      {(plan.features || []).map((f) => (
                        <li
                          key={f}
                          className={`flex items-start gap-2.5 text-sm ${
                            isPopular ? "text-emerald-50" : "text-stone-700"
                          }`}
                        >
                          <IconCheck
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              isPopular ? "text-[#E6C79C]" : "text-[#0D2B20]"
                            }`}
                          />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollToBuilder(plan.id)}
                    className={`w-full py-3.5 rounded-full text-sm font-semibold transition-all ${
                      isPopular
                        ? isSelected
                          ? "bg-[#E6C79C] text-[#0D2B20] shadow-sm"
                          : "bg-white text-[#0D2B20] hover:bg-[#E6C79C]"
                        : isSelected
                          ? "bg-[#0D2B20] text-white shadow-sm"
                          : "bg-stone-100 text-stone-900 hover:bg-stone-200"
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
      {/* 10. HUMAN SPLIT 60-SECOND STORE PROVISIONING STUDIO */}
      {/* ================================================================== */}
      <section id="store-builder" className="py-16 px-5 sm:px-8 bg-[#FAF9F6]">
        <div className="max-w-6xl mx-auto rounded-3xl overflow-hidden border border-stone-200 bg-white shadow-lg grid grid-cols-1 lg:grid-cols-12">
          {/* Left Concierge Info Panel */}
          <div className="lg:col-span-5 bg-[#0D2B20] text-white p-8 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#E6C79C] text-[11px] font-semibold uppercase tracking-wider">
                60-Second Self-Serve Launch
              </span>
              <h2 className="text-3xl font-semibold leading-tight">
                Create Your Store in 60 Seconds
              </h2>
              <p className="text-sm text-emerald-100/85 leading-relaxed">
                Zero setup fee. Every new store spins up in an isolated multi-tenant environment with
                live storefront hosting and your private Admin Console.
              </p>

              <ul className="space-y-3 pt-4">
                {[
                  "Isolated Medusa Sales Channel & Publishable Key",
                  "Instant Storefront at /s/<slug> + Custom Domain ready",
                  "Pre-installed 10 Industry Themes + Visual CMS Editor",
                  "7 Auto-Generated Legal Policies (Terms, Privacy, Refunds)",
                  "14-Day Free Trial — Upgrade or Cancel Anytime",
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 text-sm text-emerald-50">
                    <IconCheck className="w-4 h-4 text-[#E6C79C] mt-0.5 shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-black/25 border border-white/10 text-xs text-emerald-100/90 space-y-1">
              <div className="font-semibold text-[#E6C79C]">Live Onboarding Guarantee</div>
              <p>
                Need help importing products from CSV or Shopify? Message us right below — our team
                assists your launch at ₹0 cost.
              </p>
            </div>
          </div>

          {/* Right Store Provisioning Form */}
          <div className="lg:col-span-7 p-7 sm:p-10">
            {createdTenant ? (
              <div className="py-4 text-center sm:text-left">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-5 mx-auto sm:mx-0">
                  <IconCheck className="w-7 h-7" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-semibold text-stone-950 mb-2">
                  {createdTenant.store_name} is LIVE!
                </h3>
                <p className="text-sm sm:text-base text-stone-600 mb-7">
                  Your isolated sales channel, API keys, storefront theme, legal policies, and
                  starter products are provisioned and ready for orders.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left mb-7">
                  <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
                    <div className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider mb-1">
                      Instant Live Storefront
                    </div>
                    <div className="text-sm font-semibold text-stone-900 break-all mb-2">
                      {createdTenant.storefront_path}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy("url", `${window.location.origin}${createdTenant.storefront_path}`)
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D2B20] hover:underline"
                    >
                      <IconCopy className="w-3.5 h-3.5" />
                      {copiedField === "url" ? "Copied URL!" : "Copy Storefront URL"}
                    </button>
                  </div>

                  <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
                    <div className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider mb-1">
                      Merchant Login Email
                    </div>
                    <div className="text-sm font-semibold text-stone-900 break-all mb-2">
                      {createdTenant.owner_email}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy("email", createdTenant.owner_email)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D2B20] hover:underline"
                    >
                      <IconCopy className="w-3.5 h-3.5" />
                      {copiedField === "email" ? "Copied Email!" : "Copy Login Email"}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={createdTenant.storefront_path}
                    className="px-7 py-3.5 rounded-full bg-[#0D2B20] text-white text-sm font-semibold hover:bg-[#164232] transition-colors inline-flex items-center justify-center gap-2"
                  >
                    Open Live Storefront <IconArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href={`${MERCHANT_CONSOLE_URL}/login`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-7 py-3.5 rounded-full border border-stone-300 bg-white text-stone-900 text-sm font-semibold hover:bg-stone-50 transition-colors inline-flex items-center justify-center gap-2"
                  >
                    Open Merchant Admin Console <IconExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <h3 className="text-xl font-semibold text-[#141413]">
                    Launch Details &amp; Admin Credentials
                  </h3>
                  <p className="text-xs text-stone-500 mt-1">
                    No credit card required. Connect your custom domain later under Billing &amp; Domains.
                  </p>
                </div>

                {errorMsg && (
                  <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                    {errorMsg}
                  </div>
                )}

                <form onSubmit={handleCreateStore} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                        Brand / Store Name
                      </label>
                      <input
                        type="text"
                        required
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                        placeholder="e.g. Malabar Botanicals"
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D2B20]/20 focus:border-[#0D2B20]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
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
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0D2B20]/20 focus:border-[#0D2B20]"
                      />
                      <p className="mt-1 text-[11px] text-stone-500">
                        URL:{" "}
                        <span className="font-mono text-[#0D2B20] font-semibold">
                          /s/{effectiveSlug || "your-brand"}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                        Founder / Owner Name
                      </label>
                      <input
                        type="text"
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D2B20]/20 focus:border-[#0D2B20]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                        Merchant Login Email
                      </label>
                      <input
                        type="email"
                        required
                        value={ownerEmail}
                        onChange={(e) => setOwnerEmail(e.target.value)}
                        placeholder="founder@yourbrand.com"
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D2B20]/20 focus:border-[#0D2B20]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                        Console Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          minLength={8}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Min 8 characters"
                          className="w-full px-4 py-2.5 pr-16 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D2B20]/20 focus:border-[#0D2B20]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((p) => !p)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-stone-500 hover:text-stone-900"
                        >
                          {showPassword ? "Hide" : "Show"}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                        Selected Plan (14-Day Free Trial)
                      </label>
                      <select
                        value={selectedPlan}
                        onChange={(e) => setSelectedPlan(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D2B20]/20 focus:border-[#0D2B20]"
                      >
                        {plans.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} — ₹{p.monthly_price_inr}/mo (
                            {p.product_limit >= 10000 ? "Unlimited" : p.product_limit} products)
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <label className="flex items-start gap-3 p-3.5 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={seedSamples}
                      onChange={(e) => setSeedSamples(e.target.checked)}
                      className="w-4 h-4 mt-0.5 rounded border-stone-300 text-[#0D2B20] focus:ring-[#0D2B20]"
                    />
                    <span className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                      Pre-seed my store with 2 multi-currency showcase products and 7 ready legal
                      policies so I can test checkout right away
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-full bg-[#0D2B20] text-white text-sm font-semibold hover:bg-[#164232] disabled:opacity-60 transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <IconLoader2 className="w-4 h-4 animate-spin" />
                        Provisioning Storefront, API Keys &amp; Theme...
                      </>
                    ) : (
                      <>
                        Launch My Store Now <IconRocket className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 11. ATTRACTIVE HUMAN CONTACT & ENTERPRISE DEMO BOOKING SECTION */}
      {/* ================================================================== */}
      <section id="contact" className="py-20 px-5 sm:px-8 bg-[#F4F2EE] border-t border-stone-200/80">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Concierge Human Column */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A6B3F] block mb-2">
                PERSONALIZED ONBOARDING &amp; AGENCY SALES
              </span>
              <h2 className="text-3xl font-semibold tracking-tight text-[#141413] mb-3">
                Speak Directly With Our Commerce Engineers
              </h2>
              <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                Migrating 500+ products from Shopify, configuring white-label agency plans, or setting
                up custom Razorpay &amp; courier routing? Book a 1-on-1 live walkthrough.
              </p>
            </div>

            <div className="space-y-3.5 pt-2">
              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white border border-stone-200/90">
                <div className="w-9 h-9 rounded-xl bg-[#0D2B20]/8 text-[#0D2B20] flex items-center justify-center shrink-0">
                  <IconMail className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Direct Concierge Email
                  </div>
                  <div className="text-sm font-semibold text-stone-900">care@theecombuddy.in</div>
                  <div className="text-xs text-stone-500 mt-0.5">Average response within 2 hours</div>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white border border-stone-200/90">
                <div className="w-9 h-9 rounded-xl bg-[#0D2B20]/8 text-[#0D2B20] flex items-center justify-center shrink-0">
                  <IconPhone className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Phone &amp; WhatsApp Onboarding Desk
                  </div>
                  <div className="text-sm font-semibold text-stone-900">+91 98765 12345</div>
                  <div className="text-xs text-stone-500 mt-0.5">Mon – Sat: 9:00 AM – 7:00 PM IST</div>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white border border-stone-200/90">
                <div className="w-9 h-9 rounded-xl bg-[#0D2B20]/8 text-[#0D2B20] flex items-center justify-center shrink-0">
                  <IconMapPin className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Studio &amp; Engineering HQ
                  </div>
                  <div className="text-sm font-semibold text-stone-900">
                    Maker Maxity, BKC, Mumbai, MH 400051
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Attractive Interactive Contact / Book Demo Card */}
          <div className="lg:col-span-7 rounded-3xl bg-white border border-stone-200 shadow-sm p-7 sm:p-9 space-y-6">
            <div>
              <h3 className="text-xl font-semibold text-[#141413]">
                Book a Custom Demo or Ask About Migration
              </h3>
              <p className="text-xs text-stone-500 mt-1">
                Inquiries are saved directly to your Merchant Support Inbox for immediate follow-up.
              </p>
            </div>

            {/* Selectable Topic Chips */}
            <div className="flex flex-wrap gap-2">
              {[
                "Live Platform Demo",
                "Shopify Migration",
                "White-Label Agency Plan",
                "Custom Domain & SSL",
              ].map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setContactTopic(topic)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                    contactTopic === topic
                      ? "bg-[#0D2B20] text-white border-[#0D2B20]"
                      : "bg-stone-50 text-stone-600 border-stone-200 hover:border-stone-300"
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
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    Your Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="e.g. Arjun Nair"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D2B20]/20 focus:border-[#0D2B20]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    Work Email
                  </label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="arjun@brand.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D2B20]/20 focus:border-[#0D2B20]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Phone / WhatsApp Number (Optional)
                </label>
                <input
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D2B20]/20 focus:border-[#0D2B20]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Store &amp; Requirements
                </label>
                <textarea
                  rows={3}
                  required
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Share your current store URL, SKU count, courier requirements, or preferred demo slot..."
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D2B20]/20 focus:border-[#0D2B20]"
                />
              </div>

              <button
                type="submit"
                disabled={contactSubmitting}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#141413] hover:bg-[#0D2B20] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {contactSubmitting ? (
                  <>
                    <IconLoader2 className="w-4 h-4 animate-spin" /> Sending Inquiry...
                  </>
                ) : (
                  <>
                    Request Live Demo <IconArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* 12. PRE-SALES FAQ + AUTHORITATIVE SAAS FOOTER */}
      {/* ================================================================== */}
      <section className="py-16 px-5 sm:px-8 bg-white border-t border-stone-200">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-semibold text-center text-[#141413] mb-8">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-stone-200 border-y border-stone-200">
            {PRESALES_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={faq.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left font-semibold text-sm sm:text-base text-[#141413]"
                  >
                    <span>{faq.q}</span>
                    <span className="text-stone-400 font-mono text-lg leading-none">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-sm text-stone-600 leading-relaxed pr-6">{faq.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="bg-[#0D2B20] text-emerald-100/80 py-14 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-white/10">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5 text-white font-bold text-lg">
              <IconStore className="w-5 h-5 text-[#E6C79C]" />
              The Ecom Buddy Commerce OS
            </div>
            <p className="text-sm text-emerald-100/70 max-w-md leading-relaxed">
              Multi-tenant white-label e-commerce infrastructure built for modern Indian &amp; global
              brands. 0% transaction commission, full CMS customization, and isolated scalability.
            </p>
          </div>
          <div className="space-y-2 text-sm">
            <div className="text-xs font-bold uppercase tracking-wider text-[#E6C79C] mb-3">
              Platform
            </div>
            <div><a href="#advantages" className="hover:text-white transition-colors">Core Advantages</a></div>
            <div><a href="#compare" className="hover:text-white transition-colors">Shopify Comparison</a></div>
            <div><a href="#sop" className="hover:text-white transition-colors">Launch SOP Guide</a></div>
            <div><a href="#pricing" className="hover:text-white transition-colors">Pricing &amp; Plans</a></div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="text-xs font-bold uppercase tracking-wider text-[#E6C79C] mb-3">
              Live Access
            </div>
            <div><Link href="/" className="hover:text-white transition-colors">Live Flagship Store</Link></div>
            <div><a href="#store-builder" className="hover:text-white transition-colors">60-Second Store Builder</a></div>
            <div><a href="#contact" className="hover:text-white transition-colors">Book a Live Demo</a></div>
            <div>
              <a
                href={`${MERCHANT_CONSOLE_URL}/login`}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors"
              >
                Merchant Admin Login
              </a>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-emerald-100/60">
          <span>&copy; 2026 The Ecom Buddy. White-Label Commerce Infrastructure.</span>
          <span>INR • USD • AED • GBP • EUR Auto Geo-IP</span>
        </div>
      </footer>
    </div>
  );
}
