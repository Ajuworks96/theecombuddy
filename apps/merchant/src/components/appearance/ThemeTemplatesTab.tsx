"use client";

import React, { useMemo, useState } from "react";
import { THEME_PRESET_SPECS, StorefrontThemeRenderer } from "@the-ecom-buddy/ui";
import type { ThemeConfig, ThemePresetId } from "@the-ecom-buddy/types";
import {
  CheckCircleIcon,
  CheckIcon,
  EyeIcon,
  RefreshIcon,
  SearchIcon,
  XIcon,
} from "@/components/icons";
import {
  BTN_DARK_CLS,
  BTN_PRIMARY_CLS,
  BTN_SECONDARY_CLS,
  CARD_CLS,
  FRIENDLY_PRESET_COPY,
  buildThemeFromPresetSpec,
  getFriendlyGridLabel,
} from "./appearance-helpers";

interface ThemeTemplatesTabProps {
  theme: ThemeConfig;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onApplyPreset: (presetId: ThemePresetId, mode: "full" | "style_only") => void;
  previewData: { categories: any[]; products: any[] };
  applyingPresetId: string | null;
}

export function ThemeTemplatesTab({
  theme,
  selectedCategory,
  onSelectCategory,
  onApplyPreset,
  previewData,
  applyingPresetId,
}: ThemeTemplatesTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [modalPresetId, setModalPresetId] = useState<ThemePresetId | null>(null);
  const [modalDevice, setModalDevice] = useState<"desktop" | "mobile">("desktop");

  const presetIds = Object.keys(THEME_PRESET_SPECS) as ThemePresetId[];
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(Object.values(THEME_PRESET_SPECS).map((s) => s.category)))],
    []
  );

  const filteredIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return presetIds.filter((id) => {
      const spec = THEME_PRESET_SPECS[id];
      const matchesCategory = selectedCategory === "All" || spec.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      const friendly = FRIENDLY_PRESET_COPY[id];
      return (
        spec.name.toLowerCase().includes(q) ||
        spec.category.toLowerCase().includes(q) ||
        (friendly?.bestFor || "").toLowerCase().includes(q) ||
        (friendly?.shortDesc || "").toLowerCase().includes(q)
      );
    });
  }, [presetIds, selectedCategory, searchQuery]);

  const previewSpec = modalPresetId ? THEME_PRESET_SPECS[modalPresetId] : null;
  const previewTheme = useMemo(() => {
    if (!previewSpec) return null;
    return buildThemeFromPresetSpec(theme, previewSpec);
  }, [theme, previewSpec]);

  return (
    <div className="space-y-6">
      {/* Header + Filter Bar */}
      <div className={`${CARD_CLS} p-5 space-y-4`}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">
                Choose a Store Design ({presetIds.length} Ready-Made Looks)
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircleIcon size={12} />
                Your products & prices always stay safe
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Browse styles made for different businesses. Click <strong className="text-slate-700">Preview</strong> to inspect any design with your own products before applying it.
            </p>
          </div>

          <div className="relative w-full md:w-64 shrink-0">
            <SearchIcon
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search business or style..."
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-emerald-600 transition"
            />
          </div>
        </div>

        {/* Clean Category Pills */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white shadow-2xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                }`}
              >
                {cat === "All" ? "All Styles" : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty Search Result */}
      {filteredIds.length === 0 && (
        <div className={`${CARD_CLS} p-10 text-center space-y-2`}>
          <p className="text-sm font-semibold text-slate-900">
            No store designs match &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="text-xs text-slate-500">
            Try clearing your search or choosing &ldquo;All Styles&rdquo; above.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              onSelectCategory("All");
            }}
            className={`${BTN_SECONDARY_CLS} mt-2`}
          >
            Show All Designs
          </button>
        </div>
      )}

      {/* Store Design Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredIds.map((presetId) => {
          const spec = THEME_PRESET_SPECS[presetId];
          const friendly = FRIENDLY_PRESET_COPY[presetId];
          const isSelected = theme.presetId === presetId;
          const isApplying = applyingPresetId === presetId;
          const heroSlide = spec.starterSlides?.[0];
          const c = spec.defaultColors;

          return (
            <div
              key={presetId}
              className={`bg-white rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 ${
                isSelected
                  ? "border-2 border-emerald-500 ring-4 ring-emerald-500/10 shadow-md"
                  : "border border-slate-200 hover:border-slate-300 hover:shadow-md shadow-2xs"
              }`}
            >
              {/* Visual Storefront Mini-Mockup with Real Photography */}
              <div className="p-3.5 bg-slate-100/80 border-b border-slate-200/80 relative group">
                <div
                  className="rounded-xl border overflow-hidden shadow-xs"
                  style={{ borderColor: c.borderSubtle, backgroundColor: c.surfaceBase }}
                >
                  {/* Mini Browser Top Bar */}
                  <div className="px-2.5 py-1.5 bg-slate-200/70 border-b border-slate-300/60 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400/70" />
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400/70" />
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400/70" />
                    </div>
                    <span className="text-[9px] font-medium text-slate-500 truncate">
                      {friendly?.bestFor || spec.category}
                    </span>
                  </div>

                  {/* Store Mini Header */}
                  <div
                    className="px-3 py-1.5 flex items-center justify-between border-b"
                    style={{ backgroundColor: c.headerBg, borderColor: c.borderSubtle }}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: c.brandPrimary }}
                      />
                      <span
                        className="text-[9px] font-bold tracking-wide truncate max-w-[110px]"
                        style={{ color: c.headerText, fontFamily: spec.displayFont }}
                      >
                        {spec.name.split(" ")[0]}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 opacity-60">
                      <span className="text-[7px]" style={{ color: c.headerText }}>Shop</span>
                      <span className="text-[7px]" style={{ color: c.headerText }}>Collections</span>
                    </div>
                  </div>

                  {/* Visual Hero Preview Using Real Preset Photo */}
                  <div className="p-2.5">
                    {spec.heroStyle === "split_showcase" && (
                      <div className="grid grid-cols-12 gap-2 items-center h-28">
                        <div className="col-span-6 space-y-1.5 pr-1">
                          <span
                            className="inline-block text-[7px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded"
                            style={{ backgroundColor: c.surfaceMuted, color: c.textSecondary }}
                          >
                            {heroSlide?.badge || "Featured"}
                          </span>
                          <div
                            className="text-xs font-bold leading-tight line-clamp-2"
                            style={{ color: c.textPrimary, fontFamily: spec.displayFont }}
                          >
                            {heroSlide?.heading || spec.name}
                          </div>
                          <span
                            className="inline-block text-[8px] font-semibold px-2 py-0.5 rounded"
                            style={{
                              backgroundColor: heroSlide?.buttonBgColor || c.brandPrimary,
                              color: heroSlide?.buttonTextColor || c.textInverted,
                            }}
                          >
                            {heroSlide?.ctaLabel || "Shop Now"}
                          </span>
                        </div>
                        <div
                          className="col-span-6 h-full rounded-lg overflow-hidden border"
                          style={{ borderColor: c.borderSubtle, backgroundColor: c.surfaceMuted }}
                        >
                          {heroSlide?.desktopImageUrl && (
                            <img
                              src={heroSlide.desktopImageUrl}
                              alt={spec.name}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                      </div>
                    )}

                    {spec.heroStyle === "botanical_arch" && (
                      <div className="grid grid-cols-12 gap-2 items-center h-28">
                        <div className="col-span-7 space-y-1.5 pr-1">
                          <span
                            className="inline-block text-[7px] font-semibold uppercase tracking-wider"
                            style={{ color: c.brandPrimary }}
                          >
                            {heroSlide?.subheading || "Organic Care"}
                          </span>
                          <div
                            className="text-xs font-bold leading-tight line-clamp-2"
                            style={{ color: c.textPrimary, fontFamily: spec.displayFont }}
                          >
                            {heroSlide?.heading || spec.name}
                          </div>
                          <span
                            className="inline-block text-[8px] font-semibold px-2.5 py-0.5 rounded-full"
                            style={{ backgroundColor: c.brandPrimary, color: c.textInverted }}
                          >
                            {heroSlide?.ctaLabel || "Explore"}
                          </span>
                        </div>
                        <div
                          className="col-span-5 h-full rounded-t-full overflow-hidden border"
                          style={{ borderColor: c.borderSubtle, backgroundColor: c.surfaceSubtle }}
                        >
                          {heroSlide?.desktopImageUrl && (
                            <img
                              src={heroSlide.desktopImageUrl}
                              alt={spec.name}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                      </div>
                    )}

                    {spec.heroStyle === "bento_fanned" && (
                      <div className="grid grid-cols-12 gap-2 items-center h-28">
                        <div className="col-span-6 space-y-1.5">
                          <span
                            className="inline-block text-[7px] font-semibold uppercase px-1.5 py-0.5 rounded-full border"
                            style={{ borderColor: c.borderStrong, color: c.textSecondary }}
                          >
                            Curated Store
                          </span>
                          <div
                            className="text-xs font-bold leading-tight line-clamp-2"
                            style={{ color: c.textPrimary, fontFamily: spec.displayFont }}
                          >
                            {heroSlide?.heading || spec.name}
                          </div>
                          <span
                            className="inline-block text-[8px] font-semibold px-2.5 py-0.5 rounded-full"
                            style={{ backgroundColor: c.brandPrimary, color: c.textInverted }}
                          >
                            Shop Collection
                          </span>
                        </div>
                        <div className="col-span-6 relative h-full">
                          <div
                            className="absolute right-0 top-2 w-16 h-20 rounded-lg overflow-hidden border rotate-6 shadow-xs"
                            style={{ borderColor: c.borderStrong, backgroundColor: c.surfaceMuted }}
                          >
                            {spec.starterSlides?.[1]?.desktopImageUrl && (
                              <img
                                src={spec.starterSlides[1].desktopImageUrl}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div
                            className="absolute right-5 top-1 w-16 h-20 rounded-lg overflow-hidden border -rotate-3 shadow-sm"
                            style={{ borderColor: c.borderSubtle, backgroundColor: c.surfaceSubtle }}
                          >
                            {heroSlide?.desktopImageUrl && (
                              <img
                                src={heroSlide.desktopImageUrl}
                                alt={spec.name}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {(spec.heroStyle === "editorial_fullbleed" || spec.heroStyle === "bold_drop") && (
                      <div className="h-28 rounded-lg overflow-hidden relative flex items-end p-2.5">
                        {heroSlide?.desktopImageUrl && (
                          <img
                            src={heroSlide.desktopImageUrl}
                            alt={spec.name}
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        )}
                        <div
                          className="absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(to top, rgba(15,23,42,0.82) 0%, rgba(15,23,42,0.25) 60%, rgba(15,23,42,0.08) 100%)",
                          }}
                        />
                        <div className="relative z-10 w-full flex items-end justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-[7px] font-semibold uppercase tracking-wider text-white/80 block">
                              {heroSlide?.badge || spec.category}
                            </span>
                            <div
                              className="text-xs font-bold text-white leading-tight truncate"
                              style={{ fontFamily: spec.displayFont }}
                            >
                              {heroSlide?.heading || spec.name}
                            </div>
                          </div>
                          <span
                            className="shrink-0 text-[8px] font-semibold px-2 py-1 rounded"
                            style={{
                              backgroundColor: heroSlide?.buttonBgColor || c.brandPrimary,
                              color: heroSlide?.buttonTextColor || "#FFFFFF",
                            }}
                          >
                            {heroSlide?.ctaLabel || "Shop"}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Mini Product Card Strip */}
                    <div
                      className={`grid gap-1.5 mt-2 ${
                        spec.gridColumns === 3 ? "grid-cols-3" : "grid-cols-4"
                      }`}
                    >
                      {Array.from({ length: spec.gridColumns === 3 ? 3 : 4 }).map((_, i) => (
                        <div
                          key={i}
                          className="h-5 rounded border flex items-center px-1 gap-1"
                          style={{ backgroundColor: c.surfaceSubtle, borderColor: c.borderSubtle }}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-xs shrink-0"
                            style={{ backgroundColor: c.surfaceMuted }}
                          />
                          <span
                            className="h-1 flex-1 rounded-full opacity-35"
                            style={{ backgroundColor: c.textPrimary }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Hover Quick Preview Trigger */}
                <button
                  type="button"
                  onClick={() => setModalPresetId(presetId)}
                  className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/95 hover:bg-white text-slate-900 text-[11px] font-semibold border border-slate-200 shadow-sm cursor-pointer"
                >
                  <EyeIcon size={13} />
                  Preview
                </button>
              </div>

              {/* Card Body — Plain Language, Zero Clutter */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-slate-900">{spec.name}</h3>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                            <CheckIcon size={10} />
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">
                        {spec.category}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {friendly?.shortDesc || spec.tagline}
                  </p>

                  {/* Palette + Easy Reading Info */}
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1.5" title="Theme Color Palette">
                      {[c.surfaceBase, c.brandPrimary, c.brandAccent, c.headerBg].map((hex, i) => (
                        <span
                          key={i}
                          className="w-4 h-4 rounded-full border border-slate-300 shadow-2xs"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] text-slate-500">
                      {getFriendlyGridLabel(spec)}
                    </span>
                  </div>
                </div>

                {/* Clean Action Area */}
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setModalPresetId(presetId)}
                      className={`${BTN_SECONDARY_CLS} px-3`}
                    >
                      <EyeIcon size={14} />
                      Preview
                    </button>

                    <button
                      type="button"
                      disabled={isApplying}
                      onClick={() => onApplyPreset(presetId, "full")}
                      className={`flex-1 ${
                        isSelected ? BTN_PRIMARY_CLS : BTN_DARK_CLS
                      }`}
                    >
                      {isApplying ? (
                        <>
                          <RefreshIcon size={14} className="animate-spin" />
                          Applying...
                        </>
                      ) : isSelected ? (
                        "Reset Default Layout"
                      ) : (
                        "Use This Design"
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={isApplying}
                    onClick={() => onApplyPreset(presetId, "style_only")}
                    className="w-full text-center text-[11px] font-medium text-slate-500 hover:text-emerald-700 py-1 transition cursor-pointer"
                  >
                    Only change colors &amp; fonts (keep my current banners)
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Preset Quick Preview Modal (Zero Risk Before Applying!) */}
      {modalPresetId && previewSpec && previewTheme && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Top Bar */}
            <div className="px-5 py-3.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                    Preview Only
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 truncate">
                    {previewSpec.name}
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  This shows how your actual products will look with this design. Nothing changes until you click Apply.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex bg-slate-100 p-1 rounded-lg border border-slate-200">
                  {(["desktop", "mobile"] as const).map((dev) => (
                    <button
                      key={dev}
                      type="button"
                      onClick={() => setModalDevice(dev)}
                      className={`px-3 py-1 text-xs font-semibold capitalize rounded-md transition cursor-pointer ${
                        modalDevice === dev
                          ? "bg-white text-slate-900 shadow-2xs"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      {dev}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const id = modalPresetId;
                    setModalPresetId(null);
                    onApplyPreset(id, "full");
                  }}
                  className={BTN_PRIMARY_CLS}
                >
                  <CheckIcon size={14} />
                  Use This Design
                </button>

                <button
                  type="button"
                  onClick={() => setModalPresetId(null)}
                  className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                  aria-label="Close preview"
                >
                  <XIcon size={18} />
                </button>
              </div>
            </div>

            {/* Live Renderer Viewport */}
            <div className="flex-1 overflow-y-auto bg-slate-100 p-4 sm:p-6 flex justify-center">
              <div
                className={`transition-all duration-300 bg-white rounded-xl overflow-hidden shadow-xl border border-slate-200 h-fit ${
                  modalDevice === "desktop" ? "w-full max-w-[1200px]" : "w-[375px]"
                }`}
              >
                <StorefrontThemeRenderer
                  theme={previewTheme as any}
                  categories={previewData.categories}
                  products={previewData.products}
                  isMerchantPreview={true}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
