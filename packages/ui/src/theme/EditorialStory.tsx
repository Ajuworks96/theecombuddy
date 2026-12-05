"use client";

import React from "react";
import type { HomepageSection } from "@the-ecom-buddy/types";

interface EditorialStoryProps {
  section?: HomepageSection;
}

export const EditorialStory: React.FC<EditorialStoryProps> = ({ section }) => {
  const cfg = section?.config || {};
  const badge = cfg.badge || "THE PHILOSOPHY";
  const headline = cfg.headline || "Fewer, Better Things — Designed to Outlast the Ephemeral.";
  const paragraph =
    cfg.paragraph ||
    "We stand against disposable culture. Every textile, studio instrument, and handcrafted object in our collection is created alongside master artisans who honor natural materials. Rooted in organic fibres, heirloom metals, and restorative botanicals that age with quiet dignity.";
  
  const mainImage =
    cfg.image ||
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80";
  const detailImage =
    cfg.detailImage ||
    "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80";
  const ctaLabel = cfg.ctaLabel || "Read The Full Manifesto";
  const ctaLink = cfg.ctaLink || "/about";
  const detailCaption = cfg.detailCaption || "Artisanal Detail No. 04";
  const stats = Array.isArray(cfg.stats) && cfg.stats.length >= 3
    ? cfg.stats
    : [
        { value: cfg.stat1Value || "100%", label: cfg.stat1Label || "Traceable Sourcing" },
        { value: cfg.stat2Value || "Zero", label: cfg.stat2Label || "Synthetic Waste" },
        { value: cfg.stat3Value || "10-Yr", label: cfg.stat3Label || "Heritage Longevity" },
      ];

  return (
    <section
      className="w-full py-20 sm:py-28 border-t overflow-hidden"
      style={{ backgroundColor: "var(--surface-base)", borderColor: "var(--border-subtle)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Asymmetrical Editorial Image Duo */}
          <div className="lg:col-span-7 grid grid-cols-12 gap-4 items-center">
            <div
              className="col-span-8 overflow-hidden aspect-[4/5] shadow-lg border"
              style={{
                borderRadius: "var(--theme-radius)",
                borderColor: "var(--border-subtle)",
                backgroundColor: "var(--surface-muted)",
              }}
            >
              <img
                src={mainImage}
                alt={headline}
                className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="col-span-4 -ml-4 sm:-ml-8 pt-12">
              <div
                className="overflow-hidden aspect-[3/4] shadow-xl border"
                style={{
                  borderRadius: "var(--theme-radius)",
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--surface-muted)",
                }}
              >
                <img
                  src={detailImage}
                  alt={detailCaption}
                  className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-700"
                />
              </div>
              <p
                className="mt-3 text-[10px] uppercase tracking-[0.2em] font-medium text-center"
                style={{ color: "var(--text-muted)" }}
              >
                {detailCaption}
              </p>
            </div>
          </div>

          {/* Right Column: Editorial Manifesto */}
          <div className="lg:col-span-5 flex flex-col gap-6 lg:pl-4">
            <div className="flex items-center gap-3">
              <span className="w-6 h-px" style={{ backgroundColor: "var(--brand-primary)" }} />
              <span
                className="text-[11px] font-semibold uppercase tracking-[0.2em]"
                style={{ color: "var(--brand-primary)" }}
              >
                {badge}
              </span>
            </div>

            <h2
              className="text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight leading-[1.18]"
              style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}
            >
              {headline}
            </h2>

            <p
              className="text-sm sm:text-base leading-relaxed font-normal"
              style={{ color: "var(--text-secondary)" }}
            >
              {paragraph}
            </p>

            {/* Quiet Pillar Commitments */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t" style={{ borderColor: "var(--border-subtle)" }}>
              {stats.slice(0, 3).map((s: any, idx: number) => (
                <div key={idx}>
                  <span
                    className="text-2xl sm:text-3xl font-light"
                    style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}
                  >
                    {s.value}
                  </span>
                  <p
                    className="text-[11px] uppercase tracking-wider mt-1"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {s.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <a
                href={ctaLink}
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] hover:opacity-80 transition-opacity group"
                style={{ color: "var(--brand-primary)" }}
              >
                <span>{ctaLabel}</span>
                <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
              </a>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
