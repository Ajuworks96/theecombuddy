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

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-900">
      {/* Top SaaS Navigation */}
      <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#FAF9F6]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/saas" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-950 text-amber-300 flex items-center justify-center shadow-sm">
              <IconStore className="w-4 h-4" />
            </div>
            <div>
              <span className="font-semibold tracking-tight text-stone-950 text-base">
                The Ecom Buddy
              </span>
              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-emerald-100 text-emerald-900">
                Cloud SaaS
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600">
            <a href="#features" className="hover:text-stone-950 transition-colors">
              Platform Features
            </a>
            <a href="#pricing" className="hover:text-stone-950 transition-colors">
              Pricing
            </a>
            <Link href="/" className="hover:text-stone-950 transition-colors">
              Live Demo Store
            </Link>
            <a
              href={`${MERCHANT_CONSOLE_URL}/login`}
              target="_blank"
              rel="noreferrer"
              className="hover:text-stone-950 transition-colors inline-flex items-center gap-1"
            >
              Merchant Login <IconExternalLink className="w-3.5 h-3.5" />
            </a>
          </nav>

          <button
            onClick={() => scrollToBuilder()}
            className="px-4 py-2 rounded-full bg-emerald-950 text-white text-sm font-medium hover:bg-emerald-900 transition-colors shadow-sm inline-flex items-center gap-1.5"
          >
            Start Free Trial <IconArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 px-5 sm:px-8">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-medium text-stone-700 shadow-xs mb-7">
            <IconSparkles className="w-3.5 h-3.5 text-amber-600" />
            14-Day Free Trial • 0% Platform Transaction Fees • Launch in 60 Seconds
          </div>

          <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight text-stone-950 leading-[1.08] mb-6">
            Launch Your White-Label{" "}
            <span className="text-emerald-900">Global D2C Store</span> in One Click
          </h1>

          <p className="text-base sm:text-xl text-stone-600 max-w-3xl mx-auto leading-relaxed mb-10">
            Everything modern commerce brands need out of the box: multi-currency Geo-IP
            conversion across INR, USD, AED, GBP &amp; EUR, Razorpay + COD checkout, Shiprocket
            &amp; Delhivery tracking, WhatsApp notifications, and custom domains.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => scrollToBuilder("growth")}
              className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-emerald-950 text-white text-sm font-semibold hover:bg-emerald-900 transition-all shadow-md inline-flex items-center justify-center gap-2"
            >
              Launch Your Store Now <IconRocket className="w-4 h-4" />
            </button>
            <Link
              href="/"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-white border border-stone-300 text-stone-800 text-sm font-semibold hover:bg-stone-50 transition-colors inline-flex items-center justify-center gap-2"
            >
              Explore Live Flagship Demo <IconExternalLink className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Platform Highlights */}
      <section id="features" className="py-16 px-5 sm:px-8 border-y border-stone-200/80 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-semibold text-stone-950 mb-3">
              One Operating System for High-Growth Brands
            </h2>
            <p className="text-sm sm:text-base text-stone-600">
              Every tenant receives an isolated Medusa sales channel, dedicated publishable API
              key, custom storefront theme studio, and independent Razorpay &amp; courier keys.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: IconGlobe,
                title: "Auto Geo-IP 5-Currency Pricing",
                desc: "Automatically serves INR, AED, USD, GBP, or EUR based on visitor country with clean tabular price formatting.",
              },
              {
                icon: IconCreditCard,
                title: "Bring Your Own Razorpay + COD",
                desc: "Connect your own Razorpay Live or Test keys for direct settlements to your bank account with zero platform commission.",
              },
              {
                icon: IconTruck,
                title: "Shiprocket & Delhivery Built-In",
                desc: "One-click AWB generation, live courier tracking milestones, and automatic pickup scheduling per store.",
              },
              {
                icon: IconMessageSquare,
                title: "WhatsApp & Resend Email Alerts",
                desc: "Instant order confirmation & shipment tracking dispatches via Meta WhatsApp Cloud API and Resend.",
              },
              {
                icon: IconShieldCheck,
                title: "Custom Domain + Free SSL",
                desc: "Start immediately on /s/<slug> or <slug>.theecombuddy.com, then map shop.yourbrand.com with one CNAME record.",
              },
              {
                icon: IconBarChart3,
                title: "Live Analytics & Theme Studio",
                desc: "Customize presets, banners, colors, policies, and export currency-wise revenue CSV reports anytime.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-6 rounded-2xl border border-stone-200/90 bg-[#FAF9F6] hover:border-emerald-900/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-950/5 text-emerald-900 flex items-center justify-center mb-4">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-stone-950 mb-2">{item.title}</h3>
                <p className="text-sm text-stone-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Plans */}
      <section id="pricing" className="py-20 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <h2 className="text-3xl font-semibold text-stone-950 mb-2">
                Simple, Transparent SaaS Pricing
              </h2>
              <p className="text-stone-600 text-sm sm:text-base">
                Start with a 14-day free trial. Upgrade seamlessly with Razorpay inside your
                Merchant Dashboard.
              </p>
            </div>
            <div className="inline-flex p-1 rounded-full bg-stone-200/70 self-start">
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
                  className={`relative rounded-3xl p-8 bg-white border transition-all flex flex-col justify-between ${
                    isPopular
                      ? "border-emerald-900 shadow-lg ring-1 ring-emerald-900/10"
                      : "border-stone-200 shadow-xs"
                  }`}
                >
                  {isPopular && (
                    <span className="absolute -top-3.5 left-8 px-3 py-1 rounded-full bg-emerald-950 text-amber-300 text-xs font-semibold tracking-wide">
                      Most Popular
                    </span>
                  )}
                  <div>
                    <h3 className="text-xl font-semibold text-stone-950 mb-1.5">{plan.name}</h3>
                    <p className="text-sm text-stone-600 mb-6 min-h-[40px]">{plan.tagline}</p>

                    <div className="flex items-baseline gap-1.5 mb-7 font-price tabular-nums">
                      <span className="text-4xl font-bold text-stone-950">{price}</span>
                      <span className="text-sm text-stone-500">/ month</span>
                    </div>

                    <ul className="space-y-3 mb-8">
                      {(plan.features || []).map((f) => (
                        <li key={f} className="flex items-start gap-2.5 text-sm text-stone-700">
                          <IconCheck className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollToBuilder(plan.id)}
                    className={`w-full py-3 rounded-full text-sm font-semibold transition-all ${
                      isSelected
                        ? "bg-emerald-950 text-white shadow-sm"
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

      {/* 60-Second Self-Serve Store Builder */}
      <section id="store-builder" className="pb-24 px-5 sm:px-8">
        <div className="max-w-4xl mx-auto rounded-3xl bg-white border border-stone-200 shadow-sm p-6 sm:p-10">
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
                  className="w-full py-4 rounded-full bg-emerald-950 text-white text-sm font-semibold hover:bg-emerald-900 disabled:opacity-60 transition-all shadow-md flex items-center justify-center gap-2"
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
