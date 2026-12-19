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

const COLOR_FIELDS: { key: keyof ThemeConfig["colors"]; label: string; desc: string }[] = [
  { key: "brandPrimary", label: "Main Button Color", desc: "Used for Buy Now buttons & important actions" },
  { key: "brandAccent", label: "Highlight Color", desc: "Used for badges, offers, and small accents" },
  { key: "surfaceBase", label: "Page Background", desc: "Overall background color of your website" },
  { key: "surfaceSubtle", label: "Card Background", desc: "Background behind product tiles and panels" },
  { key: "headerBg", label: "Top Bar Background", desc: "Background behind your logo and top menu" },
  { key: "footerBg", label: "Bottom Footer Background", desc: "Background color of the bottom footer area" },
  { key: "textPrimary", label: "Heading & Title Text", desc: "Main color used for headings & product names" },
  { key: "textSecondary", label: "Body & Subtitle Text", desc: "Softer ink used for descriptions & prices" },
  { key: "borderSubtle", label: "Card Border & Lines", desc: "Subtle dividing lines around boxes and cards" },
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
      <div className={`${CARD_CLS} p-6 space-y-6`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <SlidersIcon className="text-emerald-600" size={18} />
              Store Colors &amp; Readability
            </h2>
            <p className={`${HELP_CLS} mt-1`}>
              Click any color square to pick a shade from your brand palette. Check the preview box below to confirm text is easy to read.
            </p>
          </div>

          {/* Instant Live Swatch Check */}
          <div
            className="rounded-xl px-4 py-3 border flex items-center gap-4 shrink-0"
            style={{
              backgroundColor: c.surfaceBase || "#FFFFFF",
              borderColor: c.borderSubtle || "#E2E8F0",
            }}
          >
            <div>
              <div
                className="text-xs font-bold"
                style={{ color: c.textPrimary || "#0F172A" }}
              >
                Sample Title Text
              </div>
              <div
                className="text-[11px]"
                style={{ color: c.textSecondary || "#475569" }}
              >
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {COLOR_FIELDS.map(({ key, label, desc }) => {
            const val = (theme.colors as any)[key] || "#FFFFFF";
            return (
              <div key={key} className={`${SUBCARD_CLS} p-4 space-y-2.5`}>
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
    );
  }

  if (activeTab === "typography") {
    return (
      <div className={`${CARD_CLS} p-6 space-y-6`}>
        <div className="border-b border-slate-100 pb-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <TypeIcon className="text-emerald-600" size={18} />
            Fonts, Corners &amp; Page Layout
          </h2>
          <p className={`${HELP_CLS} mt-1`}>
            Fine-tune your store&apos;s font pairing, button shapes, and how products line up on screen.
          </p>
        </div>

        {/* Live Font Specimen */}
        <div className={`${SUBCARD_CLS} p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
              Live Font Preview
            </span>
            <p
              className="text-xl font-bold text-slate-900"
              style={{ fontFamily: theme.typography?.displayFont || "Plus Jakarta Sans" }}
            >
              Crafted for Everyday Moments.
            </p>
            <p
              className="text-xs text-slate-600"
              style={{ fontFamily: theme.typography?.bodyFont || "Inter" }}
            >
              This is how product names, prices, and descriptions appear to shoppers.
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={LABEL_CLS}>Title &amp; Heading Font</label>
            <select
              value={theme.typography?.displayFont || "Plus Jakarta Sans"}
              onChange={(e) =>
                onChangeTheme({
                  ...theme,
                  typography: { ...theme.typography, displayFont: e.target.value as any },
                })
              }
              className={INPUT_CLS}
            >
              <option value="Plus Jakarta Sans">Plus Jakarta Sans (Modern &amp; Friendly)</option>
              <option value="Playfair Display">Playfair Display (Classic Editorial)</option>
              <option value="Instrument Serif">Instrument Serif (Luxury Fashion)</option>
              <option value="Outfit">Outfit (Bold &amp; Sporty)</option>
              <option value="Cinzel">Cinzel (Heritage &amp; Jewellery)</option>
            </select>
          </div>

          <div>
            <label className={LABEL_CLS}>Body &amp; Price Font</label>
            <select
              value={theme.typography?.bodyFont || "Inter"}
              onChange={(e) =>
                onChangeTheme({
                  ...theme,
                  typography: { ...theme.typography, bodyFont: e.target.value as any },
                })
              }
              className={INPUT_CLS}
            >
              <option value="Inter">Inter (Easy to Read Everywhere)</option>
              <option value="Plus Jakarta Sans">Plus Jakarta Sans (Soft &amp; Balanced)</option>
              <option value="Geist">Geist (Clean Minimal)</option>
              <option value="Roboto">Roboto (Classic Standard)</option>
            </select>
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
