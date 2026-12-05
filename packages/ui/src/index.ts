import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility to merge Tailwind CSS classes safely
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Canonical Design System Tokens
 * Strictly adhering to docs/DESIGN_SYSTEM_PLAN.md
 */
export const DESIGN_TOKENS = {
  colors: {
    brandPrimary: "var(--brand-primary, #18181B)",
    brandPrimaryHover: "var(--brand-primary-hover, #27272A)",
    brandAccent: "var(--brand-accent, #C28E5C)",
    brandAccentHover: "var(--brand-accent-hover, #A67545)",
    surfaceBase: "var(--surface-base, #FFFFFF)",
    surfaceSubtle: "var(--surface-subtle, #F9FAFB)",
    surfaceMuted: "var(--surface-muted, #F3F4F6)",
    surfaceInverted: "var(--surface-inverted, #111827)",
    textPrimary: "var(--text-primary, #111827)",
    textSecondary: "var(--text-secondary, #4B5563)",
    textMuted: "var(--text-muted, #9CA3AF)",
    textInverted: "var(--text-inverted, #FFFFFF)",
    borderSubtle: "var(--border-subtle, #E5E7EB)",
    borderStrong: "var(--border-strong, #D1D5DB)",
  },
  typography: {
    display: "var(--font-display, 'Playfair Display', serif)",
    body: "var(--font-body, 'Plus Jakarta Sans', sans-serif)",
    mono: "var(--font-mono, 'JetBrains Mono', monospace)",
  },
  currency: {
    defaultSymbol: "₹",
    defaultCode: "INR",
  },
} as const;

export * from "./theme/presets";
export type * from "./theme/types";
export * from "./theme/ThemeRoot";
export * from "./theme/Header";
export * from "./theme/MobileNavDrawer";
export * from "./theme/HeroSlider";
export * from "./theme/TrustBar";
export * from "./theme/FeaturedCategories";
export * from "./theme/ProductGrid";
export * from "./theme/PromotionalBanner";
export * from "./theme/SplitPromoGrid";
export * from "./theme/BentoShowcaseGrid";
export * from "./theme/EditorialStory";
export * from "./theme/TestimonialsRow";
export * from "./theme/FaqAccordion";
export * from "./theme/NewsletterSection";
export * from "./theme/Footer";
export * from "./theme/StorefrontThemeRenderer";
export * from "./theme/ProductGallery";
export * from "./theme/ProductInfo";
export * from "./theme/ListingPageLayout";
export * from "./theme/CartDrawer";
export * from "./theme/CartPageLayout";
export * from "./theme/CheckoutLayout";
export * from "./theme/OrderConfirmationLayout";
