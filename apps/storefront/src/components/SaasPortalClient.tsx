"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";

const IconCheck = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
);
const IconSparkles = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z" /></svg>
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
const IconBarChart3 = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" /></svg>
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
      "Subdomain Storefront (<slug>.theecombuddy.com)",
      "Up to 25 Products",
      "Razorpay + COD Checkout",
      "Auto Geo-IP 5 Currencies",
      "0% Platform Transaction Fee",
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
      "Custom Domain + Free SSL",
      "Up to 250 Products",
      "Resend Email + WhatsApp Alerts",
      "Shiprocket & Delhivery Auto-Tracking",
      "Reviews & Discount Engine",
      "0% Platform Transaction Fee",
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
      "Custom Domain + Priority SSL",
      "Unlimited Products",
      "All Courier & Marketing Integrations",
      "Live Analytics + CSV Reports",
      "Priority Support",
    ],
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

  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [selectedPlan, setSelectedPlan] = useState<string>("growth");
  const [storeName, setStoreName] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [password, setPassword] = useState("");
  const [seedSamples, setSeedSamples] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdTenant, setCreatedTenant] = useState<any | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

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

  const scrollToBuilder = (planId?: string) => {
    if (planId) setSelectedPlan(planId);
    const el = document.getElementById("store-builder");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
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

  React.useEffect(() => {
    if (initialSection === "pricing") {
      document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" });
    } else if (initialSection === "builder") {
      document.getElementById("store-builder")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [initialSection]);

  const [activeCardIdx, setActiveCardIdx] = useState(0);

  const showcaseCards = [
    {
      eyebrow: "FLAGSHIP THEME",
      title: "Studio Bento & Skincare",
      metric: "Auto Geo-IP • 5 Currencies",
      badge: "0% Fee",
      image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=85",
    },
    {
      eyebrow: "DARK STUDIO EDITION",
      title: "Volt & Crescendo Audio",
      metric: "Razorpay + COD Ready",
      badge: "AWB Sync",
      image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=85",
    },
    {
      eyebrow: "ARTISAN CRAFT",
      title: "Custom Domain + Free SSL",
      metric: "Launch in 60 Seconds",
      badge: "Live CMS",
      image: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1000&q=85",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F8F8] text-[#111112]">
      {/* Architectural Chalk Header matching video frame 00:01 */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-[#F8F8F8]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/saas" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-full bg-[#111112] text-white flex items-center justify-center shadow-xs transition-transform group-hover:scale-105">
              <IconStore className="w-4 h-4" />
            </div>
            <span className="font-semibold tracking-tight text-[#111112] text-base">
              The Ecom Buddy
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium uppercase tracking-[0.16em] text-zinc-500">
            <a href="#features" className="hover:text-[#111112] transition-colors">
              Architecture
            </a>
            <a href="#pricing" className="hover:text-[#111112] transition-colors">
              Pricing
            </a>
            <Link href="/" className="hover:text-[#111112] transition-colors">
              Live Flagship Store
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={`${MERCHANT_CONSOLE_URL}/login`}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-[#111112] transition-colors px-3 py-1.5"
            >
              Console <IconExternalLink className="w-3 h-3" />
            </a>
            <button
              onClick={() => scrollToBuilder()}
              className="px-5 py-2 rounded-full bg-[#111112] text-white text-xs font-semibold hover:bg-zinc-800 transition-colors shadow-sm inline-flex items-center gap-1.5"
            >
              Launch Store <IconArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section: Chalk-White Canvas + Fanned Layered Cards + Activity Cluster (00:00–00:03) */}
      <section className="relative overflow-hidden bg-[#F8F8F8] border-b border-zinc-200">
        <div
          aria-hidden="true"
          className="hidden xl:block pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 [writing-mode:vertical-rl] text-[76px] font-bold tracking-tight text-[#111112] opacity-[0.035] select-none"
        >
          COMMERCE • OS
        </div>

        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 pb-10 sm:pt-16 sm:pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy & CTAs */}
            <div className="lg:col-span-6 space-y-6 relative z-10">
              <div className="flex flex-col gap-3">
                <span className="text-sm font-mono text-zinc-400 inline-block">&darr;</span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500">
                  CREATE YOUR OWN
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-semibold tracking-[-0.03em] leading-[1.04] text-[#111112]">
                <span className="block">The Ecom Buddy</span>
                <span className="block text-[#8F8F96] font-normal mt-1">
                  White-label store OS
                </span>
              </h1>

              <p className="text-sm sm:text-base text-zinc-600 max-w-md leading-relaxed">
                Launch an isolated, multi-currency storefront in 60 seconds — complete with 10
                editorial themes, Visual CMS editor, Razorpay + COD checkout, WhatsApp dispatches,
                and Shiprocket / Delhivery tracking.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={() => scrollToBuilder("growth")}
                  className="px-7 py-3.5 rounded-full bg-[#111112] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-zinc-800 transition-all shadow-md inline-flex items-center gap-2"
                >
                  Create Store <IconRocket className="w-3.5 h-3.5" />
                </button>
                <Link
                  href="/"
                  className="px-6 py-3.5 rounded-full bg-[#EFEFEF] hover:bg-zinc-200 text-[#111112] text-xs font-semibold uppercase tracking-[0.14em] transition-colors inline-flex items-center gap-2"
                >
                  Discover Demo <IconExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Right Interactive Fanned 3-Card Multi-Store Stack */}
            <div className="lg:col-span-6 flex flex-col items-center lg:items-end relative">
              <div className="relative w-full max-w-[460px] h-[310px] sm:h-[340px]">
                {showcaseCards.map((card, idx) => {
                  const rel = (idx - activeCardIdx + showcaseCards.length) % showcaseCards.length;
                  const cls = [
                    "z-30 translate-x-0 translate-y-0 rotate-[-2deg] scale-100 shadow-2xl",
                    "z-20 translate-x-6 sm:translate-x-10 translate-y-8 sm:translate-y-10 rotate-[2.5deg] scale-[0.95] shadow-xl opacity-95",
                    "z-10 translate-x-10 sm:translate-x-16 translate-y-16 sm:translate-y-20 rotate-[5deg] scale-[0.90] shadow-lg opacity-85",
                  ][rel] || "";

                  return (
                    <div
                      key={card.title}
                      onClick={() => setActiveCardIdx(idx)}
                      className={`absolute top-0 left-0 sm:left-4 w-[86%] sm:w-[82%] h-[225px] sm:h-[250px] rounded-[22px] overflow-hidden border border-black/10 cursor-pointer transition-all duration-500 ease-out hover:-translate-y-1.5 ${cls}`}
                    >
                      <img src={card.image} alt={card.title} className="w-full h-full object-cover object-center" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                      <div className="absolute top-3.5 right-3.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[10px] font-semibold uppercase tracking-wider text-zinc-900">
                        {card.badge}
                      </div>
                      <div className="absolute bottom-4 left-5 right-5 text-white flex items-end justify-between">
                        <div>
                          <span className="text-[10px] uppercase tracking-[0.18em] text-white/75 block">
                            {card.eyebrow}
                          </span>
                          <div className="text-base sm:text-lg font-semibold leading-tight mt-0.5">
                            {card.title}
                          </div>
                          <div className="text-[11px] text-white/80 font-mono mt-0.5">
                            {card.metric}
                          </div>
                        </div>
                        <span className="w-8 h-8 rounded-full bg-white text-[#111112] flex items-center justify-center text-xs font-bold shrink-0">
                          &rarr;
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Floating Recent Merchant Activity Pills (frame 00:02) */}
              <div className="mt-5 w-full max-w-[460px] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { name: "Studio Bento OS", sub: "0% Platform Commission", dot: "bg-emerald-500" },
                  { name: "Auto Geo-IP", sub: "INR • USD • AED • GBP • EUR", dot: "bg-amber-500" },
                ].map((pill) => (
                  <div
                    key={pill.name}
                    className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white border border-zinc-200/90 shadow-2xs"
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${pill.dot} shrink-0`} />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#111112] truncate">{pill.name}</div>
                      <div className="text-[10px] text-zinc-500 font-medium truncate">{pill.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Monochrome Integration Strip (frame 00:03 bottom border) */}
          <div className="mt-10 pt-6 border-t border-zinc-200 flex flex-wrap items-center justify-between gap-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
            <span>Razorpay + COD</span>
            <span>Shiprocket</span>
            <span>Delhivery</span>
            <span>WhatsApp Cloud</span>
            <span>Resend SSL</span>
            <span>Medusa Multi-Tenant</span>
          </div>
        </div>
      </section>

      {/* Dark Carbon Black Bento Architectural Features Section (00:04–00:09) */}
      <section id="features" className="py-20 px-5 sm:px-8 bg-[#111112] text-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 mb-8 border-b border-white/10">
            <div className="max-w-xl">
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-400 block mb-2">
                ALL-IN-ONE PLATFORM
              </span>
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-white">
                One Operating System for Modern D2C Brands
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-md leading-relaxed">
              Every merchant receives an isolated PostgreSQL + Medusa sales channel, custom domain SSL,
              visual theme CMS, and independent payment &amp; courier keys.
            </p>
          </div>

          {/* Asymmetric 12-Col Carbon Bento Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left 4 Cols */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <div className="relative overflow-hidden rounded-[24px] border border-white/10 bg-[#1B1B1D] p-6 min-h-[225px] flex flex-col justify-between group">
                <img
                  src="https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80"
                  alt="Zero commission commerce"
                  className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />
                <span className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65">
                  ZERO PLATFORM FEE
                </span>
                <div className="relative z-10">
                  <div className="text-2xl font-semibold tracking-tight">Direct Payouts</div>
                  <p className="text-xs text-white/75 mt-1">
                    Bring your own Razorpay + COD keys. Keep 100% of your revenue.
                  </p>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-[24px] border border-white/10 bg-[#1B1B1D] p-6 min-h-[265px] flex-1 flex flex-col justify-between group">
                <img
                  src="https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80"
                  alt="Trusted stores"
                  className="absolute inset-0 w-full h-full object-cover opacity-45 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/25" />
                <span className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65">
                  28,000+ PIN CODES
                </span>
                <div className="relative z-10">
                  <div className="text-3xl sm:text-4xl font-semibold tracking-tight tabular-nums">
                    Auto AWB
                  </div>
                  <p className="text-xs text-white/75 mt-1">
                    Built-in Shiprocket &amp; Delhivery pickup scheduling + live tracking milestones.
                  </p>
                </div>
              </div>
            </div>

            {/* Right 8 Cols */}
            <div className="lg:col-span-8 grid grid-cols-12 gap-4">
              <div className="col-span-12 relative overflow-hidden rounded-[24px] border border-white/10 bg-[#1B1B1D] p-6 sm:p-8 min-h-[215px] flex flex-col justify-between group">
                <img
                  src="https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=80"
                  alt="Multi-currency Geo-IP"
                  className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/20" />
                <span className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65">
                  AUTO GEO-IP CURRENCY ENGINE
                </span>
                <div className="relative z-10 max-w-md">
                  <div className="text-3xl sm:text-5xl font-semibold tracking-tight tabular-nums">
                    5 Currencies
                  </div>
                  <p className="text-xs sm:text-sm text-white/75 mt-1.5">
                    Visitor country automatically serves INR, USD, AED, GBP, or EUR at SSR render time.
                  </p>
                </div>
              </div>

              <div className="col-span-12 sm:col-span-6 relative overflow-hidden rounded-[24px] border border-white/10 bg-[#1B1B1D] p-6 min-h-[150px] flex flex-col justify-between group">
                <img
                  src="https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=80"
                  alt="10 storefront themes"
                  className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />
                <span className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65">
                  VISUAL CMS
                </span>
                <div className="relative z-10">
                  <div className="text-xl font-semibold">10 Real Themes</div>
                  <p className="text-xs text-white/75">Drag, edit content &amp; publish live</p>
                </div>
              </div>

              <div className="col-span-12 sm:col-span-6 relative overflow-hidden rounded-[24px] border border-white/10 bg-[#1B1B1D] p-6 min-h-[150px] flex flex-col justify-between group">
                <img
                  src="https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=80"
                  alt="WhatsApp and Email alerts"
                  className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />
                <span className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65">
                  AUTOMATION
                </span>
                <div className="relative z-10">
                  <div className="text-xl font-semibold">WhatsApp &amp; Resend</div>
                  <p className="text-xs text-white/75">Instant order &amp; dispatch dispatches</p>
                </div>
              </div>

              <div className="col-span-12 sm:col-span-7 relative overflow-hidden rounded-[24px] border border-white/10 bg-[#1B1B1D] p-6 min-h-[175px] flex flex-col justify-between group">
                <img
                  src="https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=80"
                  alt="Custom domain SSL"
                  className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />
                <span className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65">
                  CUSTOM DOMAINS
                </span>
                <div className="relative z-10">
                  <div className="text-xl font-semibold">White-label shop.yourbrand.com + SSL</div>
                  <p className="text-xs text-white/75">One CNAME record or instant /s/slug hosting</p>
                </div>
              </div>

              <div className="col-span-12 sm:col-span-5 relative overflow-hidden rounded-[24px] border border-white/10 bg-[#1B1B1D] p-6 min-h-[175px] flex flex-col justify-between group">
                <img
                  src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80"
                  alt="60 second store launch"
                  className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />
                <span className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65">
                  ISOLATED PROVISIONING
                </span>
                <div className="relative z-10">
                  <div className="text-3xl sm:text-4xl font-semibold tabular-nums">60 sec</div>
                  <p className="text-xs text-white/75">Ready-to-sell storefront &amp; admin</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Plans */}
      <section id="pricing" className="py-20 px-5 sm:px-8 bg-[#F8F8F8]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500 block mb-2">
                TRANSPARENT BILLING
              </span>
              <h2 className="text-3xl font-semibold text-[#111112] mb-2">
                Simple Plans, Zero Hidden Commission
              </h2>
              <p className="text-zinc-600 text-sm sm:text-base">
                Start with a 14-day free trial. Upgrade seamlessly inside your Merchant Dashboard.
              </p>
            </div>
            <div className="inline-flex p-1 rounded-full bg-zinc-200/80 self-start">
              <button
                type="button"
                onClick={() => setCurrency("INR")}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  currency === "INR" ? "bg-white text-[#111112] shadow-xs" : "text-zinc-600"
                }`}
              >
                INR (₹)
              </button>
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  currency === "USD" ? "bg-white text-[#111112] shadow-xs" : "text-zinc-600"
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
                  className={`relative rounded-[26px] p-8 transition-all flex flex-col justify-between ${
                    isPopular
                      ? "bg-[#111112] text-white shadow-2xl border border-zinc-800"
                      : "bg-white text-[#111112] border border-zinc-200 shadow-xs"
                  }`}
                >
                  {isPopular && (
                    <span className="absolute -top-3.5 left-8 px-3.5 py-1 rounded-full bg-white text-[#111112] text-[10px] font-bold uppercase tracking-wider shadow">
                      Most Popular
                    </span>
                  )}
                  <div>
                    <h3 className={`text-xl font-semibold mb-1.5 ${isPopular ? "text-white" : "text-[#111112]"}`}>{plan.name}</h3>
                    <p className={`text-sm mb-6 min-h-[40px] ${isPopular ? "text-zinc-400" : "text-zinc-600"}`}>{plan.tagline}</p>

                    <div className="flex items-baseline gap-1.5 mb-7 font-price tabular-nums">
                      <span className={`text-4xl font-bold ${isPopular ? "text-white" : "text-[#111112]"}`}>{price}</span>
                      <span className={`text-sm ${isPopular ? "text-zinc-400" : "text-zinc-500"}`}>/ month</span>
                    </div>

                    <ul className="space-y-3 mb-8">
                      {(plan.features || []).map((f) => (
                        <li key={f} className={`flex items-start gap-2.5 text-sm ${isPopular ? "text-zinc-200" : "text-zinc-700"}`}>
                          <IconCheck className={`w-4 h-4 mt-0.5 shrink-0 ${isPopular ? "text-white" : "text-[#111112]"}`} />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollToBuilder(plan.id)}
                    className={`w-full py-3 rounded-full text-sm font-semibold transition-all ${
                      isPopular
                        ? isSelected
                          ? "bg-white text-[#111112] shadow-sm"
                          : "bg-white/90 text-[#111112] hover:bg-white"
                        : isSelected
                          ? "bg-[#111112] text-white shadow-sm"
                          : "bg-zinc-100 text-[#111112] hover:bg-zinc-200"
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

      {/* 60-Second Self-Serve Store Builder */}
      <section id="store-builder" className="pb-24 px-5 sm:px-8 bg-[#F8F8F8]">
        <div className="max-w-4xl mx-auto rounded-[28px] bg-white border border-zinc-200 shadow-sm p-6 sm:p-10">
          {createdTenant ? (
            <div className="text-center py-6">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-5">
                <IconCheck className="w-7 h-7" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-stone-950 mb-2">
                {createdTenant.store_name} is LIVE!
              </h2>
              <p className="text-sm sm:text-base text-stone-600 max-w-xl mx-auto mb-8">
                Your isolated sales channel, API keys, personalized theme, legal policies, and
                starter catalog are provisioned and ready for orders.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left max-w-2xl mx-auto mb-8">
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
                  <div className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-1">
                    Instant Live Storefront
                  </div>
                  <div className="text-sm font-semibold text-stone-900 break-all mb-2">
                    {createdTenant.storefront_path}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        "url",
                        `${window.location.origin}${createdTenant.storefront_path}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800 hover:underline"
                  >
                    <IconCopy className="w-3.5 h-3.5" />
                    {copiedField === "url" ? "Copied URL!" : "Copy Storefront URL"}
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
                  <div className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-1">
                    Merchant Login Email
                  </div>
                  <div className="text-sm font-semibold text-stone-900 break-all mb-2">
                    {createdTenant.owner_email}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy("email", createdTenant.owner_email)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800 hover:underline"
                  >
                    <IconCopy className="w-3.5 h-3.5" />
                    {copiedField === "email" ? "Copied Email!" : "Copy Login Email"}
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <a
                  href={createdTenant.storefront_path}
                  className="px-7 py-3.5 rounded-full bg-emerald-950 text-white text-sm font-semibold hover:bg-emerald-900 transition-colors inline-flex items-center justify-center gap-2"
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
              <div className="mb-8">
                <span className="text-xs font-semibold uppercase tracking-widest text-emerald-800">
                  Instant Provisioning
                </span>
                <h2 className="text-2xl sm:text-3xl font-semibold text-stone-950 mt-1 mb-2">
                  Create Your Store in 60 Seconds
                </h2>
                <p className="text-sm text-stone-600">
                  No credit card required. Start on your instant URL and connect your custom
                  domain anytime from Merchant Console &rarr; Billing &amp; Domains.
                </p>
              </div>

              {errorMsg && (
                <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleCreateStore} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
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
                      className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-900/20 focus:border-emerald-900"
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
                      className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-900/20 focus:border-emerald-900"
                    />
                    <p className="mt-1.5 text-xs text-stone-500">
                      Live at{" "}
                      <span className="font-mono text-emerald-900">
                        /s/{effectiveSlug || "your-store"}
                      </span>{" "}
                      &bull; Custom Domain ready
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                      Founder / Owner Name
                    </label>
                    <input
                      type="text"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-900/20 focus:border-emerald-900"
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
                      className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-900/20 focus:border-emerald-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                      Merchant Console Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-900/20 focus:border-emerald-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                      Selected Plan (14-Day Free Trial)
                    </label>
                    <select
                      value={selectedPlan}
                      onChange={(e) => setSelectedPlan(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-900/20 focus:border-emerald-900"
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

                <label className="flex items-center gap-3 p-3.5 rounded-xl bg-stone-50 border border-stone-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={seedSamples}
                    onChange={(e) => setSeedSamples(e.target.checked)}
                    className="w-4 h-4 rounded border-stone-300 text-emerald-900 focus:ring-emerald-900"
                  />
                  <span className="text-sm text-stone-700">
                    Pre-seed my store with 2 showcase products (multi-currency INR/USD/AED/GBP/EUR)
                    and 7 legal policies so I can test checkout immediately
                  </span>
                </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-4 rounded-full bg-[#111112] text-white text-sm font-semibold hover:bg-zinc-800 disabled:opacity-60 transition-all shadow-md flex items-center justify-center gap-2"
                  >
                  {submitting ? (
                    <>
                      <IconLoader2 className="w-4 h-4 animate-spin" />
                      Provisioning Storefront, API Keys &amp; Theme...
                    </>
                  ) : (
                    <>
                      Launch My Store Now <IconArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
