"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  AnalyticsIcon,
  OrdersIcon,
  CustomersIcon,
  ReviewsIcon,
  RefreshIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  ArrowUpRightIcon,
} from "@/components/icons";
import { formatCurrency } from "@/lib/formatters";

interface AnalyticsData {
  period_days: number;
  total_orders: number;
  active_orders: number;
  status_breakdown: {
    pending: number;
    completed: number;
    canceled: number;
    other: number;
  };
  revenue_by_currency: Record<string, { gross: number; orders: number; aov: number }>;
  daily_series: Array<{ date: string; orders: number; revenueInr: number; otherOrders: number }>;
  top_products: Array<{ title: string; units: number; revenues: Record<string, number> }>;
  customers_count: number;
  reviews: { total: number; approved: number; average_rating: number };
  newsletter_subscribers: number;
  contact_inquiries: number;
  generated_at: string;
}

export default function AnalyticsPage() {
  const [days, setDays] = useState<number>(30);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/analytics?days=${days}`);
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || `Failed to load analytics (HTTP ${res.status})`);
      }
      const json = (await res.json()) as AnalyticsData;
      setData(json);
    } catch (err: any) {
      setError(err?.message || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleExportCsv = () => {
    if (!data) return;
    const lines = [
      ["Metric", "Value"].join(","),
      ["Period Days", data.period_days],
      ["Total Orders", data.total_orders],
      ["Active Orders (Non-Canceled)", data.active_orders],
      ["Pending Orders", data.status_breakdown.pending],
      ["Completed Orders", data.status_breakdown.completed],
      ["Canceled Orders", data.status_breakdown.canceled],
      ["Registered Customers", data.customers_count],
      ["Approved Reviews", data.reviews.approved],
      ["Average Rating", data.reviews.average_rating],
      ["Newsletter Subscribers", data.newsletter_subscribers],
      ["Contact Inquiries", data.contact_inquiries],
      "",
      ["Currency", "Orders", "Gross Revenue", "Average Order Value"].join(","),
      ...Object.entries(data.revenue_by_currency).map(([curr, bucket]) =>
        [curr, bucket.orders, bucket.gross, bucket.aov].join(",")
      ),
      "",
      ["Date", "Orders", "INR Revenue", "Non-INR Orders"].join(","),
      ...data.daily_series.map((d) =>
        [d.date, d.orders, d.revenueInr, d.otherOrders].join(",")
      ),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ecom-buddy-analytics-${days}d-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const currencyEntries = Object.entries(data?.revenue_by_currency || {});
  const maxDailyOrders = Math.max(1, ...(data?.daily_series || []).map((d) => d.orders));
  const completionRate =
    data && data.total_orders > 0
      ? Math.round((data.active_orders / data.total_orders) * 100)
      : 0;

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            <AnalyticsIcon size={22} className="text-blue-600" />
            Storefront Analytics & Revenue Intelligence
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Live metrics aggregated strictly from verified PostgreSQL orders, customer records, and reviews.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`px-3 py-1 rounded-md transition-colors ${
                  days === d
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {d}d
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={loadAnalytics}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <RefreshIcon size={13} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!data}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50"
          >
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center gap-2">
          <AlertCircleIcon size={16} className="text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Active Orders
            </span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <OrdersIcon size={16} />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {loading ? "—" : data?.active_orders ?? 0}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {data?.total_orders ?? 0} total · {completionRate}% non-canceled
          </p>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Customer Base
            </span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <CustomersIcon size={16} />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {loading ? "—" : data?.customers_count ?? 0}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {data?.newsletter_subscribers ?? 0} newsletter · {data?.contact_inquiries ?? 0} inquiries
          </p>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Customer Sentiment
            </span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
              <ReviewsIcon size={16} />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {loading ? "—" : `${data?.reviews.average_rating ?? 0} / 5.0`}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {data?.reviews.approved ?? 0} approved · {data?.reviews.total ?? 0} total reviews
          </p>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Order Pipeline Health
            </span>
            <div className="p-2 bg-slate-100 text-slate-700 rounded-lg">
              <CheckCircleIcon size={16} />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">
            {loading ? "—" : data?.status_breakdown.pending ?? 0} Pending
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {data?.status_breakdown.completed ?? 0} completed · {data?.status_breakdown.canceled ?? 0} canceled
          </p>
        </div>
      </div>

      {/* Multi-Currency Revenue & AOV Matrix */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Currency-Segregated Revenue & Average Order Value
            </h2>
            <p className="text-[11px] text-slate-500">
              Each transaction market is reported strictly in its original settlement currency.
            </p>
          </div>
          <Link
            href="/orders"
            className="text-xs font-semibold text-blue-600 hover:text-blue-500 inline-flex items-center gap-1"
          >
            <span>Inspect Orders</span>
            <ArrowUpRightIcon size={13} />
          </Link>
        </div>

        {currencyEntries.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {currencyEntries.map(([curr, bucket]) => (
              <div
                key={curr}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-800">
                    {curr}
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium">
                    {bucket.orders} {bucket.orders === 1 ? "order" : "orders"}
                  </span>
                </div>
                <div className="text-lg font-bold text-slate-900">
                  {formatCurrency(bucket.gross, curr)}
                </div>
                <div className="text-[11px] text-slate-500">
                  AOV: <strong className="text-slate-800">{formatCurrency(bucket.aov, curr)}</strong>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
            No non-canceled completed or active orders recorded yet. Revenue metrics appear here automatically upon checkout.
          </div>
        )}
      </div>

      {/* Daily Activity & Top Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Activity Bar Visualization */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
          <div>
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Daily Order Velocity ({days} Days)
            </h2>
            <p className="text-[11px] text-slate-500">
              Verified daily order volume breakdown.
            </p>
          </div>

          {data && data.daily_series.length > 0 ? (
            <div className="space-y-2.5">
              {data.daily_series.slice(-14).map((d) => {
                const widthPct = Math.max(8, Math.round((d.orders / maxDailyOrders) * 100));
                return (
                  <div key={d.date} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-slate-600">{d.date}</span>
                      <span className="font-semibold text-slate-900">
                        {d.orders} {d.orders === 1 ? "order" : "orders"}
                        {d.revenueInr > 0 ? ` · ${formatCurrency(d.revenueInr, "INR")}` : ""}
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all duration-300"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No daily order activity captured within the last {days} days.
            </div>
          )}
        </div>

        {/* Top Products by Units Sold */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
          <div>
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Top Performing Products
            </h2>
            <p className="text-[11px] text-slate-500">
              Ranked strictly by units ordered across non-canceled transactions.
            </p>
          </div>

          {data && data.top_products.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                  <tr>
                    <th className="py-2 px-3">Product</th>
                    <th className="py-2 px-3 text-right">Units</th>
                    <th className="py-2 px-3 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.top_products.map((prod, idx) => (
                    <tr key={`${prod.title}-${idx}`} className="hover:bg-slate-50/60">
                      <td className="py-2.5 px-3 font-medium text-slate-900">{prod.title}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-700">
                        {prod.units}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-900">
                        {Object.entries(prod.revenues)
                          .map(([c, a]) => formatCurrency(a, c))
                          .join(" / ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              Product leaderboard populates once customer purchases are recorded.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
