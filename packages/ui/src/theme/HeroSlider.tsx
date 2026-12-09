"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import type { HeroLayoutStyle, HeroSlide, ThemePresetId } from "@the-ecom-buddy/types";

interface HeroSliderProps {
  slides: HeroSlide[];
  autoplay?: boolean;
  autoplaySpeed?: number;
  showArrows?: boolean;
  showDots?: boolean;
  presetId?: ThemePresetId;
  heroStyle?: HeroLayoutStyle;
}

const DEFAULT_STYLE_BY_PRESET: Record<string, HeroLayoutStyle> = {
  obsidian_bento: "bento_fanned",
  velora: "editorial_fullbleed",
  atelier_fashion: "editorial_fullbleed",
  luxe_jewel: "editorial_fullbleed",
  volt_tech: "split_showcase",
  crescendo: "split_showcase",
  harvest_market: "split_showcase",
  aero_step: "bold_drop",
  philox: "bold_drop",
  pure_botanica: "botanical_arch",
};

export const HeroSlider: React.FC<HeroSliderProps> = ({
  slides = [],
  autoplay = true,
  autoplaySpeed = 6000,
  showArrows = true,
  showDots = true,
  presetId = "velora",
  heroStyle,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const activeSlides = slides.filter((s) => s.isActive);
  const count = activeSlides.length;

  const layoutMode: HeroLayoutStyle =
    heroStyle || DEFAULT_STYLE_BY_PRESET[presetId] || "editorial_fullbleed";

  const goToNext = useCallback(() => {
    if (count <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goToPrev = useCallback(() => {
    if (count <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (!autoplay || count <= 1 || isPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = setInterval(() => {
      goToNext();
    }, autoplaySpeed || 6000);
    return () => clearInterval(timer);
  }, [autoplay, autoplaySpeed, count, isPaused, goToNext]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goToNext();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };
  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    if (distance > 50) goToNext();
    else if (distance < -50) goToPrev();
    touchStartX.current = null;
    touchEndX.current = null;
  };

  if (count === 0) return null;

  const currentSlide = activeSlides[currentIndex] || activeSlides[0];
  const imgUrl = currentSlide.desktopImageUrl || currentSlide.mobileImageUrl;

  const arrowControls =
    showArrows && count > 1 ? (
      <div className="absolute inset-y-0 left-0 right-0 z-30 pointer-events-none flex items-center justify-between px-3 sm:px-6">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goToPrev();
          }}
          className="pointer-events-auto cursor-pointer w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-stone-900 shadow-lg border border-black/10 flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
          aria-label="Previous slide"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goToNext();
          }}
          className="pointer-events-auto cursor-pointer w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-stone-900 shadow-lg border border-black/10 flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
          aria-label="Next slide"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    ) : null;

  const dotControls =
    showDots && count > 1 ? (
      <div className="flex items-center justify-center gap-2 z-30">
        {activeSlides.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setCurrentIndex(idx)}
            style={{
              backgroundColor:
                idx === currentIndex ? "var(--brand-primary)" : "rgba(160,160,160,0.45)",
            }}
            className={`cursor-pointer transition-all duration-300 rounded-full h-1.5 ${
              idx === currentIndex ? "w-7" : "w-2"
            }`}
            aria-label={`Jump to slide ${idx + 1}`}
          />
        ))}
      </div>
    ) : null;

  // =========================================================================
  // 1. EDITORIAL FULLBLEED (Zara / Cartier / Couture Luxury Lookbook)
  // =========================================================================
  if (layoutMode === "editorial_fullbleed") {
    const align = currentSlide.textAlignment || "left";
    const alignClass =
      align === "center"
        ? "items-center text-center mx-auto"
        : align === "right"
        ? "items-end text-right ml-auto"
        : "items-start text-left";

    return (
      <section
        className="relative w-full min-h-[540px] sm:min-h-[620px] lg:min-h-[680px] overflow-hidden select-none flex items-end sm:items-center"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="region"
        aria-label="Hero Campaign Banner"
      >
        <img
          key={currentSlide.id}
          src={imgUrl}
          alt={currentSlide.heading}
          className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-1000"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundColor: currentSlide.overlayColor || "#0A0A0A",
            opacity: Math.max(0.28, (currentSlide.overlayOpacity ?? 45) / 100),
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent pointer-events-none" />

        <div className="relative z-20 max-w-7xl mx-auto w-full px-6 sm:px-10 lg:px-14 py-14 sm:py-20">
          <div className={`max-w-2xl flex flex-col gap-4 sm:gap-5 ${alignClass}`}>
            {currentSlide.badge && (
              <span
                style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-on-primary)" }}
                className="inline-block px-3.5 py-1 rounded text-[10px] font-semibold uppercase tracking-[0.2em]"
              >
                {currentSlide.badge}
              </span>
            )}
            {currentSlide.subheading && (
              <span className="text-xs font-medium uppercase tracking-[0.26em] text-white/80">
                {currentSlide.subheading}
              </span>
            )}
            <h1
              style={{
                fontFamily: "var(--font-display)",
                color: currentSlide.textColor || "#FFFFFF",
              }}
              className="text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.08]"
            >
              {currentSlide.heading}
            </h1>
            {currentSlide.description && (
              <p className="text-sm sm:text-base text-white/85 max-w-xl leading-relaxed">
                {currentSlide.description}
              </p>
            )}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <a
                href={currentSlide.ctaDestination || "/products"}
                style={{
                  backgroundColor: currentSlide.buttonBgColor || "var(--brand-primary)",
                  color: currentSlide.buttonTextColor || "var(--brand-on-primary)",
                  borderRadius: "var(--button-radius)",
                }}
                className="px-7 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] shadow-lg hover:opacity-90 transition-all inline-flex items-center gap-2"
              >
                <span>{currentSlide.ctaLabel || "Shop Collection"}</span>
                <span>&rarr;</span>
              </a>
            </div>
          </div>
        </div>

        {arrowControls}
        {count > 1 && (
          <div className="absolute bottom-5 inset-x-0 z-30 flex justify-center">{dotControls}</div>
        )}
      </section>
    );
  }

  // =========================================================================
  // 2. SPLIT SHOWCASE (Apple / Pro Hardware / Artisanal Pantry 50-50 Split)
  // =========================================================================
  if (layoutMode === "split_showcase") {
    return (
      <section
        style={{
          backgroundColor: "var(--surface-subtle)",
          borderColor: "var(--border-subtle)",
        }}
        className="relative w-full border-b overflow-hidden select-none"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="region"
        aria-label="Split Storefront Showcase"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5 order-2 lg:order-1">
            {currentSlide.badge && (
              <span
                style={{
                  backgroundColor: "var(--surface-muted)",
                  color: "var(--brand-primary)",
                  borderColor: "var(--border-subtle)",
                }}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[11px] font-semibold uppercase tracking-[0.16em]"
              >
                <span
                  style={{ backgroundColor: "var(--brand-primary)" }}
                  className="w-1.5 h-1.5 rounded-full"
                />
                {currentSlide.badge}
              </span>
            )}
            {currentSlide.subheading && (
              <div
                style={{ color: "var(--text-muted)" }}
                className="text-xs font-mono uppercase tracking-[0.2em]"
              >
                {currentSlide.subheading}
              </div>
            )}
            <h1
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-primary)",
              }}
              className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1]"
            >
              {currentSlide.heading}
            </h1>
            {currentSlide.description && (
              <p
                style={{ color: "var(--text-secondary)" }}
                className="text-sm sm:text-base leading-relaxed max-w-lg"
              >
                {currentSlide.description}
              </p>
            )}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <a
                href={currentSlide.ctaDestination || "/products"}
                style={{
                  backgroundColor: "var(--brand-primary)",
                  color: "var(--brand-on-primary)",
                  borderRadius: "var(--button-radius)",
                }}
                className="px-7 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.12em] shadow-md hover:opacity-90 transition-all inline-flex items-center gap-2"
              >
                <span>{currentSlide.ctaLabel || "Shop Now"}</span>
                <span>&rarr;</span>
              </a>
              <a
                href="/collections"
                style={{
                  borderColor: "var(--border-strong)",
                  color: "var(--text-primary)",
                  borderRadius: "var(--button-radius)",
                }}
                className="px-6 py-3.5 text-xs sm:text-sm font-semibold border hover:opacity-80 transition-opacity"
              >
                View Collections
              </a>
            </div>
            {count > 1 && <div className="pt-3 flex items-center gap-3">{dotControls}</div>}
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2">
            <div
              style={{
                borderRadius: "var(--theme-radius)",
                borderColor: "var(--border-subtle)",
                backgroundColor: "var(--surface-base)",
              }}
              className="relative aspect-[4/3] sm:aspect-[16/12] overflow-hidden border shadow-xl"
            >
              <img
                key={currentSlide.id}
                src={imgUrl}
                alt={currentSlide.heading}
                className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
              />
            </div>
          </div>
        </div>
        {arrowControls}
      </section>
    );
  }

  // =========================================================================
  // 3. BOLD DROP (High-Energy Sneakers / Activewear / High-Conversion D2C)
  // =========================================================================
  if (layoutMode === "bold_drop") {
    return (
      <section
        style={{ backgroundColor: "var(--surface-inverted)" }}
        className="relative w-full py-10 sm:py-14 px-4 sm:px-6 lg:px-8 overflow-hidden select-none"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="region"
        aria-label="Featured Drop Banner"
      >
        <div
          style={{ borderRadius: "var(--theme-radius)" }}
          className="max-w-7xl mx-auto relative overflow-hidden min-h-[460px] sm:min-h-[540px] flex items-center shadow-2xl"
        >
          <img
            key={currentSlide.id}
            src={imgUrl}
            alt={currentSlide.heading}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/15" />

          <div className="relative z-20 p-8 sm:p-14 lg:p-16 max-w-2xl space-y-5">
            {currentSlide.badge && (
              <span
                style={{ backgroundColor: "var(--brand-primary)", color: "var(--brand-on-primary)" }}
                className="inline-block px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.18em] shadow-sm"
              >
                {currentSlide.badge}
              </span>
            )}
            <h1
              style={{ fontFamily: "var(--font-display)" }}
              className="text-4xl sm:text-6xl font-extrabold uppercase tracking-tight text-white leading-[1.02]"
            >
              {currentSlide.heading}
            </h1>
            {currentSlide.description && (
              <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-lg">
                {currentSlide.description}
              </p>
            )}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <a
                href={currentSlide.ctaDestination || "/products"}
                style={{
                  backgroundColor: currentSlide.buttonBgColor || "var(--brand-primary)",
                  color: currentSlide.buttonTextColor || "var(--brand-on-primary)",
                  borderRadius: "var(--button-radius)",
                }}
                className="px-8 py-4 text-xs sm:text-sm font-bold uppercase tracking-[0.14em] shadow-xl hover:scale-[1.02] transition-transform inline-flex items-center gap-2"
              >
                <span>{currentSlide.ctaLabel || "Shop Now"}</span>
                <span>&rarr;</span>
              </a>
            </div>
            {count > 1 && <div className="pt-3">{dotControls}</div>}
          </div>
          {arrowControls}
        </div>
      </section>
    );
  }

  // =========================================================================
  // 4. BENTO FANNED ARCHITECTURAL HERO (Surundul Kinetic Fanned Card Stack)
  // =========================================================================
  if (layoutMode === "bento_fanned") {
    const deckSlides = activeSlides.slice(0, 3);
    const activeDeckSlide = deckSlides[currentIndex % deckSlides.length] || currentSlide;

    return (
      <section
        data-hero-style="bento_fanned"
        style={{ backgroundColor: "var(--surface-base)", color: "var(--text-primary)" }}
        className="w-full relative overflow-hidden border-b select-none"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="region"
        aria-label="Architectural Product Showcase"
      >
        {/* Subtle vertical editorial watermark on desktop right margin */}
        <div
          aria-hidden="true"
          style={{ color: "var(--text-primary)" }}
          className="hidden xl:block pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 [writing-mode:vertical-rl] text-[72px] font-bold tracking-tight opacity-[0.035] select-none"
        >
          ESSENTIAL • EDITION
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 sm:pt-14 sm:pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center min-h-[500px]">
            {/* Left Architectural Typography Column */}
            <div className="lg:col-span-6 space-y-6 relative z-10">
              <div className="flex flex-col gap-3">
                <span
                  style={{ color: "var(--text-muted)" }}
                  className="text-sm font-mono inline-block w-5"
                >
                  &darr;
                </span>
                <span
                  style={{ color: "var(--text-secondary)" }}
                  className="text-[11px] font-semibold uppercase tracking-[0.22em]"
                >
                  {activeDeckSlide.subheading || "CURATED FLAGSHIP COLLECTION"}
                </span>
              </div>

              <h1
                style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}
                className="text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-[-0.03em] leading-[1.05]"
              >
                <span className="block">{activeDeckSlide.heading}</span>
                {activeDeckSlide.badge && (
                  <span
                    style={{ color: "var(--text-muted)" }}
                    className="block font-normal mt-1 text-3xl sm:text-4xl lg:text-[42px]"
                  >
                    {activeDeckSlide.badge}
                  </span>
                )}
              </h1>

              <p
                style={{ color: "var(--text-secondary)" }}
                className="text-sm sm:text-base leading-relaxed max-w-md font-normal"
              >
                {activeDeckSlide.description}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={activeDeckSlide.ctaDestination || "/products"}
                  style={{
                    backgroundColor: "var(--brand-primary)",
                    color: "var(--brand-on-primary)",
                    borderRadius: "var(--button-radius)",
                  }}
                  className="px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] shadow-md hover:opacity-90 transition-all inline-flex items-center gap-2"
                >
                  <span>{activeDeckSlide.ctaLabel || "Shop Collection"}</span>
                  <span>&rarr;</span>
                </a>
                <a
                  href="/collections"
                  style={{
                    backgroundColor: "var(--surface-subtle)",
                    color: "var(--text-primary)",
                    borderColor: "var(--border-subtle)",
                    borderRadius: "var(--button-radius)",
                  }}
                  className="px-6 py-3.5 border text-xs font-semibold uppercase tracking-[0.14em] hover:opacity-85 transition-all"
                >
                  Discover
                </a>
              </div>

              {count > 1 && (
                <div className="flex items-center gap-2 pt-2">
                  {deckSlides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === currentIndex % deckSlides.length ? "w-8" : "w-2 opacity-35"
                      }`}
                      style={{ backgroundColor: "var(--brand-primary)" }}
                      aria-label={`Select showcase card ${idx + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Right Interactive Fanned 3-Card Deck + Micro Highlights */}
            <div className="lg:col-span-6 flex flex-col items-center lg:items-end justify-center relative">
              <div className="relative w-full max-w-[460px] h-[340px] sm:h-[380px] group">
                {deckSlides.map((s, idx) => {
                  const deckImg = s.desktopImageUrl || s.mobileImageUrl;
                  const relativeIdx = (idx - (currentIndex % deckSlides.length) + deckSlides.length) % deckSlides.length;
                  const transformStyles = [
                    "z-30 translate-x-0 translate-y-0 rotate-[-2deg] scale-100 shadow-2xl",
                    "z-20 translate-x-6 sm:translate-x-10 translate-y-8 sm:translate-y-10 rotate-[2.5deg] scale-[0.95] shadow-xl opacity-95",
                    "z-10 translate-x-10 sm:translate-x-16 translate-y-16 sm:translate-y-20 rotate-[5deg] scale-[0.90] shadow-lg opacity-85",
                  ][relativeIdx] || "";

                  return (
                    <div
                      key={s.id}
                      onClick={() => setCurrentIndex(idx)}
                      className={`absolute top-0 left-0 sm:left-4 w-[84%] sm:w-[82%] h-[230px] sm:h-[265px] rounded-[22px] overflow-hidden border border-black/10 cursor-pointer transition-all duration-500 ease-out hover:-translate-y-1.5 ${transformStyles}`}
                      style={{ backgroundColor: "var(--surface-muted)" }}
                    >
                      <img
                        src={deckImg}
                        alt={s.heading}
                        className="w-full h-full object-cover object-center"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                      <div className="absolute top-3.5 right-3.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[10px] font-semibold uppercase tracking-wider text-zinc-900 shadow-xs">
                        {s.badge || `0${idx + 1}`}
                      </div>
                      <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white">
                        <div className="min-w-0 pr-3">
                          <div className="text-[10px] uppercase tracking-[0.18em] text-white/75 truncate">
                            {s.subheading || "Signature Object"}
                          </div>
                          <div
                            style={{ fontFamily: "var(--font-display)" }}
                            className="text-base sm:text-lg font-semibold leading-tight truncate mt-0.5"
                          >
                            {s.heading}
                          </div>
                        </div>
                        <span className="w-8 h-8 rounded-full bg-white text-zinc-950 flex items-center justify-center shrink-0 text-xs font-bold shadow">
                          &rarr;
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Subtle Floating Capsule Buyer Activity Row matching video frame 00:02 */}
              <div className="mt-6 w-full max-w-[460px] grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {deckSlides.slice(0, 2).map((s) => (
                  <a
                    key={`pill_${s.id}`}
                    href={s.ctaDestination || "/products"}
                    style={{
                      backgroundColor: "var(--surface-subtle)",
                      borderColor: "var(--border-subtle)",
                    }}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl border shadow-2xs hover:opacity-85 transition-opacity"
                  >
                    <img
                      src={s.desktopImageUrl || s.mobileImageUrl}
                      alt={s.heading}
                      className="w-9 h-9 rounded-full object-cover shrink-0 border border-black/10"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate" style={{ color: "var(--text-primary)" }}>
                        {s.heading}
                      </div>
                      <div className="text-[10px] font-medium truncate" style={{ color: "var(--text-muted)" }}>
                        {s.ctaLabel || "In Stock • Ready to Ship"}
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Clean Monochrome Category & Trust Partner Strip (00:03 bottom rail) */}
          <div
            style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
            className="mt-10 pt-6 border-t flex flex-wrap items-center justify-between gap-4 text-[11px] font-semibold uppercase tracking-[0.2em]"
          >
            <span>Botanical Care</span>
            <span>Studio Audio</span>
            <span>Artisan Copper</span>
            <span>Ceramic Craft</span>
            <span>Auto Geo-IP 5 Currencies</span>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // 5. BOTANICAL ARCH SHOWCASE (Organic Skincare / Wellness Apothecary)
  // =========================================================================
  return (
    <section
      style={{ backgroundColor: "var(--brand-primary)" }}
      className="w-full py-6 sm:py-10 px-3 sm:px-6 lg:px-8 relative overflow-hidden select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-label="Botanical Product Showcase"
    >
      <div
        style={{
          backgroundColor: "var(--surface-subtle)",
          borderColor: "var(--border-subtle)",
        }}
        className="max-w-7xl mx-auto rounded-[28px] sm:rounded-[40px] border shadow-2xl relative overflow-hidden"
      >
        <div className="relative z-10 px-6 sm:px-12 lg:px-16 py-10 sm:py-14 grid grid-cols-1 md:grid-cols-12 gap-8 items-center min-h-[480px]">
          <div className="md:col-span-4 space-y-5 order-2 md:order-1">
            {currentSlide.subheading && (
              <span
                style={{ color: "var(--brand-primary)" }}
                className="text-xs font-semibold tracking-wider uppercase block"
              >
                {currentSlide.subheading}
              </span>
            )}
            <h1
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-primary)",
              }}
              className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1]"
            >
              {currentSlide.heading}
            </h1>
            <a
              href={currentSlide.ctaDestination || "/products"}
              style={{
                backgroundColor: "var(--brand-primary)",
                color: "var(--brand-on-primary)",
                borderRadius: "var(--button-radius)",
              }}
              className="inline-flex items-center gap-3 px-7 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-wider shadow-lg hover:opacity-90 transition-all"
            >
              <span>{currentSlide.ctaLabel || "Shop Rituals"}</span>
              <span>&rarr;</span>
            </a>
            {count > 1 && <div className="pt-2 flex">{dotControls}</div>}
          </div>

          <div className="md:col-span-5 flex justify-center order-1 md:order-2">
            <div className="relative w-64 sm:w-76 md:w-80 aspect-[4/5] rounded-t-[180px] rounded-b-[28px] p-2.5 bg-white shadow-2xl">
              <div className="relative w-full h-full rounded-t-[170px] rounded-b-[20px] overflow-hidden">
                <img
                  key={currentSlide.id}
                  src={imgUrl}
                  alt={currentSlide.heading}
                  className="w-full h-full object-cover object-center"
                />
                {currentSlide.badge && (
                  <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-white/90 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-900 whitespace-nowrap shadow">
                    {currentSlide.badge}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="md:col-span-3 space-y-4 order-3">
            <span
              style={{ color: "var(--text-muted)" }}
              className="text-[11px] font-bold tracking-[0.2em] uppercase"
            >
              Craft Note
            </span>
            <p
              style={{ color: "var(--text-secondary)" }}
              className="text-xs sm:text-sm leading-relaxed"
            >
              {currentSlide.description}
            </p>
            <a
              href={currentSlide.ctaDestination || "/products"}
              style={{ color: "var(--brand-primary)" }}
              className="inline-flex items-center gap-1.5 text-xs font-bold underline underline-offset-4"
            >
              Explore Details &rarr;
            </a>
          </div>
        </div>
        {arrowControls}
      </div>
    </section>
  );
};
