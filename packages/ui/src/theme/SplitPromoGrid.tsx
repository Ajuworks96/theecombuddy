"use client";

import React from "react";
import type { HomepageSection } from "@the-ecom-buddy/types";

interface SplitPromoGridProps {
  section?: HomepageSection;
}

export const SplitPromoGrid: React.FC<SplitPromoGridProps> = ({ section }) => {
  const cfg = section?.config || {};
  const sectionTitle = section?.title || "Curated Capsules";
  const sectionSubtitle = section?.subtitle;

  const cards = [
    {
      badge: cfg.leftBadge || "CURATED EDIT",
      title: cfg.leftTitle || "Signature Arrivals",
      subtitle: cfg.leftSubtitle || "Limited seasonal capsule crafted in small batches",
      cta: cfg.leftCta || "Explore Edit",
      href: cfg.leftHref || "/products",
      image:
        cfg.leftImage ||
        "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=85",
    },
    {
      badge: cfg.rightBadge || "BESTSELLERS",
      title: cfg.rightTitle || "Client Favorites",
      subtitle: cfg.rightSubtitle || "Most-loved pieces backed by verified 5-star reviews",
      cta: cfg.rightCta || "Shop Now",
      href: cfg.rightHref || "/collections",
      image:
        cfg.rightImage ||
        "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85",
    },
  ];

  return (
    <section
      style={{ backgroundColor: "var(--surface-base)" }}
      className="w-full py-14 sm:py-20 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {(sectionTitle || sectionSubtitle) && (
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2
                style={{
                  fontFamily: "var(--font-display)",
                  color: "var(--text-primary)",
                }}
                className="text-2xl sm:text-3xl font-semibold tracking-tight"
              >
                {sectionTitle}
              </h2>
              {sectionSubtitle && (
                <p
                  style={{ color: "var(--text-secondary)" }}
                  className="text-sm mt-1 max-w-xl"
                >
                  {sectionSubtitle}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cards.map((card, i) => (
            <a
              key={i}
              href={card.href}
              style={{
                borderRadius: "var(--theme-radius)",
                borderColor: "var(--border-subtle)",
              }}
              className="group relative overflow-hidden aspect-[4/3] sm:aspect-[16/11] border flex flex-col justify-end p-7 sm:p-10 shadow-sm hover:shadow-xl transition-all"
            >
              <img
                src={card.image}
                alt={card.title}
                className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
              <div className="relative z-10 max-w-md space-y-2">
                <span
                  style={{ backgroundColor: "var(--brand-primary)" }}
                  className="inline-block px-2.5 py-1 rounded text-[10px] font-semibold uppercase tracking-[0.16em] text-white"
                >
                  {card.badge}
                </span>
                <h3
                  style={{ fontFamily: "var(--font-display)" }}
                  className="text-2xl sm:text-3xl font-semibold text-white leading-tight"
                >
                  {card.title}
                </h3>
                {card.subtitle && (
                  <p className="text-xs sm:text-sm text-white/80 line-clamp-2">
                    {card.subtitle}
                  </p>
                )}
                <div className="pt-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-white group-hover:underline">
                  <span>{card.cta}</span>
                  <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
