"use client";

import React, { useState } from "react";

interface HeroThemePreview {
  id: string;
  label: string;
  brand: string;
  category: string;
  accentHex: string;
  bgHex: string;
  cardBgHex: string;
  textHex: string;
  subTextHex: string;
  productTitle: string;
  priceInr: string;
  priceUsd: string;
  priceAed: string;
  image: string;
  statRevenue: string;
  statOrders: string;
}

const PREVIEW_THEMES: HeroThemePreview[] = [
  {
    id: "obsidian_bento",
    label: "Studio Bento",
    brand: "Atelier Botanica",
    category: "Flagship Craft",
    accentHex: "#0D2B20",
    bgHex: "#FAF9F5",
    cardBgHex: "#FFFFFF",
    textHex: "#141413",
    subTextHex: "#57534E",
    productTitle: "Botanical Glow Body Lotion & Elixir",
    priceInr: "₹1,899",
    priceUsd: "$24.00",
    priceAed: "AED 88.00",
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85",
    statRevenue: "₹4,82,900",
    statOrders: "194 orders",
  },
  {
    id: "crescendo",
    label: "Obsidian Audio",
    brand: "Crescendo Acoustics",
    category: "Electronics",
    accentHex: "#C28E5C",
    bgHex: "#0F1218",
    cardBgHex: "#181C24",
    textHex: "#F9FAFB",
    subTextHex: "#9CA3AF",
    productTitle: "Studio Reference Over-Ear ANC",
    priceInr: "₹14,990",
    priceUsd: "$185.00",
    priceAed: "AED 679.00",
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=85",
    statRevenue: "₹9,15,400",
    statOrders: "76 orders",
  },
  {
    id: "atelier_fashion",
    label: "Maison Fashion",
    brand: "Veda Linen Co.",
    category: "Apparel",
    accentHex: "#8C6239",
    bgHex: "#FFFFFF",
    cardBgHex: "#F8F7F4",
    textHex: "#18181B",
    subTextHex: "#71717A",
    productTitle: "Organic Linen Resort Overshirt",
    priceInr: "₹3,450",
    priceUsd: "$42.00",
    priceAed: "AED 154.00",
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=85",
    statRevenue: "₹6,34,200",
    statOrders: "152 orders",
  },
  {
    id: "harvest_market",
    label: "Heritage Home",
    brand: "Kashi Copperworks",
    category: "Artisan Home",
    accentHex: "#7C4A21",
    bgHex: "#FFFBF5",
    cardBgHex: "#FFFFFF",
    textHex: "#231811",
    subTextHex: "#786659",
    productTitle: "Hand-Hammered Pure Copper Carafe",
    priceInr: "₹2,750",
    priceUsd: "$34.00",
    priceAed: "AED 125.00",
    image: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85",
    statRevenue: "₹3,98,600",
    statOrders: "128 orders",
  },
];

export function SaasHeroSimulator() {
  const [selectedThemeIdx, setSelectedThemeIdx] = useState(0);
  const [previewCurrency, setPreviewCurrency] = useState<"INR" | "USD" | "AED">("INR");

  const active = PREVIEW_THEMES[selectedThemeIdx];
  const displayPrice =
    previewCurrency === "INR"
      ? active.priceInr
      : previewCurrency === "USD"
      ? active.priceUsd
      : active.priceAed;

  return (
    <div className="relative w-full">
      {/* Interactive Toolbar Above Device Showcase */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5 px-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {PREVIEW_THEMES.map((t, idx) => {
            const activeTab = idx === selectedThemeIdx;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedThemeIdx(idx)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                  activeTab
                    ? "bg-[#0D2B20] text-white border-[#0D2B20] shadow-xs"
                    : "bg-white text-stone-600 border-stone-200 hover:border-stone-300 hover:text-stone-950"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center rounded-full bg-white border border-stone-200 p-0.5 text-[11px] font-semibold">
          {(["INR", "USD", "AED"] as const).map((cur) => (
            <button
              key={cur}
              type="button"
              onClick={() => setPreviewCurrency(cur)}
              className={`px-2.5 py-1 rounded-full transition-colors ${
                previewCurrency === cur
                  ? "bg-stone-900 text-white"
                  : "text-stone-500 hover:text-stone-900"
              }`}
            >
              {cur}
            </button>
          ))}
        </div>
      </div>

      {/* Main Browser Window Preview (Storefront Live Frame) */}
      <div className="rounded-[24px] border border-stone-200/90 bg-white shadow-[0_24px_70px_-15px_rgba(13,43,32,0.16)] overflow-hidden">
        {/* Browser Chrome Bar */}
        <div className="px-4 py-2.5 bg-stone-100 border-b border-stone-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
            <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
            <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
          </div>
          <div className="flex-1 max-w-xs mx-auto px-3 py-1 rounded-full bg-white border border-stone-200/80 text-[11px] font-mono text-stone-500 truncate text-center">
            shop.{active.brand.toLowerCase().replace(/[^a-z0-9]/g, "")}.com
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200/70">
            SSL Active
          </span>
        </div>

        {/* Dynamic Live Storefront Viewport Simulation */}
        <div
          style={{ backgroundColor: active.bgHex, color: active.textHex }}
          className="p-5 sm:p-6 transition-colors duration-300"
        >
          {/* Mini Store Nav */}
          <div
            className="flex items-center justify-between pb-4 mb-5 border-b"
            style={{ borderColor: active.id === "crescendo" ? "rgba(255,255,255,0.1)" : "#E7E5E4" }}
          >
            <div className="font-semibold text-sm tracking-tight">{active.brand}</div>
            <div className="flex items-center gap-3 text-[11px] font-medium" style={{ color: active.subTextHex }}>
              <span>Catalog</span>
              <span>Collections</span>
              <span
                className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold"
                style={{
                  backgroundColor: active.accentHex,
                  color: "#FFFFFF",
                }}
              >
                {previewCurrency} Auto Geo-IP
              </span>
            </div>
          </div>

          {/* Mini Store Split Showcase */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-7 space-y-3">
              <span
                className="text-[10px] font-semibold uppercase tracking-[0.2em] block"
                style={{ color: active.accentHex }}
              >
                {active.category} • LIVE STOREFRONT
              </span>
              <h4 className="text-xl sm:text-2xl font-semibold tracking-tight leading-snug">
                {active.productTitle}
              </h4>
              <div className="flex items-baseline gap-2.5 font-price tabular-nums">
                <span className="text-lg sm:text-xl font-bold">{displayPrice}</span>
                <span className="text-xs" style={{ color: active.subTextHex }}>
                  0% Gateway Surcharge • COD Ready
                </span>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <span
                  style={{ backgroundColor: active.accentHex, color: "#FFFFFF" }}
                  className="px-4 py-2 rounded-full text-xs font-semibold shadow-xs"
                >
                  Buy Now &rarr;
                </span>
                <span
                  className="px-3.5 py-2 rounded-full text-xs font-medium border"
                  style={{
                    borderColor: active.id === "crescendo" ? "rgba(255,255,255,0.2)" : "#D6D3D1",
                  }}
                >
                  Edit in CMS
                </span>
              </div>
            </div>

            <div className="sm:col-span-5">
              <div
                className="rounded-2xl overflow-hidden aspect-[4/3] sm:aspect-square border shadow-sm"
                style={{
                  backgroundColor: active.cardBgHex,
                  borderColor: active.id === "crescendo" ? "rgba(255,255,255,0.12)" : "#E7E5E4",
                }}
              >
                <img
                  src={active.image}
                  alt={active.productTitle}
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
          </div>

          {/* Mini Console Operations Bar Attached Below */}
          <div
            className="mt-5 pt-4 border-t grid grid-cols-3 gap-2 text-left"
            style={{ borderColor: active.id === "crescendo" ? "rgba(255,255,255,0.1)" : "#E7E5E4" }}
          >
            <div>
              <div className="text-[10px] uppercase tracking-wider" style={{ color: active.subTextHex }}>
                30d Sales
              </div>
              <div className="text-sm font-bold font-price tabular-nums mt-0.5">{active.statRevenue}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider" style={{ color: active.subTextHex }}>
                Courier AWB
              </div>
              <div className="text-xs font-semibold mt-1">Shiprocket Synced ✓</div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider" style={{ color: active.subTextHex }}>
                Notifications
              </div>
              <div className="text-xs font-semibold mt-1">WhatsApp + Email ✓</div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Floating Notification Pill */}
      <div className="hidden sm:flex items-center justify-between gap-4 mt-3 px-4 py-2.5 rounded-2xl bg-white border border-stone-200/90 shadow-xs text-xs">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-emerald-600" />
          <span className="font-medium text-stone-800">
            Order #EB-1094 confirmed via Razorpay UPI • Auto AWB generated
          </span>
        </div>
        <span className="font-mono text-[11px] font-semibold text-emerald-800">0% Fee</span>
      </div>
    </div>
  );
}
