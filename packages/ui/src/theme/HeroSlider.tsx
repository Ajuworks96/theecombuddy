"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import type { HeroSlide, ThemePresetId } from "@the-ecom-buddy/types";

interface HeroSliderProps {
  slides: HeroSlide[];
  autoplay?: boolean;
  autoplaySpeed?: number;
  showArrows?: boolean;
  showDots?: boolean;
  presetId?: ThemePresetId;
}

export const HeroSlider: React.FC<HeroSliderProps> = ({
  slides = [],
  autoplay = true,
  autoplaySpeed = 6000,
  showArrows = true,
  showDots = true,
  presetId = "velora",
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);

  const activeSlides = slides.filter((s) => s.isActive);
  const count = activeSlides.length;

  const goToNext = useCallback(() => {
    if (count <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goToPrev = useCallback(() => {
    if (count <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  // Autoplay timer with reduced motion support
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

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goToNext();
    }
  };

  // Touch swipe handling
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;

    if (distance > minSwipeDistance) {
      goToNext();
    } else if (distance < -minSwipeDistance) {
      goToPrev();
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  if (count === 0) return null;

  return (
    <>
      {/* Keyframe animation for slide progress bar */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes heroProgress {
            0% { width: 0%; }
            100% { width: 100%; }
          }
        `,
      }} />

      <div
        ref={sliderRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Flagship Hero Presentation"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="relative w-full overflow-hidden bg-stone-950 select-none focus:outline-none"
        style={{
          minHeight: "600px",
          height: "82vh",
          maxHeight: "860px",
        }}
      >
        {/* Slides Stage */}
        {activeSlides.map((slide, idx) => {
          const isCurrent = idx === currentIndex;
          return (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`Slide ${idx + 1} of ${count}: ${slide.heading}`}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isCurrent ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              {/* Background Media with Slow Atmospheric Ken Burns Zoom */}
              <div className="absolute inset-0 overflow-hidden">
                <picture className="w-full h-full">
                  {slide.mobileImageUrl && (
                    <source media="(max-width: 768px)" srcSet={slide.mobileImageUrl} />
                  )}
                  <img
                    src={slide.desktopImageUrl || slide.mobileImageUrl}
                    alt={slide.heading}
                    className={`w-full h-full object-cover object-center transition-transform ease-out duration-[7000ms] ${
                      isCurrent ? "scale-105" : "scale-100"
                    }`}
                  />
                </picture>

                {/* Layered Cinematic Vignette & Shadow Masks (Ensures 100% Text Legibility) */}
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/45 to-stone-950/25" />
                <div className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-stone-950/50 to-transparent" />
                <div className="absolute inset-0 bg-black/20" />
              </div>

              {/* Foreground Editorial Hero Content */}
              <div className="relative z-10 max-w-7xl h-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 flex flex-col justify-center pb-24 sm:pb-32">
                <div className="max-w-3xl flex flex-col items-start gap-4 sm:gap-6 text-left">
                  
                  {/* Category / Capsule Kicker Pill */}
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[#FAF9F5] text-[10px] sm:text-xs font-medium uppercase tracking-[0.24em] shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C28E5C] animate-pulse" />
                    <span>{slide.subheading || "STUDIO EDITIONS • AUTUMN / WINTER"}</span>
                    {slide.badge && (
                      <>
                        <span className="text-white/40">•</span>
                        <span className="text-[#E8C59A] font-semibold">{slide.badge}</span>
                      </>
                    )}
                  </div>

                  {/* Grand Serif Display Headline */}
                  <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl xl:text-7xl font-normal tracking-tight text-[#FAF9F5] leading-[1.08]">
                    {slide.heading}
                  </h1>

                  {/* Poetic Narrative Sub-copy */}
                  {slide.description && (
                    <p className="text-sm sm:text-base lg:text-lg text-stone-200 font-light leading-relaxed max-w-xl">
                      {slide.description}
                    </p>
                  )}

                  {/* Action Suite: Primary & Secondary Luxury CTAs */}
                  <div className="pt-2 sm:pt-4 flex flex-wrap items-center gap-3 sm:gap-4">
                    {slide.ctaLabel && (
                      <a
                        href={slide.ctaDestination || "/products"}
                        className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 sm:px-8 sm:py-4 text-xs font-semibold uppercase tracking-[0.2em] rounded-full bg-[#FAF9F5] text-stone-950 hover:bg-[#C28E5C] hover:text-white transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98]"
                      >
                        <span>{slide.ctaLabel}</span>
                        <span className="text-sm transition-transform duration-300 group-hover:translate-x-1">→</span>
                      </a>
                    )}

                    <a
                      href="/collections"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:px-7 sm:py-4 text-xs font-semibold uppercase tracking-[0.2em] rounded-full bg-white/10 backdrop-blur-md text-white border border-white/25 hover:bg-white/20 transition-all duration-300"
                    >
                      <span>View Collections</span>
                    </a>
                  </div>

                  {/* Subtle Craft Guarantees Ribbon */}
                  <div className="hidden sm:flex flex-wrap items-center gap-4 pt-3 text-[11px] text-stone-300/80 tracking-wider uppercase font-medium">
                    <span className="flex items-center gap-1.5">
                      <span className="text-[#C28E5C]">✓</span>
                      <span>Small-Batch Artisan Runs</span>
                    </span>
                    <span className="text-white/20">•</span>
                    <span className="flex items-center gap-1.5">
                      <span className="text-[#C28E5C]">✓</span>
                      <span>Complimentary White-Glove Transit</span>
                    </span>
                    <span className="text-white/20">•</span>
                    <span className="flex items-center gap-1.5">
                      <span className="text-[#C28E5C]">✓</span>
                      <span>7-Day Doorstep Returns</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Minimalist Precision Arrows (Left / Right) */}
        {showArrows && count > 1 && (
          <div className="absolute inset-y-0 left-0 right-0 z-20 hidden md:flex items-center justify-between px-6 lg:px-8 pointer-events-none">
            <button
              type="button"
              onClick={goToPrev}
              className="pointer-events-auto p-3 rounded-full bg-black/30 hover:bg-black/60 text-white backdrop-blur-md border border-white/20 hover:border-white/40 transition-all duration-300 hover:scale-105 active:scale-95 focus:outline-none"
              aria-label="Previous editorial slide"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={goToNext}
              className="pointer-events-auto p-3 rounded-full bg-black/30 hover:bg-black/60 text-white backdrop-blur-md border border-white/20 hover:border-white/40 transition-all duration-300 hover:scale-105 active:scale-95 focus:outline-none"
              aria-label="Next editorial slide"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}

        {/* Interactive Editorial Chapter Bar (Bottom) */}
        {count > 1 && (
          <div className="absolute bottom-4 sm:bottom-6 inset-x-0 z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
            <div className="flex items-center gap-2 sm:gap-3 p-1.5 sm:p-2 rounded-2xl bg-black/55 backdrop-blur-xl border border-white/15 shadow-2xl overflow-x-auto no-scrollbar">
              {activeSlides.map((s, idx) => {
                const isCurrent = idx === currentIndex;
                const chapterTitle =
                  s.badge ||
                  (s.heading.length > 25 ? s.heading.slice(0, 22) + "…" : s.heading);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`relative text-left p-2 sm:p-2.5 rounded-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group flex-1 min-w-[130px] sm:min-w-0 ${
                      isCurrent
                        ? "bg-white/15 text-white shadow-inner"
                        : "text-stone-400 hover:text-stone-200 hover:bg-white/5"
                    }`}
                  >
                    {/* Active Animated Progress Bar */}
                    {isCurrent && (
                      <div
                        key={`progress-${idx}-${isPaused}`}
                        className="absolute top-0 left-0 right-0 h-0.5 bg-[#C28E5C]"
                        style={{
                          animation:
                            !isPaused && autoplay
                              ? `heroProgress ${autoplaySpeed}ms linear forwards`
                              : "none",
                          width: isPaused ? "100%" : undefined,
                        }}
                      />
                    )}
                    <span className="text-[9px] uppercase tracking-[0.2em] font-mono text-[#E8C59A] block mb-0.5">
                      0{idx + 1}
                    </span>
                    <span className="text-[11px] sm:text-xs font-medium tracking-wider line-clamp-1 text-white">
                      {chapterTitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Quick Access Editorial Category Rail Directly Beneath Hero */}
      <div className="w-full bg-[#FAF9F5] border-b border-stone-200/80 py-3.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 shrink-0 text-stone-400 text-xs uppercase tracking-[0.18em] font-semibold pr-2 border-r border-stone-200">
            <span className="w-2 h-2 rounded-full bg-[#C28E5C]" />
            <span>Curations</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0 overflow-x-auto py-1">
            <a
              href="/products"
              className="px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wider uppercase text-stone-800 bg-white border border-stone-200/90 hover:border-stone-900 hover:text-stone-950 transition-all shadow-2xs whitespace-nowrap"
            >
              All Products
            </a>
            <a
              href="/categories/home-kitchen-living"
              className="px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wider uppercase text-stone-700 hover:text-stone-950 hover:bg-white transition-all whitespace-nowrap"
            >
              Living & Decor
            </a>
            <a
              href="/categories/apparel-ethnic-wear"
              className="px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wider uppercase text-stone-700 hover:text-stone-950 hover:bg-white transition-all whitespace-nowrap"
            >
              Heritage Apparel
            </a>
            <a
              href="/categories/electronics-audio"
              className="px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wider uppercase text-stone-700 hover:text-stone-950 hover:bg-white transition-all whitespace-nowrap"
            >
              Studio Acoustics
            </a>
            <a
              href="/categories/health-ayurvedic-wellness"
              className="px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wider uppercase text-stone-700 hover:text-stone-950 hover:bg-white transition-all whitespace-nowrap"
            >
              Ayurvedic Wellness
            </a>
            <a
              href="/collections"
              className="px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wider uppercase text-stone-700 hover:text-stone-950 hover:bg-white transition-all whitespace-nowrap"
            >
              Collections
            </a>
            <a
              href="/offers"
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase text-[#9E6E3E] bg-[#C28E5C]/15 border border-[#C28E5C]/30 hover:bg-[#C28E5C]/25 transition-all whitespace-nowrap flex items-center gap-1.5"
            >
              <span>Offers</span>
              <span className="px-1.5 py-0.2 rounded text-[8px] font-bold bg-[#C28E5C] text-white">SALE</span>
            </a>
          </div>

          <a
            href="/products"
            className="hidden lg:flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] font-medium text-stone-500 hover:text-stone-900 transition-colors shrink-0 pl-3 border-l border-stone-200"
          >
            <span>Complete Directory</span>
            <span>→</span>
          </a>
        </div>
      </div>
    </>
  );
};
