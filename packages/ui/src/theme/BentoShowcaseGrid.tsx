"use client";

import React from "react";
import type { HomepageSection } from "@the-ecom-buddy/types";
import type { StoreProduct } from "./types";

interface BentoTileConfig {
  id?: string;
  eyebrow?: string;
  metric?: string;
  headline: string;
  subline?: string;
  image?: string;
  href?: string;
  accentBg?: string;
}

interface BentoShowcaseGridProps {
  section?: HomepageSection;
  products?: StoreProduct[];
}

const DEFAULT_TILES: BentoTileConfig[] = [
  {
    id: "left_top",
    eyebrow: "SIGNATURE FORMULATION",
    headline: "Botanical rituals for skin.",
    subline: "Cold-pressed saffron & rosehip",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=85",
    href: "/products/kumkumadi-saffron-facial-serum",
  },
  {
    id: "left_bottom",
    eyebrow: "OVER 20,000+",
    metric: "99.4%",
    headline: "Verified orders across 5 currencies.",
    subline: "INR • USD • AED • GBP • EUR",
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=85",
    href: "/products/organic-linen-resort-overshirt",
  },
  {
    id: "top_wide",
    eyebrow: "STUDIO EDITION",
    metric: "+18k",
    headline: "Listeners tuned to our Studio ANC.",
    subline: "Reference acoustics engineered for all-day clarity.",
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=85",
    href: "/products/studio-reference-anc-headphones",
  },
  {
    id: "mid_left",
    eyebrow: "PURE CRAFT",
    headline: "Copper vessels",
    subline: "Hand-hammered",
    image: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85",
    href: "/products/hammered-copper-carafe-set",
  },
  {
    id: "mid_right",
    eyebrow: "DOORSTEP DISPATCH",
    headline: "Express 24H",
    subline: "Tracked & Insured",
    image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=85",
    href: "/products/artisan-stoneware-ceramic-vase",
  },
  {
    id: "bottom_wide",
    eyebrow: "GLOBAL CHECKOUT",
    headline: "Seamless pay with cards, UPI & COD.",
    subline: "Live exchange conversion",
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1100&q=85",
    href: "/products/botanical-glow-body-lotion",
  },
  {
    id: "bottom_right",
    eyebrow: "HERITAGE SCORE",
    metric: "100%",
    headline: "Curated lots",
    subline: "Batch certified",
    image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
    href: "/collections",
  },
];

export const BentoShowcaseGrid: React.FC<BentoShowcaseGridProps> = ({
  section,
  products = [],
}) => {
  const cfg = (section?.config || {}) as Record<string, any>;
  const eyebrow = cfg.eyebrow || "CURATED ARCHITECTURE";
  const heading = section?.title || "Designed for enduring daily objects.";
  const subtitle = section?.subtitle || "Explore flagship capsules crafted across skincare, studio acoustics, home stoneware, and organic textiles.";
  const darkBg = cfg.canvasBg || "#111112";

  const customTiles: BentoTileConfig[] = Array.isArray(cfg.tiles) && cfg.tiles.length >= 6
    ? cfg.tiles
    : DEFAULT_TILES.map((def, idx) => {
        const prod = products[idx % Math.max(1, products.length)];
        return {
          ...def,
          image: def.image || prod?.thumbnail || undefined,
        };
      });

  const leftTop = customTiles[0] || DEFAULT_TILES[0];
  const leftBottom = customTiles[1] || DEFAULT_TILES[1];
  const topWide = customTiles[2] || DEFAULT_TILES[2];
  const midLeft = customTiles[3] || DEFAULT_TILES[3];
  const midRight = customTiles[4] || DEFAULT_TILES[4];
  const botWide = customTiles[5] || DEFAULT_TILES[5];
  const botRight = customTiles[6] || DEFAULT_TILES[6];

  const TileCard = ({
    tile,
    className = "",
    largeMetric = false,
  }: {
    tile: BentoTileConfig;
    className?: string;
    largeMetric?: boolean;
  }) => (
    <a
      href={tile.href || "/products"}
      className={`group relative overflow-hidden rounded-[22px] sm:rounded-[26px] border border-white/10 bg-[#1B1B1D] block transition-all duration-500 hover:border-white/25 hover:-translate-y-0.5 shadow-2xl ${className}`}
    >
      {tile.image && (
        <img
          src={tile.image}
          alt={tile.headline}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-70 group-hover:opacity-85 group-hover:scale-105 transition-all duration-700"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20" />
      <div className="relative z-10 h-full p-5 sm:p-7 flex flex-col justify-between text-white">
        {tile.eyebrow ? (
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65">
            {tile.eyebrow}
          </span>
        ) : (
          <span />
        )}
        <div className="space-y-1.5">
          {tile.metric && (
            <div
              style={{ fontFamily: "var(--font-display)" }}
              className={`${largeMetric ? "text-3xl sm:text-5xl" : "text-2xl sm:text-4xl"} font-semibold tracking-tight text-white tabular-nums`}
            >
              {tile.metric}
            </div>
          )}
          <h3
            style={{ fontFamily: "var(--font-display)" }}
            className="text-lg sm:text-2xl font-medium tracking-tight leading-snug text-white"
          >
            {tile.headline}
          </h3>
          {tile.subline && (
            <p className="text-xs text-white/70 font-normal">
              {tile.subline}
            </p>
          )}
        </div>
      </div>
    </a>
  );

  return (
    <section
      style={{ backgroundColor: darkBg }}
      className="w-full py-16 sm:py-24 text-white overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {(heading || subtitle) && (
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-8">
            <div className="max-w-xl">
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/50 block mb-2.5">
                {eyebrow}
              </span>
              <h2
                style={{ fontFamily: "var(--font-display)" }}
                className="text-2xl sm:text-4xl font-semibold tracking-tight text-white leading-tight"
              >
                {heading}
              </h2>
            </div>
            {subtitle && (
              <p className="text-xs sm:text-sm text-white/65 max-w-md leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
        )}

        {/* Asymmetric 12-Col Bento Matrix (Surundul Architectural Rhythm) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left 4 Cols: Two Stacked Feature Tiles */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <TileCard tile={leftTop} className="min-h-[240px] lg:h-[260px]" />
            <TileCard tile={leftBottom} className="min-h-[270px] flex-1" largeMetric />
          </div>

          {/* Right 8 Cols: Top Wide + Dual Middle + Asymmetric Bottom */}
          <div className="lg:col-span-8 grid grid-cols-12 gap-4">
            <TileCard
              tile={topWide}
              className="col-span-12 min-h-[210px] sm:min-h-[230px]"
              largeMetric
            />
            <TileCard tile={midLeft} className="col-span-12 sm:col-span-6 min-h-[145px]" />
            <TileCard tile={midRight} className="col-span-12 sm:col-span-6 min-h-[145px]" />
            <TileCard tile={botWide} className="col-span-12 sm:col-span-7 min-h-[180px]" />
            <TileCard tile={botRight} className="col-span-12 sm:col-span-5 min-h-[180px]" largeMetric />
          </div>
        </div>
      </div>
    </section>
  );
};
