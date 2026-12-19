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
  sourceType?: string;
  isPlaceholderImage?: boolean;
  inr: number;
  usd: number;
  aed: number;
  gbp: number;
  eur: number;
}

type ImportMode = "photos" | "captions" | "json" | "graph";

function compressImageToDataUrl(file: File, maxDim = 960, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable"));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error(`Could not decode ${file.name}`));
      img.src = String(ev.target?.result || "");
    };
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export default function ImportInstagramPage() {
  const router = useRouter();
  const [mode, setMode] = useState<ImportMode>("photos");
  const [handle, setHandle] = useState("");
  const [graphToken, setGraphToken] = useState("");
  const [catalogText, setCatalogText] = useState("");
  const [bufferPct, setBufferPct] = useState(20);
  const [scanning, setScanning] = useState(false);
  const [importing, setImporting] = useState(false);
  const [profileInfo, setProfileInfo] = useState<any | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [rows, setRows] = useState<ExtractedRow[]>([]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 8);
    e.target.value = "";
    if (files.length === 0) return;

    setError(null);
    setWarning(null);
    setSuccessMsg(null);
    setScanning(true);
    try {
      const compressed = await Promise.all(
        files.map(async (f) => ({
          name: f.name,
          dataUrl: await compressImageToDataUrl(f, 960, 0.78),
        }))
      );
      const res = await fetch("/api/products/import-instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "extract_screenshots",
          images: compressed,
          internationalBufferPct: bufferPct,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(json.products)) {
        setError(json.error || "Could not extract products from uploaded photos.");
        return;
      }
      setNote(json.note || null);
      setRows((prev) => [
        ...json.products.map((p: any) => ({ ...p, selected: true })),
        ...prev,
      ]);
    } catch (err: any) {
      setError(err?.message || "Failed to process uploaded photos.");
    } finally {
      setScanning(false);
    }
  };

  const handleScan = async (exportJson?: any) => {
    setError(null);
    setWarning(null);
    setSuccessMsg(null);
    setScanning(true);
    try {
      const res = await fetch("/api/products/import-instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "preview",
          instagramHandle: handle,
          graphAccessToken: mode === "graph" ? graphToken || undefined : undefined,
          exportJson: exportJson || undefined,
          catalogText: mode === "captions" ? catalogText || undefined : undefined,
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
      setWarning(json.warning || null);
      setRows((json.products || []).map((p: any) => ({ ...p, selected: true })));
    } catch (err: any) {
      setError(err?.message || "Network error during Instagram extraction.");
    } finally {
      setScanning(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || ""));
        await handleScan(parsed);
      } catch {
        setError("Invalid JSON file. Please upload Instagram's content/posts_1.json.");
      }
    };
    reader.readAsText(file);
  };

  const handleRowPhotoReplace = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 900, 0.8);
      setRows((prev) =>
        prev.map((r, i) =>
          i === idx ? { ...r, thumbnail: dataUrl, isPlaceholderImage: false } : r
        )
      );
    } catch (err: any) {
      setError(err?.message || "Could not load selected photo.");
    }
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
        `Imported ${json.importedCount} product(s) with saved photos into your live storefront catalog${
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

  const removeRow = (idx: number) => {
    setRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const tabs: Array<{ id: ImportMode; label: string; hint: string }> = [
    { id: "photos", label: "Upload Photos / Screenshots (AI)", hint: "Recommended" },
    { id: "captions", label: "Paste Captions & Prices", hint: "Bulk text" },
    { id: "json", label: "Upload posts_1.json", hint: "Meta Export" },
    { id: "graph", label: "Meta IG Graph API", hint: "Auto-Sync" },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            <ChevronLeftIcon size={14} /> Back to Catalog
          </Link>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Import Real Products from Instagram
          </h1>
          <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
            Instagram blocks anonymous scraping of post grids without login. Choose any reliable method below to import your real products &amp; photos permanently into your store database.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs">
          <span className="font-semibold text-slate-600">Export Buffer +%</span>
          <input
            type="number"
            min="0"
            max="100"
            value={bufferPct}
            onChange={(e) => setBufferPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
            className="w-14 px-2 py-1 rounded border border-slate-200 font-mono text-xs text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
          <AlertCircleIcon size={15} /> <span>{error}</span>
        </div>
      )}
      {warning && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
          <AlertCircleIcon size={15} /> <span>{warning}</span>
        </div>
      )}
      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
          <CheckCircleIcon size={15} /> <span>{successMsg}</span>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
        <div className="flex flex-wrap border-b border-slate-200 bg-slate-50/70 p-2 gap-1.5">
          {tabs.map((t) => {
            const active = mode === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setMode(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
                  active
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:bg-white hover:text-slate-900"
                }`}
              >
                <span>{t.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                    active ? "bg-white/15 text-white" : "bg-slate-200/70 text-slate-600"
                  }`}
                >
                  {t.hint}
                </span>
              </button>
            );
          })}
        </div>

        <div className="p-6 space-y-4">
          {mode === "photos" && (
            <div className="space-y-3">
              <div className="text-xs text-slate-600 leading-relaxed">
                Upload up to <strong>8 Instagram post screenshots or real product photos</strong> (JPG/PNG/WebP). Our AI reads product names, variants &amp; prices directly from the images, while keeping your real photos saved permanently inside your store database.
              </div>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50/30 rounded-2xl p-8 text-center cursor-pointer transition-colors">
                <span className="text-sm font-bold text-slate-900">
                  {scanning ? "Reading photos & extracting products with AI..." : "Click to select Instagram screenshots or product photos"}
                </span>
                <span className="text-xs text-slate-500 mt-1">
                  Auto-compressed for fast upload &bull; Multiple files supported
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={scanning}
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}

          {mode === "captions" && (
            <div className="space-y-3">
              <div className="text-xs text-slate-600">
                Paste Instagram post captions separated by <span className="font-mono">---</span> or blank lines. You can attach real photos to every item in the preview table below.
              </div>
              <textarea
                rows={6}
                value={catalogText}
                onChange={(e) => setCatalogText(e.target.value)}
                placeholder={
                  "Kanchipuram Bridal Silk Saree • ₹8,999\nPure mulberry silk with zari border\n---\n925 Hallmarked Filigree Jhumka • ₹2,499\nSizes: Free\n---\nKumkumadi Saffron Glow Elixir 30ml • ₹1,499"
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                disabled={scanning || catalogText.trim().length < 5}
                onClick={() => handleScan()}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-50"
              >
                {scanning ? "Parsing Captions..." : "Parse Captions into Products"}
              </button>
            </div>
          )}

          {mode === "json" && (
            <div className="space-y-3">
              <div className="text-xs text-slate-600 leading-relaxed">
                From Instagram: <strong>Settings &rarr; Accounts Center &rarr; Your Information &amp; Permissions &rarr; Download Your Information (JSON)</strong>. Select <strong><span className="font-mono">content/posts_1.json</span></strong> to pull up to 50 post captions at once.
              </div>
              <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer">
                {scanning ? "Parsing posts_1.json..." : "Choose posts_1.json File"}
                <input type="file" accept=".json,application/json" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          )}

          {mode === "graph" && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-4 space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Instagram Handle (Optional)
                </label>
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="@yourshop"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="md:col-span-5 space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Meta Instagram Business Graph Token
                </label>
                <input
                  type="password"
                  value={graphToken}
                  onChange={(e) => setGraphToken(e.target.value)}
                  placeholder="IGQVJ... (imports up to 50 live posts + photos)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="md:col-span-3">
                <button
                  type="button"
                  disabled={scanning || (!graphToken.trim() && !handle.trim())}
                  onClick={() => handleScan()}
                  className="w-full px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-50"
                >
                  {scanning ? "Connecting..." : "Fetch Live Feed"}
                </button>
              </div>
            </div>
          )}

          {profileInfo?.liveProfileFetched && (
            <div className="text-xs text-emerald-700 font-medium">
              Public Profile Verified: {profileInfo.displayName} ({profileInfo.followersLabel || "Active"})
            </div>
          )}

          {note && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
              {note}
            </div>
          )}
        </div>
      </div>

      {rows.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-bold text-slate-900">
              {rows.filter((r) => r.selected).length} of {rows.length} Products Ready to Publish
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRows([])}
                className="px-3 py-2 rounded-lg border border-slate-300 text-slate-600 hover:text-slate-900 text-xs font-semibold"
              >
                Clear List
              </button>
              <button
                type="button"
                disabled={importing}
                onClick={handleImportAll}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold disabled:opacity-60"
              >
                {importing
                  ? "Saving Photos & Publishing..."
                  : `Import Selected (${rows.filter((r) => r.selected).length})`}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase text-slate-500 font-semibold">
                  <th className="py-2.5 px-3">Use</th>
                  <th className="py-2.5 px-3">Photo</th>
                  <th className="py-2.5 px-3">Product Title</th>
                  <th className="py-2.5 px-2">INR (₹)</th>
                  <th className="py-2.5 px-2">USD ($)</th>
                  <th className="py-2.5 px-2">AED</th>
                  <th className="py-2.5 px-2">GBP (£)</th>
                  <th className="py-2.5 px-2">EUR (€)</th>
                  <th className="py-2.5 px-3 text-right">Remove</th>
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
                      <div className="flex items-center gap-2">
                        <img
                          src={r.thumbnail}
                          alt={r.title}
                          className="w-11 h-11 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <label className="text-[10px] font-semibold text-blue-600 hover:underline cursor-pointer whitespace-nowrap">
                          {r.isPlaceholderImage ? "Add Photo" : "Replace"}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => handleRowPhotoReplace(i, e)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 min-w-[200px]">
                      <input
                        type="text"
                        value={r.title}
                        onChange={(e) => updateRowField(i, "title", e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-medium"
                      />
                      {r.isPlaceholderImage && (
                        <div className="text-[10px] text-amber-700 font-medium mt-0.5">
                          Using temp sample photo — click Add Photo
                        </div>
                      )}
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
                    <td className="py-2.5 px-2">
                      <input
                        type="number"
                        step="any"
                        value={r.eur}
                        onChange={(e) => updateRowField(i, "eur", Number(e.target.value) || 0)}
                        className="w-16 px-2 py-1 border border-slate-200 rounded font-mono text-xs"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => removeRow(i)}
                        className="text-[11px] font-semibold text-rose-600 hover:text-rose-800"
                      >
                        Remove
                      </button>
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
