"use client";

import React, { useState } from "react";
import type { HomepageSection } from "@the-ecom-buddy/types";

interface NewsletterSectionProps {
  section?: HomepageSection;
}

export const NewsletterSection: React.FC<NewsletterSectionProps> = ({ section }) => {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const title = section?.title || "The Private Journal";
  const subtitle =
    section?.subtitle ||
    "Receive quiet dispatches on limited seasonal releases, rare textile sourcing, and private client privileges.";
  const cfg = (section?.config || {}) as Record<string, any>;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setIsError(false);

    if (!email || !email.includes("@")) {
      setIsError(true);
      setStatusMessage("Please enter a valid email address.");
      return;
    }

    if (!consent) {
      setIsError(true);
      setStatusMessage("Please check the box to receive dispatches.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), consent: true, source: "homepage_section" }),
      });

      const data = await res.json();
      if (!res.ok) {
        setIsError(true);
        setStatusMessage(data.error || "Failed to process subscription.");
      } else {
        setIsError(false);
        setStatusMessage(data.message || "Welcome to the Journal. Your inaugural dispatch will arrive shortly.");
        setEmail("");
        setConsent(false);
      }
    } catch {
      setIsError(true);
      setStatusMessage("Unable to connect to service. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      className="w-full py-20 sm:py-28 border-t"
      style={{ backgroundColor: "var(--surface-subtle)", borderColor: "var(--border-subtle)" }}
    >
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

        <div className="flex items-center justify-center gap-2 mb-3">
          <span className="w-4 h-px" style={{ backgroundColor: "var(--brand-primary)" }} />
          <span
            className="text-[11px] font-semibold uppercase tracking-[0.2em]"
            style={{ color: "var(--brand-primary)" }}
          >
            {cfg.eyebrow || "COMMUNITY & DISPATCHES"}
          </span>
          <span className="w-4 h-px" style={{ backgroundColor: "var(--brand-primary)" }} />
        </div>

        <h2
          className="text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight"
          style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}
        >
          {title}
        </h2>

        <p
          className="mt-3 text-sm sm:text-base font-normal leading-relaxed"
          style={{ color: "var(--text-secondary)" }}
        >
          {subtitle}
        </p>

        {statusMessage && (
          <div
            role="status"
            className={`mt-6 text-xs p-3 rounded-xl border ${isError
              ? "text-red-700 bg-red-50 border-red-200"
              : "text-[var(--text-primary)] bg-[var(--surface-base)] border-[var(--border-strong)]"
              }`}
          >
            {statusMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3 max-w-md mx-auto">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="px-5 py-3.5 rounded-[var(--button-radius)] border text-sm focus:outline-none flex-1 shadow-xs transition-colors"
              style={{
                backgroundColor: "var(--surface-base)",
                borderColor: "var(--border-strong)",
                color: "var(--text-primary)",
              }}
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-3.5 transition-all text-xs font-semibold uppercase tracking-[0.14em] shadow-sm disabled:opacity-60 shrink-0 hover:opacity-90"
              style={{
                backgroundColor: "var(--brand-primary)",
                color: "var(--brand-on-primary)",
                borderRadius: "var(--button-radius)",
              }}
            >
              {isSubmitting ? "Subscribing..." : "Subscribe"}
            </button>
          </div>

          <label className="flex items-start gap-2.5 text-left text-xs cursor-pointer pt-1 px-1" style={{ color: "var(--text-secondary)" }}>
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 rounded cursor-pointer focus:ring-0"
              style={{ borderColor: "var(--border-strong)", color: "var(--brand-primary)" }}
            />
            <span>
              I agree to receive private client dispatches. You may withdraw consent at any time.
            </span>
          </label>
        </form>

      </div>
    </section>
  );
};
