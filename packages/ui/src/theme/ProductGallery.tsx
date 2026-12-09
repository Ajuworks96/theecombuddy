"use client";

import React, { useState, useEffect, useRef } from "react";
import type { StoreImage } from "./types";

interface ProductGalleryProps {
  images?: StoreImage[];
  thumbnail?: string | null;
  title: string;
  presetId?: string;
  cardStyle?: "bordered" | "tactile" | "elevated" | "flat";
}

export const ProductGallery: React.FC<ProductGalleryProps> = ({
  images = [],
  thumbnail,
  title,
}) => {
  const allImages = React.useMemo(() => {
    const list: string[] = [];
    if (thumbnail) list.push(thumbnail);
    for (const img of images) {
      if (img?.url && !list.includes(img.url)) {
        list.push(img.url);
      }
    }
    return list;
  }, [images, thumbnail]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const touchStartX = useRef<number | null>(null);

  const currentImage = allImages[activeIndex] || thumbnail || "";

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullscreen) {
        setIsFullscreen(false);
        setZoomLevel(1);
      } else if (e.key === "ArrowLeft" && allImages.length > 1) {
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : allImages.length - 1));
      } else if (e.key === "ArrowRight" && allImages.length > 1) {
        setActiveIndex((prev) => (prev < allImages.length - 1 ? prev + 1 : 0));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullscreen, allImages.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || allImages.length <= 1) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        setActiveIndex((prev) => (prev < allImages.length - 1 ? prev + 1 : 0));
      } else {
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : allImages.length - 1));
      }
    }
    touchStartX.current = null;
  };

  return (
    <div className="w-full flex flex-col gap-3.5">
      {/* 1. Main Boutique Square Product Frame */}
      <div
        className="relative w-full aspect-square overflow-hidden rounded-2xl bg-[#F4F5F2] border border-stone-200/70 shadow-sm group select-none"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {currentImage ? (
          <img
            src={currentImage}
            alt={`${title} - View ${activeIndex + 1}`}
            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
            loading="eager"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-[var(--text-muted)] bg-[var(--surface-muted)]">
            <svg className="w-16 h-16 stroke-1 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-xs mt-2">No product image available</span>
          </div>
        )}

        {/* Fullscreen Expand Button */}
        {currentImage && (
          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            className="absolute top-3.5 right-3.5 z-20 p-2 rounded-lg bg-white/90 hover:bg-white text-stone-700 shadow-sm border border-stone-200/70 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
            aria-label="View fullscreen image"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
          </button>
        )}

        {/* Crisp Boutique Left (White) & Right (Forest Green) Square-Rounded Nav Arrows */}
        {allImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((prev) => (prev > 0 ? prev - 1 : allImages.length - 1));
              }}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-lg bg-white/95 hover:bg-white text-stone-800 shadow-md border border-stone-200/60 flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
              aria-label="Previous product image"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((prev) => (prev < allImages.length - 1 ? prev + 1 : 0));
              }}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-lg bg-[#1F4B2C] hover:bg-[#163820] text-white shadow-md flex items-center justify-center transition-all hover:scale-105 active:scale-95 cursor-pointer"
              aria-label="Next product image"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}
      </div>

      {/* 2. 4-Column Square Rounded Thumbnail Strip */}
      {allImages.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {allImages.slice(0, 4).map((img, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative aspect-square rounded-xl overflow-hidden bg-[#F4F5F2] transition-all cursor-pointer focus:outline-none ${
                  isActive
                    ? "ring-2 ring-[#1F4B2C] ring-offset-2 opacity-100"
                    : "border border-stone-200/80 opacity-75 hover:opacity-100 hover:border-[#1F4B2C]/50"
                }`}
                aria-label={`Select view ${idx + 1}`}
              >
                <img
                  src={img}
                  alt={`${title} thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover object-center"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* 3. Fullscreen Lightbox Modal */}
      {isFullscreen && currentImage && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen Product Viewer"
        >
          <div className="w-full max-w-6xl flex items-center justify-between py-3 text-white">
            <div className="text-sm font-medium tracking-wide truncate max-w-md">
              {title}{" "}
              <span className="opacity-60 text-xs font-mono ml-2">
                ({activeIndex + 1} / {allImages.length})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => (z === 1 ? 1.75 : 1))}
                className="p-2 rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer"
                aria-label={zoomLevel === 1 ? "Zoom in" : "Reset zoom"}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {zoomLevel === 1 ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
                  )}
                </svg>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsFullscreen(false);
                  setZoomLevel(1);
                }}
                className="p-2 rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer"
                aria-label="Close fullscreen"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <div className="relative flex-1 w-full max-w-5xl flex items-center justify-center overflow-auto">
            <img
              src={currentImage}
              alt={`${title} enlarged view`}
              style={{ transform: `scale(${zoomLevel})` }}
              className="max-h-[80vh] max-w-full object-contain transition-transform duration-300 cursor-zoom-in rounded-xl"
              onClick={() => setZoomLevel((z) => (z === 1 ? 1.75 : 1))}
            />
          </div>

          {allImages.length > 1 && (
            <div className="flex items-center gap-2 py-3 overflow-x-auto max-w-full no-scrollbar">
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setZoomLevel(1);
                  }}
                  className={`w-12 h-12 rounded-lg overflow-hidden transition-all cursor-pointer ${
                    idx === activeIndex
                      ? "ring-2 ring-white scale-105 opacity-100"
                      : "opacity-40 hover:opacity-80"
                  }`}
                  aria-label={`Thumbnail ${idx + 1}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
