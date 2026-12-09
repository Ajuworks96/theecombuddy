"use client";

import React from "react";
import type { HomepageSection, ThemePresetId } from "@the-ecom-buddy/types";
import type { StoreProduct, StoreRegion } from "./types";

interface ProductGridProps {
  section?: HomepageSection;
  products?: StoreProduct[];
  currentRegion?: StoreRegion;
  presetId?: ThemePresetId;
  cardStyle?: "bordered" | "tactile" | "elevated" | "flat";
  productAspect?: "portrait" | "square" | "landscape";
  gridColumns?: 2 | 3 | 4;
}

function formatPrice(amount?: number | null, currencyCode: string = "inr"): string {
  if (amount == null) return "₹0";
  const upper = currencyCode.toUpperCase();
  const symbols: Record<string, string> = {
    INR: "₹",
    USD: "$",
    EUR: "€",
    GBP: "£",
    AED: "AED ",
  };
  const sym = symbols[upper] || `${upper} `;

  return `${sym}${Number(amount).toLocaleString("en-IN", {
    minimumFractionDigits: upper === "INR" ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  section,
  products = [],
  currentRegion,
  cardStyle = "bordered",
  productAspect,
  gridColumns,
}) => {
  const title = section?.title || "Signature Acquisitions";
  const subtitle = section?.subtitle || "Selected editions crafted for enduring permanence.";
  const limit = Number(section?.config?.limit || 8);
  const cols = Number(section?.config?.columns || gridColumns || 4);
  const ratio = (section?.config?.aspectRatio || productAspect || "portrait") as
    | "portrait"
    | "square"
    | "landscape";

  const displayProducts = products.slice(0, limit);

  const aspectClass =
    ratio === "landscape"
      ? "aspect-[4/3]"
      : ratio === "square"
      ? "aspect-square"
      : "aspect-[3/4]";

  const gridClass =
    cols === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : cols === 3
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";

  const cardExtraClass =
    cardStyle === "elevated"
      ? "shadow-md hover:shadow-xl"
      : cardStyle === "flat"
      ? "shadow-none hover:shadow-sm"
      : "shadow-xs hover:shadow-lg";

  return (
    <section
      style={{ backgroundColor: "var(--surface-base)" }}
      className="w-full py-16 sm:py-24 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div
          style={{ borderColor: "var(--border-subtle)" }}
          className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-5 border-b gap-5"
        >
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span
                style={{ backgroundColor: "var(--brand-primary)" }}
                className="w-4 h-[1.5px]"
              />
              <span
                style={{ color: "var(--brand-primary)" }}
                className="text-[11px] font-semibold uppercase tracking-[0.2em]"
              >
                {section?.config?.badge || "CURATED CATALOG"}
              </span>
            </div>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-primary)",
              }}
              className="text-3xl sm:text-4xl font-semibold tracking-tight"
            >
              {title}
            </h2>
            {subtitle && (
              <p
                style={{ color: "var(--text-secondary)" }}
                className="mt-1.5 text-sm font-normal max-w-xl"
              >
                {subtitle}
              </p>
            )}
          </div>
          <a
            href="/products"
            style={{ color: "var(--text-primary)" }}
            className="text-xs uppercase tracking-[0.16em] font-semibold hover:opacity-75 transition-opacity flex items-center gap-2 group shrink-0"
          >
            <span>Explore All Products</span>
            <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
          </a>
        </div>

        {/* Empty state */}
        {displayProducts.length === 0 ? (
          <div
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--surface-subtle)",
              borderRadius: "var(--theme-radius)",
            }}
            className="text-center py-16 border border-dashed"
          >
            <p
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-primary)",
              }}
              className="text-lg"
            >
              No products published in this storefront channel yet.
            </p>
            <p style={{ color: "var(--text-muted)" }} className="mt-1 text-xs">
              Add or publish items from Merchant Console &rarr; Products.
            </p>
          </div>
        ) : (
          <div className={`grid ${gridClass} gap-6 lg:gap-7`}>
            {displayProducts.map((prod) => {
              const firstVariant = prod.variants?.[0];
              const calculatedPrice = firstVariant?.calculated_price;
              const currency =
                calculatedPrice?.currency_code || currentRegion?.currency_code || "inr";
              const amount =
                calculatedPrice?.calculated_amount ?? firstVariant?.prices?.[0]?.amount ?? 0;
              const originalAmount = calculatedPrice?.original_amount;
              const hasDiscount = originalAmount && originalAmount > amount;
              const collectionTitle = prod.collection?.title || prod.categories?.[0]?.name;

              return (
                <div
                  key={prod.id}
                  style={{
                    backgroundColor: "var(--surface-subtle)",
                    borderColor: "var(--border-subtle)",
                    borderRadius: "var(--theme-radius)",
                  }}
                  className={`group flex flex-col justify-between overflow-hidden border transition-all duration-300 ${cardExtraClass}`}
                >
                  {/* Adaptive Aspect Image Frame */}
                  <a
                    href={`/products/${prod.handle}`}
                    style={{ backgroundColor: "var(--surface-muted)" }}
                    className={`relative block ${aspectClass} overflow-hidden`}
                  >
                    {prod.thumbnail ? (
                      <img
                        src={prod.thumbnail}
                        alt={prod.title}
                        className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center opacity-30">
                        <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1}
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                      </div>
                    )}

                    {hasDiscount ? (
                      <span
                        style={{
                          backgroundColor: "var(--brand-primary)",
                          color: "var(--brand-on-primary)",
                        }}
                        className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[9px] font-semibold uppercase tracking-[0.14em] shadow-xs"
                      >
                        Offer
                      </span>
                    ) : null}
                  </a>

                  {/* Details */}
                  <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                    <div>
                      {collectionTitle && (
                        <p
                          style={{ color: "var(--text-muted)" }}
                          className="text-[10px] uppercase tracking-[0.16em] font-semibold mb-1"
                        >
                          {collectionTitle}
                        </p>
                      )}
                      <h3
                        style={{
                          fontFamily: "var(--font-display)",
                          color: "var(--text-primary)",
                        }}
                        className="text-base font-medium leading-snug line-clamp-2 group-hover:opacity-80 transition-opacity"
                      >
                        <a href={`/products/${prod.handle}`}>{prod.title}</a>
                      </h3>
                      {prod.subtitle && (
                        <p
                          style={{ color: "var(--text-secondary)" }}
                          className="mt-1 text-xs line-clamp-1 font-normal"
                        >
                          {prod.subtitle}
                        </p>
                      )}
                    </div>

                    {/* Price & Quick Link */}
                    <div
                      style={{ borderColor: "var(--border-subtle)" }}
                      className="pt-3 border-t flex items-center justify-between gap-2"
                    >
                      <div className="flex items-baseline gap-2">
                        <span
                          style={{ color: "var(--text-primary)" }}
                          className="font-price font-bold text-base tabular-nums tracking-tight"
                        >
                          {formatPrice(amount, currency)}
                        </span>
                        {hasDiscount && (
                          <span
                            style={{ color: "var(--text-muted)" }}
                            className="font-price font-normal text-xs line-through tabular-nums"
                          >
                            {formatPrice(originalAmount, currency)}
                          </span>
                        )}
                      </div>

                      <a
                        href={`/products/${prod.handle}`}
                        style={{
                          backgroundColor: "var(--brand-primary)",
                          color: "var(--brand-on-primary)",
                          borderRadius: "var(--button-radius)",
                        }}
                        className="px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity shrink-0"
                      >
                        {section?.config?.ctaLabel || "Shop"}
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
