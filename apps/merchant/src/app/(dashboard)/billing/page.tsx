"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  CreditCardIcon,
  GlobeIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  RefreshIcon,
  ExternalLinkIcon,
  CopyIcon,
  CheckIcon,
} from "@/components/icons";

const STOREFRONT_URL = (
  process.env.NEXT_PUBLIC_STOREFRONT_URL || "https://the-ecom-buddy-storefront.vercel.app"
).replace(/\/$/, "");

declare global {
  interface Window {
    Razorpay?: any;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function BillingAndDomainsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [domainInput, setDomainInput] = useState("");
  const [domainBusy, setDomainBusy] = useState(false);
  const [dnsStatus, setDnsStatus] = useState<any>(null);
  const [upgradingPlan, setUpgradingPlan] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const fetchTenant = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/saas/tenant", { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.message || `Failed to load SaaS billing profile (HTTP ${res.status})`);
      }
      setData(json);
      setDomainInput(json.tenant?.custom_domain || "");
    } catch (err: any) {
      setError(err?.message || "Failed to load tenant profile");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTenant();
  }, [fetchTenant]);

  const handleCopy = (label: string, val: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(val);
      setCopiedKey(label);
      setTimeout(() => setCopiedKey(null), 1600);
    }
  };

  const handleSaveDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    setDomainBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/saas/tenant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_domain",
          custom_domain: domainInput.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.message || "Could not update custom domain");
      }
      setDnsStatus(json.dns_details || null);
      setNotice(json.message || "Domain settings updated.");
      await fetchTenant();
    } catch (err: any) {
      setError(err?.message || "Domain update failed");
    } finally {
      setDomainBusy(false);
    }
  };

  const handleUpgrade = async (planId: string) => {
    setUpgradingPlan(planId);
    setError(null);
    setNotice(null);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        throw new Error("Could not load Razorpay Checkout SDK. Check network access.");
      }

      const ordRes = await fetch("/api/saas/tenant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create_upgrade_order", plan_id: planId }),
      });
      const ordJson = await ordRes.json().catch(() => ({}));
      if (!ordRes.ok) {
        throw new Error(ordJson.message || "Failed to initiate subscription payment");
      }

      const rzp = new window.Razorpay({
        key: ordJson.key_id,
        amount: ordJson.amount,
        currency: ordJson.currency || "INR",
        name: "The Ecom Buddy Cloud SaaS",
        description: `Upgrade ${data?.tenant?.store_name || "Store"} to ${ordJson.plan?.name || planId}`,
        order_id: ordJson.order_id,
        prefill: {
          name: data?.tenant?.owner_name || "",
          email: data?.tenant?.owner_email || "",
        },
        handler: async (resp: any) => {
          try {
            const verRes = await fetch("/api/saas/tenant", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                action: "verify_upgrade_payment",
                plan_id: planId,
                razorpay_order_id: resp.razorpay_order_id,
                razorpay_payment_id: resp.razorpay_payment_id,
                razorpay_signature: resp.razorpay_signature,
              }),
            });
            const verJson = await verRes.json().catch(() => ({}));
            if (!verRes.ok) {
              setError(verJson.message || "Subscription payment verification failed.");
            } else {
              setNotice(verJson.message || "Plan upgraded cleanly!");
              await fetchTenant();
            }
          } catch (vErr: any) {
            setError(vErr?.message || "Verification failed");
          } finally {
            setUpgradingPlan(null);
          }
        },
        modal: {
          ondismiss: () => setUpgradingPlan(null),
        },
      });
      rzp.open();
    } catch (err: any) {
      setError(err?.message || "Upgrade initialization error");
      setUpgradingPlan(null);
    }
  };

  if (loading && !data) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500">
          Loading store subscription &amp; domain workspace...
        </div>
      </div>
    );
  }

  const tenant = data?.tenant;
  const usage = data?.usage || { products_count: 0, products_limit: 25, orders_count: 0 };
  const plans: any[] = data?.plans || [];
  const invoices: any[] = data?.invoices || [];
  const storePreviewUrl =
    tenant?.slug === "flagship" ? STOREFRONT_URL : `${STOREFRONT_URL}/s/${tenant?.slug}`;
  const productPct = Math.min(
    100,
    Math.round((usage.products_count / Math.max(1, usage.products_limit)) * 100)
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            <CreditCardIcon size={22} className="text-blue-600" />
            Subscription Billing &amp; White-Label Domains
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your SaaS plan quota, custom domain DNS SSL, and view platform subscription invoices.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href={storePreviewUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <span>Open Live Storefront</span>
            <ExternalLinkIcon size={14} />
          </a>
          <button
            type="button"
            onClick={fetchTenant}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            <RefreshIcon size={13} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center gap-2">
          <AlertCircleIcon size={16} className="text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircleIcon size={16} className="text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Store Identity & Plan Quota Summary */}
      {tenant && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Active Plan
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase ${
                  tenant.subscription_status === "active"
                    ? "bg-emerald-100 text-emerald-800"
                    : tenant.subscription_status === "trialing"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-rose-100 text-rose-800"
                }`}
              >
                {tenant.subscription_status}
              </span>
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {tenant.plan_name || tenant.plan_id}{" "}
              <span className="text-sm font-medium text-slate-500">
                (₹{Number(tenant.monthly_price_inr || 0).toLocaleString("en-IN")}/mo)
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {tenant.subscription_status === "trialing" && tenant.trial_ends_at
                ? `Free trial valid until ${new Date(tenant.trial_ends_at).toLocaleDateString()}`
                : tenant.current_period_end
                ? `Active billing period until ${new Date(tenant.current_period_end).toLocaleDateString()}`
                : "Managed SaaS workspace"}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Catalog Usage Quota
              </span>
              <span className="text-xs font-semibold text-slate-700">
                {usage.products_count} /{" "}
                {usage.products_limit >= 10000 ? "Unlimited" : usage.products_limit}
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{ width: `${usage.products_limit >= 10000 ? 12 : productPct}%` }}
              />
            </div>
            <p className="text-xs text-slate-500">
              Orders processed across this store channel:{" "}
              <strong className="text-slate-800">{usage.orders_count}</strong>
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Tenant API &amp; Store URL
            </span>
            <div className="flex items-center justify-between gap-2 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 text-xs">
              <span className="font-mono text-slate-700 truncate">{storePreviewUrl}</span>
              <button
                type="button"
                onClick={() => handleCopy("store", storePreviewUrl)}
                className="text-blue-600 hover:text-blue-700 shrink-0"
                title="Copy URL"
              >
                {copiedKey === "store" ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 text-xs">
              <span className="font-mono text-slate-600 truncate">
                {tenant.publishable_api_key}
              </span>
              <button
                type="button"
                onClick={() => handleCopy("pk", tenant.publishable_api_key)}
                className="text-blue-600 hover:text-blue-700 shrink-0"
                title="Copy Publishable Key"
              >
                {copiedKey === "pk" ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom White-Label Domain Connector */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <GlobeIcon size={18} className="text-blue-600" />
              White-Label Custom Domain &amp; SSL
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Connect your own domain (e.g. <code className="text-slate-700">shop.yourbrand.com</code>)
              for full white-label branding.
            </p>
          </div>
          {!tenant?.custom_domain_allowed && tenant?.plan_id === "starter" && (
            <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
              Requires Growth / Scale Plan
            </span>
          )}
        </div>

        <form onSubmit={handleSaveDomain} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={domainInput}
            onChange={(e) => setDomainInput(e.target.value)}
            placeholder="shop.yourbrand.com"
            className="flex-1 px-4 py-2.5 text-sm border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={domainBusy}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors disabled:opacity-50"
          >
            {domainBusy ? "Checking DNS..." : "Save & Verify DNS"}
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600">
          <div>
            <div className="font-semibold text-slate-800 mb-1">
              Subdomain Record (e.g. shop.yourbrand.com)
            </div>
            <div>
              Type: <span className="font-mono font-semibold text-slate-900">CNAME</span> &bull;
              Host: <span className="font-mono text-slate-900">shop</span> &bull; Target:{" "}
              <span className="font-mono font-semibold text-blue-700">cname.vercel-dns.com</span>
            </div>
          </div>
          <div>
            <div className="font-semibold text-slate-800 mb-1">
              Apex Domain Record (e.g. yourbrand.com)
            </div>
            <div>
              Type: <span className="font-mono font-semibold text-slate-900">A</span> &bull; Host:{" "}
              <span className="font-mono text-slate-900">@</span> &bull; Target:{" "}
              <span className="font-mono font-semibold text-blue-700">76.76.21.21</span>
            </div>
          </div>
        </div>

        {dnsStatus && (
          <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
            DNS Lookup Result:{" "}
            <strong className={dnsStatus.verified ? "text-emerald-700" : "text-amber-700"}>
              {dnsStatus.verified ? "Verified & Routable" : "Awaiting DNS Propagation"}
            </strong>{" "}
            {dnsStatus.cname_records?.length > 0 &&
              `(CNAME: ${dnsStatus.cname_records.join(", ")})`}{" "}
            {dnsStatus.a_records?.length > 0 && `(A: ${dnsStatus.a_records.join(", ")})`}
          </div>
        )}
      </div>

      {/* Plans Upgrade Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-5">
        <div>
          <h2 className="text-base font-bold text-slate-900">Upgrade SaaS Plan</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Instant activation via Razorpay subscription checkout.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plans.map((p) => {
            const isCurrent = tenant?.plan_id === p.id && tenant?.subscription_status === "active";
            return (
              <div
                key={p.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between ${
                  isCurrent
                    ? "border-blue-600 bg-blue-50/30"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-base font-bold text-slate-900">{p.name}</h3>
                    {isCurrent && (
                      <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold uppercase">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="text-2xl font-bold text-slate-900 mb-2">
                    ₹{Number(p.monthly_price_inr).toLocaleString("en-IN")}
                    <span className="text-xs font-normal text-slate-500"> / mo</span>
                  </div>
                  <p className="text-xs text-slate-500 mb-4">{p.tagline}</p>
                  <ul className="space-y-2 mb-5">
                    {(p.features || []).map((f: string) => (
                      <li key={f} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircleIcon size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={isCurrent || upgradingPlan === p.id}
                  onClick={() => handleUpgrade(p.id)}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    isCurrent
                      ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                      : "bg-slate-900 hover:bg-slate-800 text-white"
                  }`}
                >
                  {isCurrent
                    ? "Current Active Plan"
                    : upgradingPlan === p.id
                    ? "Opening Razorpay..."
                    : `Activate ${p.name} — ₹${Number(p.monthly_price_inr).toLocaleString("en-IN")}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">Subscription Invoices</h2>
        {invoices.length === 0 ? (
          <p className="text-xs text-slate-500">
            No paid invoices yet. Trialing stores are billed upon upgrading to an active plan.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 pr-4 font-semibold">Invoice ID</th>
                  <th className="py-2.5 pr-4 font-semibold">Plan</th>
                  <th className="py-2.5 pr-4 font-semibold">Amount</th>
                  <th className="py-2.5 pr-4 font-semibold">Payment Ref</th>
                  <th className="py-2.5 pr-4 font-semibold">Status</th>
                  <th className="py-2.5 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="py-3 pr-4 font-mono text-slate-800">{inv.id}</td>
                    <td className="py-3 pr-4 capitalize font-semibold">{inv.plan_id}</td>
                    <td className="py-3 pr-4 font-semibold">
                      ₹{Number(inv.amount_inr).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 pr-4 font-mono text-slate-500">{inv.payment_ref || "—"}</td>
                    <td className="py-3 pr-4">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase">
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 text-slate-500">
                      {new Date(inv.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
