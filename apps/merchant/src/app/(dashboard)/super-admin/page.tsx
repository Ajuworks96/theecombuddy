"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  GlobeIcon,
  RefreshIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  ExternalLinkIcon,
  CreditCardIcon,
  LockIcon,
} from "@/components/icons";

const STOREFRONT_URL = (
  process.env.NEXT_PUBLIC_STOREFRONT_URL || "https://the-ecom-buddy-storefront.vercel.app"
).replace(/\/$/, "");

export default function SuperAdminPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleteConfirmSlug, setDeleteConfirmSlug] = useState("");
  const [deleting, setDeleting] = useState(false);

  const [rzpKeyId, setRzpKeyId] = useState("");
  const [rzpKeySecret, setRzpKeySecret] = useState("");
  const [savingRzp, setSavingRzp] = useState(false);

  const loadSuperAdmin = useCallback(async () => {
    setLoading(true);
    setError(null);
    setForbidden(false);
    try {
      const res = await fetch("/api/saas/super-admin", { cache: "no-store" });
      if (res.status === 403) {
        setForbidden(true);
        return;
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.message || `Failed to load Super Admin console (HTTP ${res.status})`);
      }
      setData(json);
    } catch (err: any) {
      setError(err?.message || "Failed to load Super Admin data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSuperAdmin();
  }, [loadSuperAdmin]);

  const handleUpdateTenant = async (
    tenantId: string,
    payload: { subscription_status?: string; plan_id?: string }
  ) => {
    setBusyId(tenantId);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/saas/super-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_tenant",
          tenant_id: tenantId,
          ...payload,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.message || "Could not update tenant");
      }
      setNotice(json.message || "Tenant updated successfully.");
      await loadSuperAdmin();
    } catch (err: any) {
      setError(err?.message || "Tenant update error");
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDeleteTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteTarget) return;
    if (deleteConfirmSlug.trim().toLowerCase() !== String(deleteTarget.slug || "").toLowerCase()) {
      setError(`Type "${deleteTarget.slug}" exactly to confirm permanent deletion.`);
      return;
    }
    setDeleting(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/saas/super-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete_tenant",
          tenant_id: deleteTarget.id,
          confirm_slug: deleteConfirmSlug.trim().toLowerCase(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.message || "Could not delete store");
      }
      setNotice(json.message || `Deleted ${deleteTarget.store_name} permanently.`);
      setDeleteTarget(null);
      setDeleteConfirmSlug("");
      await loadSuperAdmin();
    } catch (err: any) {
      setError(err?.message || "Failed to permanently delete store");
    } finally {
      setDeleting(false);
    }
  };

  const handleSavePlatformRazorpay = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingRzp(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/saas/super-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_platform_razorpay",
          key_id: rzpKeyId.trim(),
          key_secret: rzpKeySecret.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.message || "Razorpay verification failed");
      }
      setNotice(json.message || "Platform Razorpay keys verified & saved.");
      setRzpKeyId("");
      setRzpKeySecret("");
      await loadSuperAdmin();
    } catch (err: any) {
      setError(err?.message || "Failed to save Razorpay keys");
    } finally {
      setSavingRzp(false);
    }
  };

  if (forbidden) {
    return (
      <div className="max-w-2xl mx-auto mt-10 bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
          <LockIcon size={22} />
        </div>
        <h1 className="text-lg font-bold text-slate-900">Platform Super Admin Access Only</h1>
        <p className="text-xs text-slate-600">
          Your account manages your own store workspace. Switch back to your store dashboard or
          billing settings.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            href="/"
            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
          >
            Go to Dashboard
          </Link>
          <Link
            href="/billing"
            className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold"
          >
            Billing &amp; Domains
          </Link>
        </div>
      </div>
    );
  }

  if (loading && !data) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500">
          Loading SaaS Super Admin Control Panel...
        </div>
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const tenants: any[] = data?.tenants || [];
  const invoices: any[] = data?.invoices || [];
  const plans: any[] = data?.plans || [];
  const rzpInfo = data?.platform_razorpay || {};

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            <GlobeIcon size={22} className="text-blue-600" />
            SaaS Platform Super Admin Control Center
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor all merchant tenants, MRR growth, plan tiers, store suspensions, and platform billing keys.
          </p>
        </div>
        <button
          type="button"
          onClick={loadSuperAdmin}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
        >
          <RefreshIcon size={13} className={loading ? "animate-spin" : ""} />
          <span>Refresh Data</span>
        </button>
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

      {/* Platform KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Monthly Recurring Revenue",
            val: `₹${Number(kpis.mrr_inr || 0).toLocaleString("en-IN")}`,
            sub: `${kpis.active_tenants || 0} active paid stores`,
          },
          {
            label: "Registered Stores",
            val: kpis.total_tenants || 0,
            sub: `${kpis.trialing_tenants || 0} trialing • ${kpis.suspended_tenants || 0} suspended`,
          },
          {
            label: "Platform GMV Orders",
            val: kpis.total_platform_orders || 0,
            sub: `Across all merchant channels`,
          },
          {
            label: "Total Catalog SKUs",
            val: kpis.total_platform_products || 0,
            sub: `Collected billing: ₹${Number(kpis.total_revenue_inr || 0).toLocaleString("en-IN")}`,
          },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {card.label}
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1.5">{card.val}</div>
            <div className="text-xs text-slate-500 mt-1">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* All Tenants Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Active SaaS Merchant Stores ({tenants.length})
          </h2>
          <a
            href={`${STOREFRONT_URL}/saas`}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
          >
            Open Public Signup Portal <ExternalLinkIcon size={13} />
          </a>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 pr-4 font-semibold">Store</th>
                <th className="py-2.5 pr-4 font-semibold">Owner Email</th>
                <th className="py-2.5 pr-4 font-semibold">Domain / Slug</th>
                <th className="py-2.5 pr-4 font-semibold">Catalog / Orders</th>
                <th className="py-2.5 pr-4 font-semibold">Plan</th>
                <th className="py-2.5 pr-4 font-semibold">Status</th>
                <th className="py-2.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tenants.map((t) => {
                const isFlagship = t.id === "ten_flagship";
                const url = isFlagship ? STOREFRONT_URL : `${STOREFRONT_URL}/s/${t.slug}`;
                return (
                  <tr key={t.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4">
                      <div className="font-bold text-slate-900">{t.store_name}</div>
                      <div className="text-[11px] font-mono text-slate-400">{t.id}</div>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{t.owner_email}</td>
                    <td className="py-3 pr-4">
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono text-blue-600 hover:underline inline-flex items-center gap-1"
                      >
                        /s/{t.slug} <ExternalLinkIcon size={11} />
                      </a>
                      {t.custom_domain && (
                        <div className="text-[11px] font-mono text-emerald-700 mt-0.5">
                          {t.custom_domain}
                        </div>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-slate-700">
                      {t.products_count} / {t.product_limit >= 10000 ? "∞" : t.product_limit} SKUs
                      <div className="text-[11px] text-slate-500">{t.orders_count} orders</div>
                    </td>
                    <td className="py-3 pr-4">
                      <select
                        disabled={busyId === t.id}
                        value={t.plan_id}
                        onChange={(e) => handleUpdateTenant(t.id, { plan_id: e.target.value })}
                        className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs font-semibold capitalize"
                      >
                        {plans.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          t.subscription_status === "active"
                            ? "bg-emerald-100 text-emerald-800"
                            : t.subscription_status === "trialing"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {t.subscription_status}
                      </span>
                    </td>
                    <td className="py-3 text-right space-x-2">
                      {!isFlagship && (
                        <>
                          {t.subscription_status !== "active" && (
                            <button
                              type="button"
                              disabled={busyId === t.id}
                              onClick={() =>
                                handleUpdateTenant(t.id, { subscription_status: "active" })
                              }
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold"
                            >
                              Activate
                            </button>
                          )}
                          {t.subscription_status !== "suspended" && (
                            <button
                              type="button"
                              disabled={busyId === t.id}
                              onClick={() =>
                                handleUpdateTenant(t.id, { subscription_status: "suspended" })
                              }
                              className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-semibold"
                            >
                              Suspend
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busyId === t.id || deleting}
                            onClick={() => {
                              setDeleteTarget(t);
                              setDeleteConfirmSlug("");
                              setError(null);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold"
                          >
                            Delete
                          </button>
                        </>
                      )}
                      {isFlagship && (
                        <span className="text-[11px] text-slate-400 font-semibold">Protected</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Platform Razorpay Config + Recent Invoices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CreditCardIcon size={18} className="text-blue-600" />
              Platform SaaS Razorpay Billing Keys
            </h2>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                rzpInfo.configured
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {rzpInfo.configured ? `${rzpInfo.mode} (${rzpInfo.source})` : "Not Set"}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Used when merchant tenants pay for Starter, Growth, or Scale upgrades inside Billing &amp; Domains.
          </p>
          {rzpInfo.key_id_masked && (
            <div className="text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 font-mono text-slate-700">
              Active Key ID: {rzpInfo.key_id_masked}
            </div>
          )}
          <form onSubmit={handleSavePlatformRazorpay} className="space-y-3">
            <input
              type="text"
              value={rzpKeyId}
              onChange={(e) => setRzpKeyId(e.target.value)}
              placeholder="rzp_live_... or rzp_test_..."
              className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl"
            />
            <input
              type="password"
              value={rzpKeySecret}
              onChange={(e) => setRzpKeySecret(e.target.value)}
              placeholder="Platform Razorpay Key Secret"
              className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl"
            />
            <button
              type="submit"
              disabled={savingRzp}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-50"
            >
              {savingRzp ? "Verifying with Razorpay..." : "Verify & Save Platform Keys"}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">Recent SaaS Invoices</h2>
          {invoices.length === 0 ? (
            <p className="text-xs text-slate-500">No subscription invoices collected yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900">
                      {inv.store_name || inv.tenant_id} ({inv.plan_id})
                    </div>
                    <div className="font-mono text-[11px] text-slate-500">
                      {inv.id} &bull; {inv.payment_ref || "manual"}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-emerald-700">
                      ₹{Number(inv.amount_inr).toLocaleString("en-IN")}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {new Date(inv.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Permanent Delete Store Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-store-title"
        >
          <form
            onSubmit={handleConfirmDeleteTenant}
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-4"
          >
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold uppercase tracking-wider">
                Permanent Action
              </div>
              <h3 id="delete-store-title" className="text-lg font-bold text-slate-900">
                Delete &ldquo;{deleteTarget.store_name}&rdquo;?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                This permanently removes the store, merchant login (<span className="font-mono">{deleteTarget.owner_email}</span>),
                theme settings, policies, uploaded media, API keys,{" "}
                <strong className="text-slate-900">{deleteTarget.products_count ?? 0} product(s)</strong>, and{" "}
                <strong className="text-slate-900">{deleteTarget.orders_count ?? 0} order(s)</strong>. This cannot be undone.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Type <span className="font-mono text-rose-700">{deleteTarget.slug}</span> to confirm
              </label>
              <input
                type="text"
                autoFocus
                value={deleteConfirmSlug}
                onChange={(e) => setDeleteConfirmSlug(e.target.value)}
                placeholder={deleteTarget.slug}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => {
                  setDeleteTarget(null);
                  setDeleteConfirmSlug("");
                }}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={
                  deleting ||
                  deleteConfirmSlug.trim().toLowerCase() !== String(deleteTarget.slug || "").toLowerCase()
                }
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold disabled:opacity-40"
              >
                {deleting ? "Deleting..." : "Permanently Delete Store"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
