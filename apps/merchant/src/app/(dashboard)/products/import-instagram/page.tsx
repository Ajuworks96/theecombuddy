"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeftIcon, CheckCircleIcon, AlertCircleIcon } from "@/components/icons";

interface ExtractedRow {
  selected: boolean;
  title: string;
  subtitle: string;
  description: string;
  thumbnail: string;
  optionTitle: string;
  optionValues: string[];
  inr: number;
  usd: number;
  aed: number;
  gbp: number;
  eur: number;
}

export default function ImportInstagramPage() {
  const router = useRouter();
  const [handle, setHandle] = useState("");
  const [graphToken, setGraphToken] = useState("");
  const [catalogText, setCatalogText] = useState("");
  const [bufferPct, setBufferPct] = useState(20);
  const [scanning, setScanning] = useState(false);
  const [importing, setImporting] = useState(false);
  const [profileInfo, setProfileInfo] = useState<any | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [rows, setRows] = useState<ExtractedRow[]>([]);

  const handleScan = async (exportJson?: any) => {
    setError(null);
    setSuccessMsg(null);
    setScanning(true);
    try {
      const res = await fetch("/api/products/import-instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "preview",
          instagramHandle: handle,
          graphAccessToken: graphToken || undefined,
          exportJson: exportJson || undefined,
          catalogText: catalogText || undefined,
          internationalBufferPct: bufferPct,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || "Unable to scan Instagram data.");
        return;
      }
      setProfileInfo(json.profile || null);
      setNote(json.note || null);
      setRows((json.products || []).map((p: any) => ({ ...p, selected: true })));
    } catch (err: any) {
      setError(err?.message || "Network error during Instagram extraction.");
    } finally {
      setScanning(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || ""));
        await handleScan(parsed);
      } catch {
        setError("Invalid JSON file. Please upload Instagram's posts_1.json.");
      }
    };
    reader.readAsText(file);
  };

  const handleImportAll = async () => {
    const picked = rows.filter((r) => r.selected);
    if (picked.length === 0) {
      setError("Select at least one product to import.");
      return;
    }
    setError(null);
    setImporting(true);
    try {
      const res = await fetch("/api/products/import-instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "import", products: picked }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.importedCount) {
        setError(
          json.errors?.[0] || json.error || "Could not import products (check your plan product limit)."
        );
        return;
      }
      setSuccessMsg(
        `Imported ${json.importedCount} product(s) cleanly into your storefront catalog${
          json.failedCount ? ` (${json.failedCount} skipped)` : ""
        }!`
      );
      setTimeout(() => router.push("/products"), 1600);
    } catch (err: any) {
      setError(err?.message || "Failed to publish imported catalog.");
    } finally {
      setImporting(false);
    }
  };

  const updateRowField = (idx: number, key: keyof ExtractedRow, val: any) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, [key]: val } : r)));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            <ChevronLeftIcon size={14} /> Back to Catalog
          </Link>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Import All Products from Instagram
          </h1>
          <p className="text-xs text-slate-500">
            Scan your Instagram handle, upload <span className="font-mono">posts_1.json</span>, connect Meta Graph API, or paste post captions &amp; prices to publish your full multi-currency catalog.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
          <AlertCircleIcon size={15} /> <span>{error}</span>
        </div>
      )}
      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
          <CheckCircleIcon size={15} /> <span>{successMsg}</span>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 shadow-2xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-6 space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Instagram Username or Page URL
            </label>
            <input
              type="text"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="@yourshop or https://instagram.com/yourshop"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="md:col-span-4 space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              IG Business Graph Token (Optional)
            </label>
            <input
              type="password"
              value={graphToken}
              onChange={(e) => setGraphToken(e.target.value)}
              placeholder="IGQVJ..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="md:col-span-2 space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Export +%
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={bufferPct}
              onChange={(e) => setBufferPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">
              Paste All Post Captions &amp; Prices (Separated by blank lines or ---)
            </label>
            <label className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer">
              Upload Instagram posts_1.json
              <input type="file" accept=".json,application/json" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
          <textarea
            rows={5}
            value={catalogText}
            onChange={(e) => setCatalogText(e.target.value)}
            placeholder={
              "Kanchipuram Bridal Silk Saree • ₹8,999\n---\n925 Hallmarked Filigree Jhumka • ₹2,499\n---\nKumkumadi Saffron Glow Elixir 30ml • ₹1,499"
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={scanning}
            onClick={() => handleScan()}
            className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-60"
          >
            {scanning ? "Extracting Products..." : "Scan & Preview Extracted Products"}
          </button>

          {profileInfo?.liveProfileFetched && (
            <span className="text-xs text-emerald-700 font-medium">
              Verified IG Bio: {profileInfo.displayName} ({profileInfo.followersLabel || "Active"})
            </span>
          )}
        </div>

        {note && (
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
            {note}
          </div>
        )}
      </div>

      {rows.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-bold text-slate-900">
              {rows.filter((r) => r.selected).length} of {rows.length} Products Ready to Publish
            </div>
            <button
              type="button"
              disabled={importing}
              onClick={handleImportAll}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold disabled:opacity-60"
            >
              {importing ? "Publishing to Catalog..." : `Import Selected (${rows.filter((r) => r.selected).length})`}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500 font-semibold">
                  <th className="py-2.5 px-3">Use</th>
                  <th className="py-2.5 px-3">Product Title</th>
                  <th className="py-2.5 px-2">INR (₹)</th>
                  <th className="py-2.5 px-2">USD ($)</th>
                  <th className="py-2.5 px-2">AED</th>
                  <th className="py-2.5 px-2">GBP (£)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r, i) => (
                  <tr key={i} className="hover:bg-slate-50/60">
                    <td className="py-2.5 px-3">
                      <input
                        type="checkbox"
                        checked={r.selected}
                        onChange={(e) => updateRowField(i, "selected", e.target.checked)}
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="text"
                        value={r.title}
                        onChange={(e) => updateRowField(i, "title", e.target.value)}
                        className="w-full px-2 py-1 border border-slate-200 rounded text-xs font-medium"
                      />
                    </td>
                    <td className="py-2.5 px-2">
                      <input
                        type="number"
                        value={r.inr}
                        onChange={(e) => updateRowField(i, "inr", Number(e.target.value) || 0)}
                        className="w-20 px-2 py-1 border border-slate-200 rounded font-mono text-xs"
                      />
                    </td>
                    <td className="py-2.5 px-2">
                      <input
                        type="number"
                        step="any"
                        value={r.usd}
                        onChange={(e) => updateRowField(i, "usd", Number(e.target.value) || 0)}
                        className="w-16 px-2 py-1 border border-slate-200 rounded font-mono text-xs"
                      />
                    </td>
                    <td className="py-2.5 px-2">
                      <input
                        type="number"
                        value={r.aed}
                        onChange={(e) => updateRowField(i, "aed", Number(e.target.value) || 0)}
                        className="w-16 px-2 py-1 border border-slate-200 rounded font-mono text-xs"
                      />
                    </td>
                    <td className="py-2.5 px-2">
                      <input
                        type="number"
                        step="any"
                        value={r.gbp}
                        onChange={(e) => updateRowField(i, "gbp", Number(e.target.value) || 0)}
                        className="w-16 px-2 py-1 border border-slate-200 rounded font-mono text-xs"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
