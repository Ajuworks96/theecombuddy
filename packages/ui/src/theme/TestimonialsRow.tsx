"use client";

import React from "react";
import type { HomepageSection } from "@the-ecom-buddy/types";

interface TestimonialItem {
  name: string;
  location?: string;
  quote: string;
  rating?: number;
  product?: string;
}

const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    name: "Ananya Nair",
    location: "Kochi, IN",
    rating: 5,
    product: "Signature Collection",
    quote:
      "Packaging and finish genuinely surpassed luxury retail brands. Express delivery arrived in under 48 hours.",
  },
  {
    name: "Rohan Mehta",
    location: "Mumbai, IN",
    rating: 5,
    product: "Verified Buyer",
    quote:
      "Seamless UPI checkout, instant WhatsApp tracking link, and rock-solid build quality right out of the box.",
  },
  {
    name: "Sarah Al-Mansoor",
    location: "Dubai, AE",
    rating: 5,
    product: "International Order",
    quote:
      "Paid cleanly in AED with transparent shipping and arrived in spotless condition. Will order again.",
  },
];

export const TestimonialsRow: React.FC<{ section?: HomepageSection }> = ({ section }) => {
  const title = section?.title || "Verified Customer Stories";
  const subtitle =
    section?.subtitle || "Trusted by discerning shoppers across India, UAE, UK & worldwide.";
  const items: TestimonialItem[] =
    Array.isArray(section?.config?.items) && section.config.items.length > 0
      ? section.config.items
      : DEFAULT_TESTIMONIALS;

  return (
    <section
      style={{
        backgroundColor: "var(--surface-subtle)",
        borderColor: "var(--border-subtle)",
      }}
      className="w-full py-16 sm:py-24 border-y transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span
            style={{ color: "var(--brand-primary)" }}
            className="text-[11px] font-semibold uppercase tracking-[0.2em]"
          >
            SOCIAL PROOF
          </span>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--text-primary)",
            }}
            className="text-2xl sm:text-4xl font-semibold tracking-tight mt-2"
          >
            {title}
          </h2>
          {subtitle && (
            <p style={{ color: "var(--text-secondary)" }} className="text-sm mt-2">
              {subtitle}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {items.map((t, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: "var(--surface-base)",
                borderColor: "var(--border-subtle)",
                borderRadius: "var(--theme-radius)",
              }}
              className="p-6 sm:p-7 border flex flex-col justify-between gap-5 shadow-xs"
            >
              <div>
                <div className="flex items-center gap-1 mb-3" style={{ color: "var(--brand-accent)" }}>
                  {Array.from({ length: Math.min(5, Math.max(1, Number(t.rating || 5))) }).map(
                    (_, sIdx) => (
                      <svg key={sIdx} className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    )
                  )}
                </div>
                <p
                  style={{ color: "var(--text-primary)" }}
                  className="text-sm leading-relaxed font-normal"
                >
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>

              <div
                style={{ borderColor: "var(--border-subtle)" }}
                className="pt-4 border-t flex items-center justify-between text-xs"
              >
                <div>
                  <div style={{ color: "var(--text-primary)" }} className="font-semibold">
                    {t.name}
                  </div>
                  {t.location && (
                    <div style={{ color: "var(--text-muted)" }} className="text-[11px]">
                      {t.location}
                    </div>
                  )}
                </div>
                {t.product && (
                  <span
                    style={{
                      color: "var(--brand-primary)",
                      backgroundColor: "var(--surface-subtle)",
                    }}
                    className="px-2.5 py-1 rounded-full text-[10px] font-semibold"
                  >
                    {t.product}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
