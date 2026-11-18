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

// Curated watermark titles per slide theme
const WATERMARKS: Record<string, string> = {
  slide_01_living: "ARTISAN LIVING",
  slide_02_apparel: "HERITAGE WEAVE",
  slide_03_audio: "STUDIO SOUND",
  slide_04_wellness: "NATURE CARE",
  slide_05_festive: "FESTIVE CRAFT",
  slide_06_beauty: "PURE BOTANIC",
};

export const HeroSlider: React.FC<HeroSliderProps> = ({
  slides = [],
  autoplay = true,
  autoplaySpeed = 6000,
  showArrows = true,
  presetId = "velora",
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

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
    if (distance > 50) {
      goToNext();
    } else if (distance < -50) {
      goToPrev();
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  if (count === 0) return null;

  const currentSlide = activeSlides[currentIndex] || activeSlides[0];
  const watermarkText =
    WATERMARKS[currentSlide.id] ||
    currentSlide.subheading?.toUpperCase() ||
    "NATURE CARE";

  return (
    <>
      {/* Keyframe animation for smooth floating product and progress bar */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes heroFloat {
              0%, 100% { transform: translateY(0px) rotate(0deg); }
              50% { transform: translateY(-10px) rotate(0.5deg); }
            }
            @keyframes heroLineProgress {
              0% { width: 0%; }
              100% { width: 100%; }
            }
            .no-scrollbar::-webkit-scrollbar {
              display: none !important;
              width: 0 !important;
              height: 0 !important;
            }
            .no-scrollbar {
              -ms-overflow-style: none !important;
              scrollbar-width: none !important;
            }
          `,
        }}
      />

      {/* Ambient Botanical Backdrop Canvas */}
      <section
        className="w-full bg-[#415546] py-3 sm:py-6 px-3 sm:px-6 lg:px-8 relative overflow-hidden select-none"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="region"
        aria-label="Flagship Product Showcase"
      >
        {/* Subtle Ambient Leaf Silhouettes in background */}
        <div className="absolute -top-16 -left-16 w-80 h-80 rounded-full bg-white/[0.04] blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-96 h-96 rounded-full bg-black/20 blur-3xl pointer-events-none" />

        {/* Floating Flagship Showcase Card (Directly inspired by Image 3) */}
        <div className="max-w-7xl mx-auto rounded-[28px] sm:rounded-[36px] lg:rounded-[44px] bg-[#EEF4EF] border border-white/60 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] relative overflow-hidden transition-all duration-700">
          
          {/* Giant Decorative Typographic Watermark (e.g. NATURE CARE) */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden z-0">
            <span className="font-extrabold text-[13vw] lg:text-[145px] text-[#22392A]/[0.055] tracking-widest whitespace-nowrap uppercase leading-none transform -translate-y-2">
              {watermarkText}
            </span>
          </div>

          {/* Minimalist Top Breadcrumb / Category Row */}
          <div className="relative z-10 px-6 sm:px-12 pt-6 sm:pt-8 flex items-center justify-between text-xs text-stone-500 font-medium">
            <div className="flex items-center gap-2 tracking-wider uppercase text-[11px] text-stone-600 font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#2B6140]" />
              <span>{currentSlide.badge || "Featured Capsule"}</span>
            </div>
            <div className="hidden sm:flex items-center gap-6 text-stone-600 font-medium tracking-wide">
              <span>Handcrafted</span>
              <span>•</span>
              <span>Artisanal Batch</span>
              <span>•</span>
              <span>Certified Sustainable</span>
            </div>
          </div>

          {/* Main 3-Column / Showcase Presentation Stage */}
          <div className="relative z-10 px-12 sm:px-16 lg:px-20 py-8 sm:py-14 grid grid-cols-1 md:grid-cols-12 gap-8 items-center min-h-[480px] lg:min-h-[520px]">
            
            {/* Left Column: Product Lead, Headline & Action */}
            <div className="md:col-span-4 flex flex-col justify-center items-start space-y-4 sm:space-y-6 text-left order-2 md:order-1">
              
              {/* Category Kicker */}
              <span className="text-xs sm:text-sm font-semibold tracking-wider text-stone-500 uppercase">
                {currentSlide.subheading || "skincare"}
              </span>

              {/* Grand Modern Sans Headline */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#15251B] tracking-tight leading-[1.08]">
                {currentSlide.heading}
              </h1>

              {/* Lush Botanical Pill CTA Button */}
              <div className="pt-2">
                <a
                  href={currentSlide.ctaDestination || "/products"}
                  className="group inline-flex items-center gap-3 px-8 py-3.5 sm:py-4 rounded-full bg-[#27593B] hover:bg-[#1D452C] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
                >
                  <span>{currentSlide.ctaLabel || "Add to Cart"}</span>
                  <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                </a>
              </div>

              {/* Minimalist Modern Slide Pagination (01/03 ──────) */}
              <div className="pt-6 sm:pt-8 flex items-center gap-3 text-xs font-mono text-stone-600">
                <span className="font-bold text-stone-900 text-sm">
                  0{currentIndex + 1}
                </span>
                <span className="text-stone-400">/</span>
                <span className="text-stone-500">0{count}</span>
                
                {/* Visual Progress Bar */}
                <div className="w-20 sm:w-28 h-1 rounded-full bg-stone-300/80 overflow-hidden relative ml-1">
                  <div
                    key={`bar-${currentIndex}-${isPaused}`}
                    className="h-full bg-[#27593B] rounded-full"
                    style={{
                      animation:
                        !isPaused && autoplay
                          ? `heroLineProgress ${autoplaySpeed}ms linear forwards`
                          : "none",
                      width: isPaused ? "100%" : undefined,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Center Column: Floating 3D Product Centerpiece */}
            <div className="md:col-span-5 flex flex-col items-center justify-center relative order-1 md:order-2 py-4">
              
              {/* Product Visual Container with Ambient Floating Animation */}
              <div
                className="relative w-64 sm:w-80 md:w-88 lg:w-96 aspect-square flex items-center justify-center transition-all duration-700"
                style={{
                  animation: "heroFloat 6s ease-in-out infinite",
                }}
              >
                {/* Soft Radial Ambient Glow */}
                <div className="absolute inset-0 bg-emerald-700/10 rounded-full blur-2xl transform scale-90 pointer-events-none" />

                {/* Floating Realistic Product Hero Image */}
                <img
                  key={currentSlide.id}
                  src={currentSlide.desktopImageUrl || currentSlide.mobileImageUrl}
                  alt={currentSlide.heading}
                  className="max-h-full max-w-full object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.22)] transition-opacity duration-700 ease-in-out"
                />

                {/* Botanical Accent Element: Tropical fronds & white flower nestled at base */}
                <div className="absolute -bottom-2 -left-4 sm:-bottom-4 sm:-left-6 w-20 sm:w-24 h-20 sm:h-24 pointer-events-none">
                  {/* Subtle decorative botanical SVG motif echoing Image 3 */}
                  <svg viewBox="0 0 100 100" fill="none" className="w-full h-full drop-shadow-md">
                    {/* Palm frond leaves */}
                    <path
                      d="M10 80 C 25 65, 45 60, 70 75 C 50 65, 30 65, 10 80 Z"
                      fill="#2C5B3E"
                      opacity="0.85"
                    />
                    <path
                      d="M15 85 C 35 60, 60 55, 85 65 C 60 60, 35 70, 15 85 Z"
                      fill="#3D7552"
                      opacity="0.9"
                    />
                    {/* Pristine white flower petal blossom */}
                    <circle cx="45" cy="70" r="8" fill="#FDFEFA" />
                    <circle cx="53" cy="65" r="7" fill="#FBFDF9" />
                    <circle cx="40" cy="63" r="6.5" fill="#FFFFFF" />
                    <circle cx="48" cy="76" r="6" fill="#F6FAF5" />
                    <circle cx="46" cy="68" r="3" fill="#D3A056" />
                  </svg>
                </div>
              </div>

              {/* Realistic Ground Soft Radial Shadow */}
              <div className="w-48 sm:w-60 h-4 bg-stone-900/15 rounded-full blur-md -mt-3 pointer-events-none" />
            </div>

            {/* Right Column: Product Description & Craft Notes */}
            <div className="md:col-span-3 flex flex-col justify-center items-start space-y-3 sm:space-y-4 text-left order-3 pl-0 md:pl-4">
              
              <span className="text-[11px] font-bold tracking-[0.2em] text-stone-500 uppercase">
                Description
              </span>

              <p className="text-xs sm:text-sm text-stone-600 font-normal leading-relaxed">
                {currentSlide.description ||
                  "Using the power of nature to produce the most beautiful glow to your skin."}
              </p>

              <div className="pt-2">
                <a
                  href={currentSlide.ctaDestination || "/products"}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15251B] hover:text-[#27593B] underline underline-offset-4 tracking-wider transition-colors"
                >
                  <span>Read More</span>
                  <span>→</span>
                </a>
              </div>

              {/* Micro-guarantee capsule */}
              <div className="pt-3 border-t border-stone-200/90 w-full mt-2">
                <div className="text-[10px] font-mono uppercase tracking-wider text-stone-500 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#27593B]">✓</span>
                    <span>100% Clean Formulation</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#27593B]">✓</span>
                    <span>Complimentary Express Shipping</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Minimalist Prev / Next Navigation Arrows */}
          {showArrows && count > 1 && (
            <div className="absolute inset-y-0 left-0 right-0 z-30 pointer-events-none flex items-center justify-between px-2.5 sm:px-5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goToPrev();
                }}
                className="pointer-events-auto cursor-pointer w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-stone-800 shadow-md backdrop-blur-sm border border-stone-200/70 flex items-center justify-center transition-all hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#27593B]/40"
                aria-label="Previous slide"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goToNext();
                }}
                className="pointer-events-auto cursor-pointer w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-stone-800 shadow-md backdrop-blur-sm border border-stone-200/70 flex items-center justify-center transition-all hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#27593B]/40"
                aria-label="Next slide"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}

          {/* Minimalist Slide Selector Dots at bottom */}
          {count > 1 && (
            <div className="relative z-30 pb-6 flex items-center justify-center gap-2">
              {activeSlides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`cursor-pointer transition-all duration-300 rounded-full ${
                    idx === currentIndex
                      ? "w-7 h-1.5 bg-[#27593B]"
                      : "w-2 h-1.5 bg-stone-300 hover:bg-stone-400"
                  }`}
                  aria-label={`Jump to slide ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Quick Access Editorial Category Rail (Zero Scrollbar - 100% Clean) */}
        <div className="max-w-7xl mx-auto mt-4 sm:mt-6 bg-white/95 backdrop-blur-md rounded-2xl sm:rounded-full border border-stone-200/70 py-2.5 px-4 sm:px-6 shadow-sm">
          <div className="flex items-center justify-between gap-3 overflow-x-auto no-scrollbar scrollbar-none">
            <div className="flex items-center gap-2 shrink-0 text-stone-500 text-xs uppercase tracking-[0.2em] font-bold pr-3 border-r border-stone-200">
              <span className="w-2 h-2 rounded-full bg-[#27593B]" />
              <span>Curations</span>
            </div>

            <div className="flex items-center gap-2 shrink-0 overflow-x-auto no-scrollbar scrollbar-none py-0.5">
              <a
                href="/products"
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase text-stone-800 bg-stone-100/90 hover:bg-[#27593B] hover:text-white transition-all whitespace-nowrap shadow-2xs"
              >
                All Products
              </a>
              <a
                href="/categories/home-kitchen-living"
                className="px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wider uppercase text-stone-700 hover:text-stone-950 hover:bg-stone-100 transition-all whitespace-nowrap"
              >
                Living & Decor
              </a>
              <a
                href="/categories/apparel-ethnic-wear"
                className="px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wider uppercase text-stone-700 hover:text-stone-950 hover:bg-stone-100 transition-all whitespace-nowrap"
              >
                Heritage Apparel
              </a>
              <a
                href="/categories/electronics-audio"
                className="px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wider uppercase text-stone-700 hover:text-stone-950 hover:bg-stone-100 transition-all whitespace-nowrap"
              >
                Studio Acoustics
              </a>
              <a
                href="/categories/health-ayurvedic-wellness"
                className="px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wider uppercase text-stone-700 hover:text-stone-950 hover:bg-stone-100 transition-all whitespace-nowrap"
              >
                Ayurvedic Wellness
              </a>
              <a
                href="/collections"
                className="px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wider uppercase text-stone-700 hover:text-stone-950 hover:bg-stone-100 transition-all whitespace-nowrap"
              >
                Collections
              </a>
              <a
                href="/offers"
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase text-[#9E6E3E] bg-[#C28E5C]/15 border border-[#C28E5C]/30 hover:bg-[#C28E5C]/25 transition-all whitespace-nowrap flex items-center gap-1.5"
              >
                <span>Offers</span>
                <span className="px-1.5 py-0.2 rounded text-[8px] font-bold bg-[#C28E5C] text-white">
                  SALE
                </span>
              </a>
            </div>

            <a
              href="/products"
              className="hidden lg:flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] font-semibold text-stone-600 hover:text-stone-950 transition-colors shrink-0 pl-3 border-l border-stone-200"
            >
              <span>Directory</span>
              <span>→</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
};
