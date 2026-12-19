"use client";

import React, { useMemo } from "react";
import type { PublicPublishedTheme } from "@the-ecom-buddy/types";

interface ThemeRootProps {
  theme: PublicPublishedTheme;
  children: React.ReactNode;
  className?: string;
  asChild?: boolean;
}

const RADIUS_MAP: Record<string, string> = {
  none: "0px",
  sm: "4px",
  md: "8px",
  lg: "12px",
  xl: "16px",
  full: "24px",
};

const DISPLAY_FONTS: Record<string, string> = {
  "Playfair Display": "'Playfair Display', Georgia, serif",
  "Instrument Serif": "'Instrument Serif', Georgia, serif",
  "Cormorant Garamond": "'Cormorant Garamond', Georgia, serif",
  Lora: "'Lora', Georgia, serif",
  Merriweather: "'Merriweather', Georgia, serif",
  Fraunces: "'Fraunces', Georgia, serif",
  "DM Serif Display": "'DM Serif Display', Georgia, serif",
  "Bodoni Moda": "'Bodoni Moda', Georgia, serif",
  Cinzel: "'Cinzel', Georgia, serif",
  "Space Grotesk": "'Space Grotesk', sans-serif",
  Outfit: "'Outfit', sans-serif",
  Syne: "'Syne', sans-serif",
  "Plus Jakarta Sans": "'Plus Jakarta Sans', sans-serif",
  Inter: "'Inter', sans-serif",
  "DM Sans": "'DM Sans', sans-serif",
  Poppins: "'Poppins', sans-serif",
  Montserrat: "'Montserrat', sans-serif",
  Manrope: "'Manrope', sans-serif",
  Sora: "'Sora', sans-serif",
  Oswald: "'Oswald', sans-serif",
  "Bebas Neue": "'Bebas Neue', sans-serif",
};

const BODY_FONTS: Record<string, string> = {
  "Plus Jakarta Sans": "'Plus Jakarta Sans', sans-serif",
  Inter: "'Inter', sans-serif",
  "DM Sans": "'DM Sans', sans-serif",
  Poppins: "'Poppins', sans-serif",
  Manrope: "'Manrope', sans-serif",
  "Nunito Sans": "'Nunito Sans', sans-serif",
  "Work Sans": "'Work Sans', sans-serif",
  Lato: "'Lato', sans-serif",
  "Open Sans": "'Open Sans', sans-serif",
  "Source Sans 3": "'Source Sans 3', sans-serif",
  "Space Grotesk": "'Space Grotesk', sans-serif",
  Geist: "'Inter', sans-serif",
  Roboto: "'Roboto', sans-serif",
};

function parseHexRgb(hex?: string): [number, number, number] | null {
  const m = String(hex || "").trim().match(/^#([0-9a-f]{6}|[0-9a-f]{3})$/i);
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function relLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function getContrastInk(bgHex?: string, darkInk = "#09090B", lightInk = "#FFFFFF"): string {
  const rgb = parseHexRgb(bgHex);
  if (!rgb) return lightInk;
  return relLuminance(rgb) > 0.24 ? darkInk : lightInk;
}

function contrastRatio(hexA?: string, hexB?: string): number {
  const a = parseHexRgb(hexA);
  const b = parseHexRgb(hexB);
  if (!a || !b) return 10;
  const la = relLuminance(a);
  const lb = relLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export const ThemeRoot: React.FC<ThemeRootProps> = ({
  theme,
  children,
  className = "",
}) => {
  const cssVariables = useMemo(() => {
    const { colors, typography, styling } = theme;
    const radius = RADIUS_MAP[styling?.borderRadius || "md"] || "8px";
    const btnRadius =
      styling?.buttonStyle === "pill"
        ? "9999px"
        : styling?.buttonStyle === "sharp"
        ? "0px"
        : radius;
    const displayFont = DISPLAY_FONTS[typography?.displayFont || "Playfair Display"] || "'Playfair Display', Georgia, serif";
    const bodyFont = BODY_FONTS[typography?.bodyFont || "Plus Jakarta Sans"] || "'Plus Jakarta Sans', sans-serif";
    const monoFont = typography?.monoFont === "Geist Mono" ? "'Geist Mono', monospace" : "'JetBrains Mono', monospace";

    const brandPrimary = colors?.brandPrimary || "#C28E5C";
    const brandAccent = colors?.brandAccent || "#1C1917";
    const surfaceBase = colors?.surfaceBase || "#FAFAF9";
    const footerBg = colors?.footerBg || "#141312";
    const rawMuted = colors?.textMuted || "#6B7280";

    const isBaseDark = (parseHexRgb(surfaceBase) ? relLuminance(parseHexRgb(surfaceBase)!) < 0.26 : false);
    const safeMuted = contrastRatio(surfaceBase, rawMuted) >= 4.4 ? rawMuted : isBaseDark ? "#A1A1AA" : "#5F5F68";
    const isFooterDark = (parseHexRgb(footerBg) ? relLuminance(parseHexRgb(footerBg)!) < 0.26 : true);

    return {
      "--brand-primary": brandPrimary,
      "--brand-primary-hover": colors?.brandPrimaryHover || "#A67545",
      "--brand-on-primary": getContrastInk(brandPrimary),
      "--brand-accent": brandAccent,
      "--brand-accent-hover": colors?.brandAccentHover || "#292524",
      "--accent-on-brand": getContrastInk(brandAccent),
      "--surface-base": surfaceBase,
      "--surface-subtle": colors?.surfaceSubtle || "#F5F3ED",
      "--surface-raised": colors?.surfaceSubtle || "#F5F3ED",
      "--surface-muted": colors?.surfaceMuted || "#EAE6DC",
      "--surface-inverted": colors?.surfaceInverted || "#1C1917",
      "--text-primary": colors?.textPrimary || "#1C1917",
      "--text-secondary": colors?.textSecondary || "#57534E",
      "--text-muted": safeMuted,
      "--text-inverted": colors?.textInverted || "#FAF9F5",
      "--border-subtle": colors?.borderSubtle || "#E7E3D8",
      "--border-strong": colors?.borderStrong || "#D1CBC0",
      "--header-bg": colors?.headerBg || surfaceBase || "#FFFFFF",
      "--header-text": colors?.headerText || colors?.textPrimary || "#1C1917",
      "--footer-bg": footerBg,
      "--footer-text": colors?.footerText || (isFooterDark ? "#D1D5DB" : "#374151"),
      "--footer-heading": isFooterDark ? "#FFFFFF" : "#111112",
      "--footer-input-bg": isFooterDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)",
      "--font-display": displayFont,
      "--font-body": bodyFont,
      "--font-mono": monoFont,
      "--font-price": "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      "--theme-radius": radius,
      "--button-radius": btnRadius,
    } as React.CSSProperties;
  }, [theme]);

  return (
    <div
      style={{
        ...cssVariables,
        backgroundColor: "var(--surface-base)",
        color: "var(--text-primary)",
        fontFamily: "var(--font-body)",
      }}
      data-theme-preset={theme.presetId}
      data-hero-style={(theme.styling as any)?.heroStyle || "editorial_fullbleed"}
      data-card-style={theme.styling?.cardStyle || "bordered"}
      data-button-style={theme.styling?.buttonStyle || "rounded"}
      data-border-radius={theme.styling?.borderRadius || "md"}
      className={`min-h-screen transition-colors duration-300 ${className}`}
    >
      {children}
    </div>
  );
};
