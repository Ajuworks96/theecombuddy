"use client";

import React from "react";
import type { ThemeConfig } from "@the-ecom-buddy/types";
import {
  CheckCircleIcon,
  GlobeIcon,
  ImageIcon,
  LayoutIcon,
  PlusIcon,
  SlidersIcon,
  TrashIcon,
  TypeIcon,
  UploadCloudIcon,
  XIcon,
} from "@/components/icons";
import {
  BTN_PRIMARY_CLS,
  BTN_SECONDARY_CLS,
  CARD_CLS,
  HELP_CLS,
  INPUT_CLS,
  LABEL_CLS,
  SUBCARD_CLS,
} from "./appearance-helpers";

interface StyleAndBrandTabsProps {
  activeTab: "identity" | "colors" | "typography" | "navigation" | "footer";
  theme: ThemeConfig;
  onChangeTheme: (next: ThemeConfig) => void;
  onUploadFile: (
    file: File,
    type: "logo" | "favicon" | "hero" | "banner",
    callback: (url: string) => void
  ) => void;
  newNavLabel: string;
  setNewNavLabel: (v: string) => void;
  newNavHref: string;
  setNewNavHref: (v: string) => void;
  newNavBadge: string;
  setNewNavBadge: (v: string) => void;
  onAddNavItem: () => void;
  onRemoveNavItem: (id: string) => void;
  onAddFooterColumn: () => void;
  onRemoveFooterColumn: (colId: string) => void;
}

interface ColorFieldDef {
  key: keyof ThemeConfig["colors"];
  label: string;
  desc: string;
}

const COLOR_GROUPS: { title: string; subtitle: string; fields: ColorFieldDef[] }[] = [
  {
    title: "Buttons & Highlights",
    subtitle: "Colors for Buy buttons, badges, and interactive hover effects",
    fields: [
      { key: "brandPrimary", label: "Main Button Color", desc: "Buy Now buttons and main links" },
      { key: "brandPrimaryHover", label: "Button Hover Color", desc: "Button shade when mouse hovers over it" },
      { key: "brandAccent", label: "Highlight & Badge Color", desc: "Sale tags, labels, and accent highlights" },
      { key: "brandAccentHover", label: "Highlight Hover Color", desc: "Accent color when hovering" },
    ],
  },
  {
    title: "Page & Card Backgrounds",
    subtitle: "Main store canvas and card surfaces",
    fields: [
      { key: "surfaceBase", label: "Main Page Background", desc: "Primary background color across your site" },
      { key: "surfaceSubtle", label: "Product Card Background", desc: "Surface behind product photos and cards" },
      { key: "surfaceMuted", label: "Soft Section Tint", desc: "Gentle secondary background for badges & boxes" },
      { key: "surfaceInverted", label: "Feature Banner Background", desc: "Rich dark backdrop for offer banners" },
    ],
  },
  {
    title: "Text & Headings",
    subtitle: "Keep good contrast against your page background",
    fields: [
      { key: "textPrimary", label: "Main Heading & Price Text", desc: "Primary color for titles and product names" },
      { key: "textSecondary", label: "Description Text", desc: "Softer ink used for paragraphs & details" },
      { key: "textMuted", label: "Subtle Caption Text", desc: "Helper labels and secondary notes" },
      { key: "textInverted", label: "Text on Feature Banners", desc: "Text shown over dark offer sections" },
    ],
  },
  {
    title: "Menu, Footer & Lines",
    subtitle: "Top bar, bottom footer, and subtle dividing lines",
    fields: [
      { key: "headerBg", label: "Top Menu Background", desc: "Background behind your logo and top links" },
      { key: "headerText", label: "Top Menu Text Color", desc: "Text & icon color in the top header" },
      { key: "footerBg", label: "Bottom Footer Background", desc: "Background of your website footer" },
      { key: "footerText", label: "Footer Link Text", desc: "Text & link color inside the footer" },
      { key: "borderSubtle", label: "Card Outlines", desc: "Soft border around product cards and boxes" },
      { key: "borderStrong", label: "Button & Input Borders", desc: "Clear outline on form fields and pills" },
    ],
  },
];

const COLOR_MOOD_PALETTES: { name: string; mood: string; colors: ThemeConfig["colors"] }[] = [
  {
    name: "Pure Daylight",
    mood: "Crisp white & gold",
    colors: {
      brandPrimary: "#111112", brandPrimaryHover: "#27272A", brandAccent: "#C28E5C", brandAccentHover: "#A67545",
      surfaceBase: "#FFFFFF", surfaceSubtle: "#F8FAFC", surfaceMuted: "#F1F5F9", surfaceInverted: "#111112",
      textPrimary: "#0F172A", textSecondary: "#475569", textMuted: "#64748B", textInverted: "#FFFFFF",
      borderSubtle: "#E2E8F0", borderStrong: "#CBD5E1", headerBg: "#FFFFFF", headerText: "#0F172A", footerBg: "#111112", footerText: "#E2E8F0",
    },
  },
  {
    name: "Botanical Emerald",
    mood: "Organic cream & green",
    colors: {
      brandPrimary: "#0F5132", brandPrimaryHover: "#0B3D25", brandAccent: "#84A98C", brandAccentHover: "#52796F",
      surfaceBase: "#FAF9F5", surfaceSubtle: "#FFFFFF", surfaceMuted: "#EEF2EC", surfaceInverted: "#132A1E",
      textPrimary: "#132A1E", textSecondary: "#4A5D52", textMuted: "#6B7C72", textInverted: "#FAF9F5",
      borderSubtle: "#DCE4DC", borderStrong: "#C3D1C4", headerBg: "#FAF9F5", headerText: "#132A1E", footerBg: "#132A1E", footerText: "#DCE4DC",
    },
  },
  {
    name: "Midnight Studio",
    mood: "Dark sleek & cobalt",
    colors: {
      brandPrimary: "#10B981", brandPrimaryHover: "#059669", brandAccent: "#3B82F6", brandAccentHover: "#2563EB",
      surfaceBase: "#0B0F19", surfaceSubtle: "#111827", surfaceMuted: "#1E293B", surfaceInverted: "#1E293B",
      textPrimary: "#F9FAFB", textSecondary: "#9CA3AF", textMuted: "#6B7280", textInverted: "#FFFFFF",
      borderSubtle: "#1F2937", borderStrong: "#374151", headerBg: "#0B0F19", headerText: "#F9FAFB", footerBg: "#060911", footerText: "#9CA3AF",
    },
  },
  {
    name: "Rose Velvet",
    mood: "Blush ivory & burgundy",
    colors: {
      brandPrimary: "#881337", brandPrimaryHover: "#6B0F2B", brandAccent: "#D97706", brandAccentHover: "#B45309",
      surfaceBase: "#FFF9F7", surfaceSubtle: "#FFFFFF", surfaceMuted: "#FDECE7", surfaceInverted: "#4C0519",
      textPrimary: "#2D0A14", textSecondary: "#6E4A53", textMuted: "#8E6B73", textInverted: "#FFF9F7",
      borderSubtle: "#F3D9D3", borderStrong: "#E6BEB5", headerBg: "#FFF9F7", headerText: "#2D0A14", footerBg: "#2D0A14", footerText: "#F3D9D3",
    },
  },
  {
    name: "Ocean Tech",
    mood: "Clean sky & royal blue",
    colors: {
      brandPrimary: "#2563EB", brandPrimaryHover: "#1D4ED8", brandAccent: "#0EA5E9", brandAccentHover: "#0284C7",
      surfaceBase: "#F8FAFC", surfaceSubtle: "#FFFFFF", surfaceMuted: "#EFF6FF", surfaceInverted: "#0F172A",
      textPrimary: "#0F172A", textSecondary: "#475569", textMuted: "#64748B", textInverted: "#FFFFFF",
      borderSubtle: "#E2E8F0", borderStrong: "#CBD5E1", headerBg: "#FFFFFF", headerText: "#0F172A", footerBg: "#0F172A", footerText: "#CBD5E1",
    },
  },
  {
    name: "Warm Terracotta",
    mood: "Parchment & spice",
    colors: {
      brandPrimary: "#B45309", brandPrimaryHover: "#92400E", brandAccent: "#3F6212", brandAccentHover: "#365314",
      surfaceBase: "#FFFBF5", surfaceSubtle: "#FFFFFF", surfaceMuted: "#F7EFE3", surfaceInverted: "#292018",
      textPrimary: "#292018", textSecondary: "#645546", textMuted: "#877564", textInverted: "#FFFBF5",
      borderSubtle: "#E8DAC8", borderStrong: "#D5C2AA", headerBg: "#FFFBF5", headerText: "#292018", footerBg: "#292018", footerText: "#E8DAC8",
    },
  },
  {
    name: "Lavender Mist",
    mood: "Soft iris & deep plum",
    colors: {
      brandPrimary: "#6D28D9", brandPrimaryHover: "#5B21B6", brandAccent: "#EC4899", brandAccentHover: "#DB2777",
      surfaceBase: "#FAF8FF", surfaceSubtle: "#FFFFFF", surfaceMuted: "#F3EEFF", surfaceInverted: "#2E1065",
      textPrimary: "#1E1B4B", textSecondary: "#5B557E", textMuted: "#7E78A1", textInverted: "#FFFFFF",
      borderSubtle: "#E6E0F8", borderStrong: "#CFC6EE", headerBg: "#FFFFFF", headerText: "#1E1B4B", footerBg: "#1E1B4B", footerText: "#E6E0F8",
    },
  },
  {
    name: "Noir Gold",
    mood: "Onyx & champagne",
    colors: {
      brandPrimary: "#C9A96E", brandPrimaryHover: "#B08D50", brandAccent: "#E5C992", brandAccentHover: "#C9A96E",
      surfaceBase: "#0E0E10", surfaceSubtle: "#161619", surfaceMuted: "#222227", surfaceInverted: "#1A1A1F",
      textPrimary: "#F5F2EC", textSecondary: "#B4AFA4", textMuted: "#8B867C", textInverted: "#0E0E10",
      borderSubtle: "#28282E", borderStrong: "#3A3A42", headerBg: "#0E0E10", headerText: "#F5F2EC", footerBg: "#070708", footerText: "#B4AFA4",
    },
  },
];

const DISPLAY_FONT_GROUPS: { group: string; fonts: { id: string; label: string }[] }[] = [
  {
    group: "Modern & Clean (Sans-Serif)",
    fonts: [
      { id: "Plus Jakarta Sans", label: "Plus Jakarta Sans — Crisp & Friendly" },
      { id: "Inter", label: "Inter — Clean Everyday Modern" },
      { id: "Poppins", label: "Poppins — Geometric Boutique" },
      { id: "Montserrat", label: "Montserrat — Sleek Commercial" },
      { id: "DM Sans", label: "DM Sans — Soft Minimalist" },
      { id: "Manrope", label: "Manrope — Crisp Tech & Studio" },
      { id: "Outfit", label: "Outfit — Confident Activewear" },
      { id: "Sora", label: "Sora — Futuristic Clean" },
      { id: "Space Grotesk", label: "Space Grotesk — Sharp Studio" },
      { id: "Syne", label: "Syne — Artistic Statement" },
    ],
  },
  {
    group: "Luxury & Magazine (Editorial Serif)",
    fonts: [
      { id: "Playfair Display", label: "Playfair Display — Classic Luxury" },
      { id: "Cormorant Garamond", label: "Cormorant Garamond — Graceful Fashion" },
      { id: "Instrument Serif", label: "Instrument Serif — Parisian Editorial" },
      { id: "Fraunces", label: "Fraunces — Warm Artisan Organic" },
      { id: "Lora", label: "Lora — Storytelling Serif" },
      { id: "Merriweather", label: "Merriweather — Warm Traditional" },
      { id: "DM Serif Display", label: "DM Serif Display — Rich Magazine" },
      { id: "Bodoni Moda", label: "Bodoni Moda — High-Contrast Runway" },
      { id: "Cinzel", label: "Cinzel — Fine Jewellery Heritage" },
    ],
  },
  {
    group: "Bold Posters & Drops",
    fonts: [
      { id: "Oswald", label: "Oswald — Tall Punchy Headlines" },
      { id: "Bebas Neue", label: "Bebas Neue — All-Caps Drop Poster" },
    ],
  },
];

const BODY_FONT_OPTIONS: { id: string; label: string }[] = [
  { id: "Inter", label: "Inter — Ultra-Readable Everywhere" },
  { id: "Plus Jakarta Sans", label: "Plus Jakarta Sans — Soft & Friendly" },
  { id: "DM Sans", label: "DM Sans — Clean & Airy" },
  { id: "Poppins", label: "Poppins — Rounded Modern" },
  { id: "Manrope", label: "Manrope — Crisp Geometric" },
  { id: "Nunito Sans", label: "Nunito Sans — Warm & Approachable" },
  { id: "Work Sans", label: "Work Sans — Editorial Clean" },
  { id: "Lato", label: "Lato — Friendly & Balanced" },
  { id: "Open Sans", label: "Open Sans — Classic Legibility" },
  { id: "Source Sans 3", label: "Source Sans 3 — Crisp Magazine Body" },
  { id: "Roboto", label: "Roboto — Universal Clean" },
  { id: "Space Grotesk", label: "Space Grotesk — Minimal Studio" },
];

const FONT_PAIRINGS: { name: string; vibe: string; displayFont: string; bodyFont: string }[] = [
  { name: "Boutique Luxury", vibe: "Serif + Clean", displayFont: "Playfair Display", bodyFont: "Plus Jakarta Sans" },
  { name: "Modern D2C", vibe: "Crisp Everyday", displayFont: "Plus Jakarta Sans", bodyFont: "Inter" },
  { name: "Warm Organic", vibe: "Craft & Care", displayFont: "Fraunces", bodyFont: "DM Sans" },
  { name: "Fine Heritage", vibe: "Jewellery & Gold", displayFont: "Cinzel", bodyFont: "Manrope" },
  { name: "Fashion Magazine", vibe: "High Contrast", displayFont: "Bodoni Moda", bodyFont: "Work Sans" },
  { name: "Bold Drop Store", vibe: "Sports & Tech", displayFont: "Outfit", bodyFont: "Poppins" },
];

export function StyleAndBrandTabs({
  activeTab,
  theme,
  onChangeTheme,
  onUploadFile,
  newNavLabel,
  setNewNavLabel,
  newNavHref,
  setNewNavHref,
  newNavBadge,
  setNewNavBadge,
  onAddNavItem,
  onRemoveNavItem,
  onAddFooterColumn,
  onRemoveFooterColumn,
}: StyleAndBrandTabsProps) {
  if (activeTab === "identity") {
    return (
      <div className={`${CARD_CLS} p-6 space-y-6`}>
        <div className="border-b border-slate-100 pb-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ImageIcon className="text-emerald-600" size={18} />
            Your Brand Name, Logo &amp; Contact Info
          </h2>
          <p className={`${HELP_CLS} mt-1`}>
            These details appear in your top header, browser tab, and customer contact pages.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={LABEL_CLS}>Store Name *</label>
            <input
              type="text"
              value={theme.identity?.storeName || ""}
              onChange={(e) =>
                onChangeTheme({
                  ...theme,
                  identity: { ...theme.identity, storeName: e.target.value },
                })
              }
              placeholder="e.g. Malabar Botanicals"
              className={INPUT_CLS}
            />
          </div>

          <div>
            <label className={LABEL_CLS}>Short Tagline / Slogan</label>
            <input
              type="text"
              value={theme.identity?.tagline || ""}
              onChange={(e) =>
                onChangeTheme({
                  ...theme,
                  identity: { ...theme.identity, tagline: e.target.value },
                })
              }
              placeholder="e.g. Pure skincare crafted in small batches"
              className={INPUT_CLS}
            />
          </div>

          <div>
            <label className={LABEL_CLS}>Store Logo</label>
            {(() => {
              const rawLogo = theme.identity?.logoUrl || "";
              const hasCustomLogo = Boolean(rawLogo && rawLogo !== "/images/logo.svg" && !rawLogo.endsWith("/logo.svg"));
              return (
                <>
                  <div className="flex items-center gap-3">
                    {hasCustomLogo ? (
                      <img
                        src={rawLogo}
                        alt="Store logo preview"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = "none";
                        }}
                        className="w-10 h-10 rounded-lg object-contain bg-slate-50 border border-slate-200 p-1 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-slate-50 border border-dashed border-slate-300 flex items-center justify-center text-slate-400 shrink-0">
                        <ImageIcon size={16} />
                      </div>
                    )}
                    <input
                      type="text"
                      value={hasCustomLogo ? rawLogo : ""}
                      onChange={(e) =>
                        onChangeTheme({
                          ...theme,
                          identity: { ...theme.identity, logoUrl: e.target.value },
                        })
                      }
                      placeholder="Using store name text logo (upload PNG/SVG to replace)"
                      className={INPUT_CLS}
                    />
                    <label className={`${BTN_SECONDARY_CLS} shrink-0`}>
                      <UploadCloudIcon size={14} />
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            onUploadFile(file, "logo", (url) =>
                              onChangeTheme({
                                ...theme,
                                identity: { ...theme.identity, logoUrl: url },
                              })
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                  <p className={`${HELP_CLS} mt-1`}>
                    {hasCustomLogo
                      ? "Recommended: wide transparent PNG or SVG image."
                      : `Currently showing "${theme.identity?.storeName || "Your Store"}" as a crisp text logo. Upload an image anytime to use a custom logo.`}
                  </p>
                </>
              );
            })()}
          </div>

          <div>
            <label className={LABEL_CLS}>Browser Tab Icon (Small Square Icon)</label>
            {(() => {
              const rawFav = theme.identity?.faviconUrl || "";
              const hasCustomFav = Boolean(rawFav && rawFav !== "/favicon.ico" && !rawFav.endsWith("/images/favicon.ico"));
              return (
                <>
                  <div className="flex items-center gap-3">
                    {hasCustomFav ? (
                      <img
                        src={rawFav}
                        alt="Favicon preview"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = "none";
                        }}
                        className="w-10 h-10 rounded-lg object-contain bg-slate-50 border border-slate-200 p-1.5 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-slate-50 border border-dashed border-slate-300 flex items-center justify-center text-slate-400 shrink-0">
                        <GlobeIcon size={16} />
                      </div>
                    )}
                    <input
                      type="text"
                      value={hasCustomFav ? rawFav : ""}
                      onChange={(e) =>
                        onChangeTheme({
                          ...theme,
                          identity: { ...theme.identity, faviconUrl: e.target.value },
                        })
                      }
                      placeholder="Paste square icon link or upload..."
                      className={INPUT_CLS}
                    />
                    <label className={`${BTN_SECONDARY_CLS} shrink-0`}>
                      <UploadCloudIcon size={14} />
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            onUploadFile(file, "favicon", (url) =>
                              onChangeTheme({
                                ...theme,
                                identity: { ...theme.identity, faviconUrl: url },
                              })
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                  <p className={`${HELP_CLS} mt-1`}>
                    Shown beside your store title in Chrome, Safari, and bookmarks.
                  </p>
                </>
              );
            })()}
          </div>

          <div>
            <label className={LABEL_CLS}>Customer Support Email</label>
            <input
              type="email"
              value={theme.identity?.contactEmail || ""}
              onChange={(e) =>
                onChangeTheme({
                  ...theme,
                  identity: { ...theme.identity, contactEmail: e.target.value },
                })
              }
              placeholder="support@yourstore.com"
              className={INPUT_CLS}
            />
          </div>

          <div>
            <label className={LABEL_CLS}>Support Phone / WhatsApp Number</label>
            <input
              type="text"
              value={theme.identity?.contactPhone || ""}
              onChange={(e) =>
                onChangeTheme({
                  ...theme,
                  identity: { ...theme.identity, contactPhone: e.target.value },
                })
              }
              placeholder="+91 98765 43210"
              className={INPUT_CLS}
            />
          </div>

          <div className="md:col-span-2">
            <label className={LABEL_CLS}>Store Address (Shown in Footer &amp; Contact Page)</label>
            <input
              type="text"
              value={theme.identity?.contactAddress || ""}
              onChange={(e) =>
                onChangeTheme({
                  ...theme,
                  identity: { ...theme.identity, contactAddress: e.target.value },
                })
              }
              placeholder="Street, City, State, PIN Code"
              className={INPUT_CLS}
            />
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === "colors") {
    const c = theme.colors;
    return (
      <div className="space-y-5">
        {/* Header + Dual Light/Dark Live Swatch Check */}
        <div className={`${CARD_CLS} p-6 space-y-5`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <SlidersIcon className="text-emerald-600" size={18} />
                Store Colors &amp; Quick Color Moods
              </h2>
              <p className={`${HELP_CLS} mt-1`}>
                Pick a ready-made palette with one click or fine-tune any individual color below.
              </p>
            </div>

            {/* Instant Live Contrast Preview */}
            <div
              className="rounded-xl px-4 py-3 border flex items-center gap-4 shrink-0"
              style={{
                backgroundColor: c.surfaceBase || "#FFFFFF",
                borderColor: c.borderSubtle || "#E2E8F0",
              }}
            >
              <div>
                <div className="text-xs font-bold" style={{ color: c.textPrimary || "#0F172A" }}>
                  Sample Title Text
                </div>
                <div className="text-[11px]" style={{ color: c.textSecondary || "#475569" }}>
                  Description text preview
                </div>
              </div>
              <span
                className="px-3 py-1.5 rounded-lg text-[11px] font-semibold"
                style={{
                  backgroundColor: c.brandPrimary || "#0F172A",
                  color: c.textInverted || "#FFFFFF",
                }}
              >
                Buy Now
              </span>
            </div>
          </div>

          {/* 8 One-Click Quick Color Moods */}
          <div className="space-y-2.5">
            <span className="text-xs font-bold text-slate-700 block">Quick Color Palettes (One-Click Apply)</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {COLOR_MOOD_PALETTES.map((pal) => (
                <button
                  key={pal.name}
                  type="button"
                  onClick={() => onChangeTheme({ ...theme, colors: { ...pal.colors } })}
                  className="p-3 rounded-xl bg-slate-50 hover:bg-white border border-slate-200 hover:border-emerald-500 text-left transition cursor-pointer group"
                >
                  <div className="flex items-center gap-1.5 mb-2">
                    {[pal.colors.surfaceBase, pal.colors.brandPrimary, pal.colors.brandAccent, pal.colors.footerBg].map((hex, i) => (
                      <span
                        key={i}
                        className="w-4 h-4 rounded-full border border-slate-300"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <div className="text-xs font-bold text-slate-900 group-hover:text-emerald-700">
                    {pal.name}
                  </div>
                  <div className="text-[10px] text-slate-500">{pal.mood}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Grouped Plain-English Color Pickers */}
        {COLOR_GROUPS.map((group) => (
          <div key={group.title} className={`${CARD_CLS} p-6 space-y-4`}>
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">{group.title}</h3>
              <p className={HELP_CLS}>{group.subtitle}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {group.fields.map(({ key, label, desc }) => {
                const val = (theme.colors as any)[key] || "#FFFFFF";
                return (
                  <div key={key} className={`${SUBCARD_CLS} p-4 space-y-2`}>
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-bold text-slate-900">{label}</label>
                      <div
                        className="w-5 h-5 rounded-md border border-slate-300 shadow-2xs shrink-0"
                        style={{ backgroundColor: val }}
                      />
                    </div>
                    <p className={HELP_CLS}>{desc}</p>
                    <div className="flex items-center gap-2 pt-0.5">
                      <input
                        type="color"
                        value={val.startsWith("#") && val.length === 7 ? val : "#111112"}
                        onChange={(e) =>
                          onChangeTheme({
                            ...theme,
                            colors: { ...theme.colors, [key]: e.target.value },
                          })
                        }
                        className="w-9 h-9 rounded-lg border border-slate-300 bg-white cursor-pointer p-0.5 shrink-0"
                      />
                      <input
                        type="text"
                        value={val}
                        onChange={(e) =>
                          onChangeTheme({
                            ...theme,
                            colors: { ...theme.colors, [key]: e.target.value },
                          })
                        }
                        className="flex-1 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-900 uppercase focus:outline-none focus:border-emerald-600"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (activeTab === "typography") {
    const curDisplay = theme.typography?.displayFont || "Plus Jakarta Sans";
    const curBody = theme.typography?.bodyFont || "Inter";
    const curWeight = theme.typography?.headingWeight || "bold";
    const curBodySize = theme.typography?.bodySize || "base";

    return (
      <div className={`${CARD_CLS} p-6 space-y-6`}>
        <div className="border-b border-slate-100 pb-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <TypeIcon className="text-emerald-600" size={18} />
            Google Fonts, Style &amp; Page Layout
          </h2>
          <p className={`${HELP_CLS} mt-1`}>
            Choose from 20+ Google Fonts or pick a curated font pairing below to give your store its own personality.
          </p>
        </div>

        {/* Live Font Specimen */}
        <div className={`${SUBCARD_CLS} p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
              Live Font Preview
            </span>
            <p
              className="text-2xl text-slate-900"
              style={{
                fontFamily: `'${curDisplay}', Georgia, sans-serif`,
                fontWeight:
                  curWeight === "normal" ? 400 : curWeight === "medium" ? 500 : curWeight === "semibold" ? 600 : 700,
              }}
            >
              Crafted for Everyday Moments.
            </p>
            <p
              className={`text-slate-600 ${
                curBodySize === "sm" ? "text-xs" : curBodySize === "lg" ? "text-base" : "text-sm"
              }`}
              style={{ fontFamily: `'${curBody}', sans-serif` }}
            >
              {curDisplay} headings paired with {curBody} body copy — crisp prices like ₹1,499 &amp; $24.00.
            </p>
          </div>
          <button
            type="button"
            className="shrink-0 px-5 py-2.5 text-xs font-semibold text-white transition"
            style={{
              backgroundColor: theme.colors.brandPrimary || "#0F172A",
              borderRadius:
                theme.styling?.buttonStyle === "pill"
                  ? "9999px"
                  : theme.styling?.buttonStyle === "sharp"
                    ? "2px"
                    : "8px",
            }}
          >
            Sample Button Shape
          </button>
        </div>

        {/* 6 Visual One-Click Font Pairings */}
        <div className="space-y-2.5">
          <label className={LABEL_CLS}>Quick Font Pairings (Click to Apply Both Heading &amp; Body Fonts)</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {FONT_PAIRINGS.map((pair) => {
              const active = curDisplay === pair.displayFont && curBody === pair.bodyFont;
              return (
                <button
                  key={pair.name}
                  type="button"
                  onClick={() =>
                    onChangeTheme({
                      ...theme,
                      typography: {
                        ...theme.typography,
                        displayFont: pair.displayFont as any,
                        bodyFont: pair.bodyFont as any,
                      },
                    })
                  }
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    active
                      ? "bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/15"
                      : "bg-slate-50 border-slate-200 hover:bg-white hover:border-slate-300"
                  }`}
                >
                  <div
                    className="text-2xl font-bold text-slate-900 leading-none mb-2"
                    style={{ fontFamily: `'${pair.displayFont}', serif` }}
                  >
                    Aa
                  </div>
                  <div className="text-xs font-bold text-slate-900">{pair.name}</div>
                  <div className="text-[10px] text-slate-500 truncate">{pair.vibe}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={LABEL_CLS}>Title &amp; Heading Google Font (21 Fonts)</label>
            <select
              value={curDisplay}
              onChange={(e) =>
                onChangeTheme({
                  ...theme,
                  typography: { ...theme.typography, displayFont: e.target.value as any },
                })
              }
              className={INPUT_CLS}
            >
              {DISPLAY_FONT_GROUPS.map((grp) => (
                <optgroup key={grp.group} label={grp.group}>
                  {grp.fonts.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div>
            <label className={LABEL_CLS}>Body &amp; Product Details Google Font (12 Fonts)</label>
            <select
              value={curBody}
              onChange={(e) =>
                onChangeTheme({
                  ...theme,
                  typography: { ...theme.typography, bodyFont: e.target.value as any },
                })
              }
              className={INPUT_CLS}
            >
              {BODY_FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={LABEL_CLS}>Heading Weight</label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: "normal", label: "Light" },
                { id: "medium", label: "Medium" },
                { id: "semibold", label: "Semi-Bold" },
                { id: "bold", label: "Bold" },
              ].map((item) => {
                const isCur = curWeight === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      onChangeTheme({
                        ...theme,
                        typography: { ...theme.typography, headingWeight: item.id as any },
                      })
                    }
                    className={`py-2 px-2 text-xs font-semibold rounded-lg border text-center transition cursor-pointer ${
                      isCur
                        ? "bg-emerald-50 text-emerald-700 border-emerald-500 ring-2 ring-emerald-500/15"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className={LABEL_CLS}>Reading Text Size</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "sm", label: "Compact" },
                { id: "base", label: "Regular" },
                { id: "lg", label: "Comfortable" },
              ].map((item) => {
                const isCur = curBodySize === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      onChangeTheme({
                        ...theme,
                        typography: { ...theme.typography, bodySize: item.id as any },
                      })
                    }
                    className={`py-2 px-2 text-xs font-semibold rounded-lg border text-center transition cursor-pointer ${
                      isCur
                        ? "bg-emerald-50 text-emerald-700 border-emerald-500 ring-2 ring-emerald-500/15"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className={LABEL_CLS}>Box &amp; Card Corner Style</label>
            <div className="grid grid-cols-5 gap-2">
              {[
                { id: "none", label: "Square" },
                { id: "sm", label: "Slight" },
                { id: "md", label: "Medium" },
                { id: "lg", label: "Round" },
                { id: "full", label: "Pill" },
              ].map((item) => {
                const isCur = theme.styling?.borderRadius === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      onChangeTheme({
                        ...theme,
                        styling: { ...theme.styling, borderRadius: item.id as any },
                      })
                    }
                    className={`py-2.5 px-2 text-xs font-semibold rounded-lg border text-center transition cursor-pointer ${
                      isCur
                        ? "bg-emerald-50 text-emerald-700 border-emerald-500 ring-2 ring-emerald-500/15"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className={LABEL_CLS}>Button Shape</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "sharp", label: "Sharp Corners" },
                { id: "rounded", label: "Soft Rounded" },
                { id: "pill", label: "Full Pill" },
              ].map((item) => {
                const isCur = theme.styling?.buttonStyle === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      onChangeTheme({
                        ...theme,
                        styling: { ...theme.styling, buttonStyle: item.id as any },
                      })
                    }
                    className={`py-2.5 px-2 text-xs font-semibold rounded-lg border text-center transition cursor-pointer ${
                      isCur
                        ? "bg-emerald-50 text-emerald-700 border-emerald-500 ring-2 ring-emerald-500/15"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-slate-100">
            <div>
              <label className={LABEL_CLS}>Top Banner Layout</label>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { id: "editorial_fullbleed", label: "Full Photo Banner", desc: "Edge-to-edge hero picture with text overlay" },
                  { id: "split_showcase", label: "Side-by-Side Split", desc: "Text on left, large photo on right" },
                  { id: "bento_fanned", label: "Layered Card Deck", desc: "Clean top banner + angled featured cards" },
                  { id: "bold_drop", label: "Poster Centerpiece", desc: "Bold centered announcement + CTA" },
                  { id: "botanical_arch", label: "Curved Arched Frame", desc: "Soft rounded boutique frame" },
                ].map((item) => {
                  const isCur = (theme.styling?.heroStyle || "editorial_fullbleed") === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        onChangeTheme({
                          ...theme,
                          styling: { ...theme.styling, heroStyle: item.id as any },
                        })
                      }
                      className={`p-3 text-left rounded-xl border transition cursor-pointer ${
                        isCur
                          ? "bg-emerald-50 text-emerald-900 border-emerald-500 ring-2 ring-emerald-500/15"
                          : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="text-xs font-bold">{item.label}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{item.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className={LABEL_CLS}>Product Photo Shape</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "portrait", label: "Tall (3:4)" },
                    { id: "square", label: "Square (1:1)" },
                    { id: "landscape", label: "Wide (4:3)" },
                  ].map((item) => {
                    const isCur = (theme.styling?.productAspect || "portrait") === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          onChangeTheme({
                            ...theme,
                            styling: { ...theme.styling, productAspect: item.id as any },
                          })
                        }
                        className={`py-2.5 text-xs font-semibold rounded-lg border text-center transition cursor-pointer ${
                          isCur
                            ? "bg-emerald-50 text-emerald-700 border-emerald-500 ring-2 ring-emerald-500/15"
                            : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={LABEL_CLS}>Products Per Row (Desktop)</label>
                  <div className="flex gap-1.5">
                    {([2, 3, 4] as const).map((cols) => {
                      const isCur = (theme.styling?.gridColumns || 4) === cols;
                      return (
                        <button
                          key={cols}
                          type="button"
                          onClick={() =>
                            onChangeTheme({
                              ...theme,
                              styling: { ...theme.styling, gridColumns: cols },
                            })
                          }
                          className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition cursor-pointer ${
                            isCur
                              ? "bg-emerald-50 text-emerald-700 border-emerald-500 ring-2 ring-emerald-500/15"
                              : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          {cols}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLS}>Top Menu Bar Layout</label>
                  <select
                    value={theme.styling?.headerStyle || "floating"}
                    onChange={(e) =>
                      onChangeTheme({
                        ...theme,
                        styling: { ...theme.styling, headerStyle: e.target.value as any },
                      })
                    }
                    className={INPUT_CLS}
                  >
                    <option value="floating">Clean Floating Bar</option>
                    <option value="sticky">Full-Width Sticky Bar</option>
                    <option value="minimal">Compact Minimal Bar</option>
                    <option value="stacked">Logo Centered Above Menu</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === "navigation") {
    return (
      <div className={`${CARD_CLS} p-6 space-y-6`}>
        <div className="border-b border-slate-100 pb-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <LayoutIcon className="text-emerald-600" size={18} />
            Top Menu &amp; Announcement Strip
          </h2>
          <p className={`${HELP_CLS} mt-1`}>
            Add a promotion bar at the very top of your site and organize the navigation links shoppers click.
          </p>
        </div>

        {/* Announcement Toggle */}
        <div className={`${SUBCARD_CLS} p-4 flex items-center justify-between gap-4`}>
          <div>
            <div className="text-sm font-bold text-slate-900">Top Announcement Strip</div>
            <p className={HELP_CLS}>
              Show free shipping thresholds, festive offers, or discount codes above your menu bar.
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={theme.announcement?.enabled}
              onChange={(e) =>
                onChangeTheme({
                  ...theme,
                  announcement: { ...theme.announcement, enabled: e.target.checked },
                })
              }
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:shadow-xs after:transition-all peer-checked:bg-emerald-600" />
          </label>
        </div>

        {theme.announcement?.enabled && (
          <div className={`${SUBCARD_CLS} p-4 space-y-4`}>
            <div
              className="rounded-lg px-4 py-2 text-center text-xs font-semibold shadow-2xs"
              style={{
                backgroundColor: theme.announcement?.bgColor || "#10B981",
                color: theme.announcement?.textColor || "#FFFFFF",
              }}
            >
              {theme.announcement?.text || "Announcement preview text"}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className={LABEL_CLS}>Announcement Message</label>
                <input
                  type="text"
                  value={theme.announcement?.text || ""}
                  onChange={(e) =>
                    onChangeTheme({
                      ...theme,
                      announcement: { ...theme.announcement, text: e.target.value },
                    })
                  }
                  placeholder="e.g. Free Express Delivery on orders above ₹999"
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Link When Clicked</label>
                <input
                  type="text"
                  value={theme.announcement?.linkUrl || ""}
                  onChange={(e) =>
                    onChangeTheme({
                      ...theme,
                      announcement: { ...theme.announcement, linkUrl: e.target.value },
                    })
                  }
                  placeholder="/products"
                  className={INPUT_CLS}
                />
              </div>
              <div className="flex items-center gap-6">
                <div>
                  <label className={LABEL_CLS}>Strip Color</label>
                  <input
                    type="color"
                    value={theme.announcement?.bgColor || "#10B981"}
                    onChange={(e) =>
                      onChangeTheme({
                        ...theme,
                        announcement: { ...theme.announcement, bgColor: e.target.value },
                      })
                    }
                    className="w-10 h-10 rounded-lg border border-slate-300 bg-white cursor-pointer p-0.5"
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Text Color</label>
                  <input
                    type="color"
                    value={theme.announcement?.textColor || "#FFFFFF"}
                    onChange={(e) =>
                      onChangeTheme({
                        ...theme,
                        announcement: { ...theme.announcement, textColor: e.target.value },
                      })
                    }
                    className="w-10 h-10 rounded-lg border border-slate-300 bg-white cursor-pointer p-0.5"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Menu Links */}
        <div className={`${SUBCARD_CLS} p-4 space-y-4`}>
          <div className="border-b border-slate-200 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Top Menu Links</h3>
            <p className={HELP_CLS}>
              Choose which links appear beside your store logo (for example: Shop All, Collections, Offers).
            </p>
          </div>

          <div className="space-y-2">
            {(theme.navigation?.menuItems || []).map((item, idx) => (
              <div
                key={item.id || idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white p-2.5 rounded-xl border border-slate-200"
              >
                <input
                  type="text"
                  value={item.label}
                  placeholder="Button text"
                  onChange={(e) => {
                    const next = [...(theme.navigation?.menuItems || [])];
                    next[idx] = { ...next[idx], label: e.target.value };
                    onChangeTheme({
                      ...theme,
                      navigation: { ...theme.navigation, menuItems: next },
                    });
                  }}
                  className="sm:col-span-4 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
                />
                <input
                  type="text"
                  value={item.href}
                  placeholder="/products"
                  onChange={(e) => {
                    const next = [...(theme.navigation?.menuItems || [])];
                    next[idx] = { ...next[idx], href: e.target.value };
                    onChangeTheme({
                      ...theme,
                      navigation: { ...theme.navigation, menuItems: next },
                    });
                  }}
                  className="sm:col-span-5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-700 focus:bg-white focus:border-emerald-600 focus:outline-none"
                />
                <input
                  type="text"
                  value={item.badge || ""}
                  placeholder="Tag (optional)"
                  onChange={(e) => {
                    const next = [...(theme.navigation?.menuItems || [])];
                    next[idx] = { ...next[idx], badge: e.target.value || undefined };
                    onChangeTheme({
                      ...theme,
                      navigation: { ...theme.navigation, menuItems: next },
                    });
                  }}
                  className="sm:col-span-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:bg-white focus:border-emerald-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => onRemoveNavItem(item.id)}
                  className="sm:col-span-1 p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg flex justify-center transition cursor-pointer"
                  title="Remove link"
                >
                  <TrashIcon size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-slate-200">
            <input
              type="text"
              value={newNavLabel}
              onChange={(e) => setNewNavLabel(e.target.value)}
              placeholder="Menu Name (e.g. Gift Sets)"
              className="sm:col-span-4 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900"
            />
            <input
              type="text"
              value={newNavHref}
              onChange={(e) => setNewNavHref(e.target.value)}
              placeholder="/collections"
              className="sm:col-span-4 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-900"
            />
            <input
              type="text"
              value={newNavBadge}
              onChange={(e) => setNewNavBadge(e.target.value)}
              placeholder="Tag (e.g. NEW)"
              className="sm:col-span-2 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900"
            />
            <button
              type="button"
              onClick={onAddNavItem}
              className={`${BTN_PRIMARY_CLS} sm:col-span-2 py-1.5`}
            >
              + Add Link
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Footer & Web Link
  return (
    <div className={`${CARD_CLS} p-6 space-y-6`}>
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <CheckCircleIcon className="text-emerald-600" size={18} />
          Footer Links &amp; Website Address
        </h2>
        <p className={`${HELP_CLS} mt-1`}>
          Customize what appears at the bottom of every page and connect your own custom web domain.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className={LABEL_CLS}>Footer About Line</label>
          <input
            type="text"
            value={theme.footer?.tagline || ""}
            onChange={(e) =>
              onChangeTheme({
                ...theme,
                footer: { ...theme.footer, tagline: e.target.value },
              })
            }
            placeholder="A short one-line promise about your store"
            className={INPUT_CLS}
          />
        </div>

        <div>
          <label className={LABEL_CLS}>Copyright Line</label>
          <input
            type="text"
            value={theme.footer?.copyrightText || ""}
            onChange={(e) =>
              onChangeTheme({
                ...theme,
                footer: { ...theme.footer, copyrightText: e.target.value },
              })
            }
            placeholder="© 2026 Your Store. All rights reserved."
            className={INPUT_CLS}
          />
        </div>

        <div>
          <label className={LABEL_CLS}>Default Store Web Address</label>
          <input
            type="text"
            disabled
            value={theme.domain?.primaryDomain || "storefront"}
            className="w-full bg-slate-100 border border-slate-200 text-slate-500 rounded-lg px-3 py-2 text-sm font-mono cursor-not-allowed"
          />
        </div>

        <div>
          <label className={LABEL_CLS}>Custom Domain (Optional)</label>
          <input
            type="text"
            value={theme.domain?.customDomain || ""}
            placeholder="shop.yourbrand.com"
            onChange={(e) =>
              onChangeTheme({
                ...theme,
                domain: { ...theme.domain, customDomain: e.target.value },
              })
            }
            className={`${INPUT_CLS} font-mono`}
          />
          <p className={`${HELP_CLS} mt-1`}>
            Connect your own `.com` or `.in` domain anytime from Billing &amp; Domains.
          </p>
        </div>
      </div>

      {/* Footer Link Columns */}
      <div className="pt-5 border-t border-slate-100 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Footer Link Columns</h3>
            <p className={HELP_CLS}>Organize links like Policies, About Us, and Categories into columns.</p>
          </div>
          <button type="button" onClick={onAddFooterColumn} className={BTN_PRIMARY_CLS}>
            <PlusIcon size={14} />
            Add Column
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {(theme.footer?.columns || []).map((col, colIdx) => (
            <div key={col.id || colIdx} className={`${SUBCARD_CLS} p-4 space-y-3`}>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={col.title}
                  onChange={(e) => {
                    const cols = [...(theme.footer?.columns || [])];
                    cols[colIdx] = { ...cols[colIdx], title: e.target.value };
                    onChangeTheme({
                      ...theme,
                      footer: { ...theme.footer, columns: cols },
                    });
                  }}
                  className="flex-1 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => onRemoveFooterColumn(col.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                  title="Remove column"
                >
                  <TrashIcon size={14} />
                </button>
              </div>

              <div className="space-y-2">
                {(col.links || []).map((lnk, lnkIdx) => (
                  <div key={lnk.id || lnkIdx} className="flex gap-1.5 items-center">
                    <input
                      type="text"
                      value={lnk.label}
                      placeholder="Link text"
                      onChange={(e) => {
                        const cols = [...(theme.footer?.columns || [])];
                        const links = [...(cols[colIdx].links || [])];
                        links[lnkIdx] = { ...links[lnkIdx], label: e.target.value };
                        cols[colIdx] = { ...cols[colIdx], links };
                        onChangeTheme({
                          ...theme,
                          footer: { ...theme.footer, columns: cols },
                        });
                      }}
                      className="w-1/2 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-900"
                    />
                    <input
                      type="text"
                      value={lnk.href}
                      placeholder="/page"
                      onChange={(e) => {
                        const cols = [...(theme.footer?.columns || [])];
                        const links = [...(cols[colIdx].links || [])];
                        links[lnkIdx] = { ...links[lnkIdx], href: e.target.value };
                        cols[colIdx] = { ...cols[colIdx], links };
                        onChangeTheme({
                          ...theme,
                          footer: { ...theme.footer, columns: cols },
                        });
                      }}
                      className="w-1/2 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-mono text-slate-700"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const cols = [...(theme.footer?.columns || [])];
                        cols[colIdx] = {
                          ...cols[colIdx],
                          links: (cols[colIdx].links || []).filter((_, i) => i !== lnkIdx),
                        };
                        onChangeTheme({
                          ...theme,
                          footer: { ...theme.footer, columns: cols },
                        });
                      }}
                      className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <XIcon size={12} />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  const cols = [...(theme.footer?.columns || [])];
                  cols[colIdx] = {
                    ...cols[colIdx],
                    links: [
                      ...(cols[colIdx].links || []),
                      { id: `flink_${Date.now()}`, label: "New Page", href: "/products" },
                    ],
                  };
                  onChangeTheme({
                    ...theme,
                    footer: { ...theme.footer, columns: cols },
                  });
                }}
                className={`${BTN_SECONDARY_CLS} w-full py-1.5 text-[11px]`}
              >
                + Add Link
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
