"use client";

import React, { useState } from "react";
import type { HomepageSection } from "@the-ecom-buddy/types";

interface FaqItem {
  question: string;
  answer: string;
}

const DEFAULT_FAQS: FaqItem[] = [
  {
    question: "How long does shipping take across India & internationally?",
    answer:
      "Orders are dispatched within 24 hours. Domestic deliveries typically arrive in 2–4 business days via Shiprocket/Delhivery express air, and international shipments arrive within 5–7 business days.",
  },
  {
    question: "Do you offer Cash on Delivery (COD) and UPI payments?",
    answer:
      "Yes! Cash on Delivery (COD) is available across 28,000+ Indian pin codes, alongside instant UPI, Credit/Debit Cards, NetBanking & International Multi-Currency checkout via Razorpay.",
  },
  {
    question: "What is your return & exchange policy?",
    answer:
      "We offer a hassle-free 7-day return & doorstep exchange on eligible unused products in their original packaging.",
  },
];

export const FaqAccordion: React.FC<{ section?: HomepageSection }> = ({ section }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const title = section?.title || "Frequently Asked Questions";
  const subtitle =
    section?.subtitle || "Answers about delivery timelines, COD & returns.";
  const items: FaqItem[] =
    Array.isArray(section?.config?.faqs) && section.config.faqs.length > 0
      ? section.config.faqs
      : DEFAULT_FAQS;

  return (
    <section
      style={{ backgroundColor: "var(--surface-base)" }}
      className="w-full py-16 sm:py-24 transition-colors"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span
            style={{ color: "var(--brand-primary)" }}
            className="text-[11px] font-semibold uppercase tracking-[0.2em]"
          >
            SUPPORT & GUIDANCE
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

        <div className="space-y-3">
          {items.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                style={{
                  backgroundColor: "var(--surface-subtle)",
                  borderColor: "var(--border-subtle)",
                  borderRadius: "var(--theme-radius)",
                }}
                className="border overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  style={{ color: "var(--text-primary)" }}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base focus:outline-none"
                >
                  <span>{item.question}</span>
                  <span
                    style={{ color: "var(--brand-primary)" }}
                    className={`text-lg font-mono transition-transform duration-200 ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  >
                    +
                  </span>
                </button>
                {isOpen && (
                  <div
                    style={{
                      color: "var(--text-secondary)",
                      borderColor: "var(--border-subtle)",
                    }}
                    className="px-5 pb-4 pt-1 text-xs sm:text-sm leading-relaxed border-t"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
