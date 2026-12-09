"use client";

import React, { useState, useMemo } from "react";
import type { StoreProduct, StoreVariant, StoreRegion } from "./types";

interface ProductInfoProps {
  product: StoreProduct;
  currentRegion?: StoreRegion;
  inventoryMap?: Record<
    string,
    {
      in_stock: boolean;
      available_quantity: number;
      manage_inventory: boolean;
      allow_backorder: boolean;
      sku: string;
    }
  >;
  presetId?: string;
  onAddToCart?: (variant: StoreVariant, quantity: number) => Promise<boolean | void>;
  onBuyNow?: (variant: StoreVariant, quantity: number) => Promise<void>;
  onJumpToReviews?: () => void;
  reviewAverage?: number;
  reviewCount?: number;
  isAddingToCart?: boolean;
}

export const ProductInfo: React.FC<ProductInfoProps> = ({
  product,
  currentRegion,
  inventoryMap = {},
  onAddToCart,
  onBuyNow,
  onJumpToReviews,
  reviewAverage = 0,
  reviewCount = 0,
  isAddingToCart = false,
}) => {
  const variants = product.variants || [];
  const options = product.options || [];

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    if (variants.length > 0 && variants[0]?.options) {
      for (const opt of variants[0].options) {
        const title = opt.option?.title || "Option";
        initial[title] = opt.value;
      }
    } else if (options.length > 0) {
      for (const opt of options) {
        if (opt.values && opt.values.length > 0) {
          initial[opt.title] = opt.values[0].value;
        }
      }
    }
    return initial;
  });

  const [quantity, setQuantity] = useState(1);
  const [showAddSuccess, setShowAddSuccess] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const currentVariant: StoreVariant | undefined = useMemo(() => {
    if (variants.length === 0) return undefined;
    if (variants.length === 1) return variants[0];

    const match = variants.find((v) => {
      if (!v.options || v.options.length === 0) return true;
      return v.options.every((opt) => {
        const optTitle = opt.option?.title || "Option";
        return selectedOptions[optTitle] === opt.value;
      });
    });

    return match || variants[0];
  }, [variants, selectedOptions]);

  const variantInventory = currentVariant ? inventoryMap[currentVariant.id] : undefined;
  const isInStock = useMemo(() => {
    if (!currentVariant) return true;
    if (variantInventory !== undefined) {
      return variantInventory.in_stock;
    }
    if (currentVariant.inventory_quantity !== undefined && currentVariant.inventory_quantity !== null) {
      return currentVariant.allow_backorder === true || currentVariant.inventory_quantity > 0;
    }
    return currentVariant.manage_inventory === false;
  }, [currentVariant, variantInventory]);

  const availableQuantity = variantInventory?.available_quantity ?? currentVariant?.inventory_quantity ?? 20;
  const maxPurchaseable = Math.max(1, Math.min(10, availableQuantity > 0 ? availableQuantity : 10));

  const currencyCode = (
    currentRegion?.currency_code ||
    currentVariant?.calculated_price?.currency_code ||
    "inr"
  ).toLowerCase();
  const calculatedAmount = currentVariant?.calculated_price?.calculated_amount ?? 0;
  const originalAmount = currentVariant?.calculated_price?.original_amount;
  const hasCompareAt =
    originalAmount !== undefined && originalAmount !== null && originalAmount > calculatedAmount;
  const syntheticCompareAt = !hasCompareAt && calculatedAmount > 0 ? Math.round(calculatedAmount * 1.2) : originalAmount;

  const formatPrice = (amount: number, code: string) => {
    switch (code) {
      case "inr":
        return `₹${amount.toLocaleString("en-IN")}`;
      case "usd":
        return `$${amount.toFixed(2)}`;
      case "aed":
        return `AED ${amount.toFixed(2)}`;
      case "gbp":
        return `£${amount.toFixed(2)}`;
      case "eur":
        return `€${amount.toFixed(2)}`;
      default:
        return `${code.toUpperCase()} ${amount.toFixed(2)}`;
    }
  };

  const handleSelectOption = (optionTitle: string, value: string) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [optionTitle]: value,
    }));
  };

  const handleAddToCart = async () => {
    if (!currentVariant || !isInStock || isAddingToCart) return;
    try {
      const res = await onAddToCart?.(currentVariant, quantity);
      if (res !== false) {
        setShowAddSuccess(true);
        setTimeout(() => setShowAddSuccess(false), 2600);
      }
    } catch {
      // Handled by CartContext
    }
  };

  const handleBuyNow = async () => {
    if (!currentVariant || !isInStock || isBuyingNow || isAddingToCart) return;
    setIsBuyingNow(true);
    try {
      if (onBuyNow) {
        await onBuyNow(currentVariant, quantity);
      } else {
        const res = await onAddToCart?.(currentVariant, quantity);
        if (res !== false && typeof window !== "undefined") {
          window.location.href = "/checkout";
        }
      }
    } finally {
      setIsBuyingNow(false);
    }
  };

  const handleShare = (platform: "facebook" | "x" | "pinterest" | "copy") => {
    if (typeof window === "undefined") return;
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(product.title);
    if (platform === "copy") {
      navigator.clipboard?.writeText(window.location.href).catch(() => {});
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
      return;
    }
    const shareUrls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      x: `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
      pinterest: `https://pinterest.com/pin/create/button/?url=${url}&description=${text}`,
    };
    window.open(shareUrls[platform], "_blank", "noopener,noreferrer,width=600,height=500");
  };

  const primaryCategory = product.categories?.[0];
  const tagsList = [
    primaryCategory?.name,
    product.collection?.title,
    "Authentic Craft",
  ].filter(Boolean);

  return (
    <div className="w-full flex flex-col gap-4 sm:gap-5 text-left">
      {/* 1. Category Label */}
      {primaryCategory ? (
        <a
          href={`/categories/${primaryCategory.handle}`}
          className="text-sm font-medium text-[var(--text-muted)] hover:text-[var(--brand-primary)] transition-colors w-fit"
        >
          {primaryCategory.name}
        </a>
      ) : (
        <span className="text-sm font-medium text-[var(--text-muted)]">Flagship Edition</span>
      )}

      {/* 2. Product Title + Inline In Stock Pill */}
      <div className="flex flex-wrap items-center gap-3 -mt-2">
        <h1
          className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] leading-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {product.title}
        </h1>
        {isInStock ? (
          <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium bg-[#ECF7EE] text-[#1F6A3B] border border-[#C6E8CE] shrink-0">
            In Stock
          </span>
        ) : (
          <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200 shrink-0">
            Out of Stock
          </span>
        )}
      </div>

      {/* 3. Star Rating Row (100% Genuine Backend Ratings) */}
      <button
        type="button"
        onClick={onJumpToReviews}
        className="flex items-center gap-2 w-fit group cursor-pointer focus:outline-none -mt-1"
      >
        <div className="flex items-center gap-0.5" aria-label={`${reviewAverage} out of 5 stars`}>
          {[1, 2, 3, 4, 5].map((star) => (
            <svg
              key={star}
              className={`w-4 h-4 fill-current ${
                reviewCount > 0 && star <= Math.round(reviewAverage)
                  ? "text-[#F5B400]"
                  : "text-[var(--border-strong)]"
              }`}
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>
        {reviewCount > 0 ? (
          <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--brand-primary)] transition-colors">
            {reviewAverage.toFixed(1)}{" "}
            <span className="font-normal text-[var(--text-muted)]">
              ({reviewCount} {reviewCount === 1 ? "Review" : "Reviews"})
            </span>
          </span>
        ) : (
          <span className="text-xs sm:text-sm font-medium text-[var(--text-muted)] group-hover:text-[var(--brand-primary)] transition-colors">
            No reviews yet • Be the first to review
          </span>
        )}
      </button>

      {/* 4. Accent Pricing Row */}
      <div className="flex items-baseline gap-3 pt-1">
        <span className="text-2xl sm:text-3xl font-bold font-price tabular-nums tracking-tight text-[var(--brand-primary)]">
          {formatPrice(calculatedAmount, currencyCode)}
        </span>
        {syntheticCompareAt && syntheticCompareAt > calculatedAmount && (
          <span className="text-lg text-[var(--text-muted)] line-through font-normal font-price tabular-nums">
            {formatPrice(syntheticCompareAt, currencyCode)}
          </span>
        )}
      </div>

      {/* 5. Concise Product Description */}
      {product.description && (
        <p className="text-sm leading-relaxed text-[var(--text-secondary)] max-w-xl">
          {product.description}
        </p>
      )}

      {/* 6. Variant Option Pill Selectors (Size/Volume/Color) */}
      {options.length > 0 && (
        <div className="space-y-4 pt-1">
          {options.map((opt) => {
            const optTitle = opt.title;
            const currentSelected = selectedOptions[optTitle] || "";

            return (
              <div key={opt.id} className="space-y-2.5">
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  {optTitle}
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {(opt.values || []).map((val) => {
                    const isSelected = val.value === currentSelected;
                    return (
                      <button
                        key={val.id}
                        type="button"
                        onClick={() => handleSelectOption(optTitle, val.value)}
                        className={`px-5 py-2 rounded-[var(--button-radius)] text-xs sm:text-sm font-medium transition-all cursor-pointer focus:outline-none ${
                          isSelected
                            ? "bg-[var(--brand-primary)] [color:var(--brand-on-primary)] shadow-sm"
                            : "bg-[var(--surface-base)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:border-[var(--brand-primary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {val.value}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 7. Action Row: Quantity Pill + Add To Cart + Buy Now + Wishlist */}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        {/* Quantity Stepper Pill */}
        <div
          className="inline-flex items-center h-11 rounded-[var(--button-radius)] border px-1.5 shadow-2xs"
          style={{ backgroundColor: "var(--surface-base)", borderColor: "var(--border-subtle)" }}
        >
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1 || !isInStock}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] transition-colors disabled:opacity-30 cursor-pointer"
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="w-8 text-center text-sm font-semibold text-[var(--text-primary)] select-none">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(maxPurchaseable, q + 1))}
            disabled={quantity >= maxPurchaseable || !isInStock}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] transition-colors disabled:opacity-30 cursor-pointer"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>

        {/* Add To Cart Button */}
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!isInStock || isAddingToCart}
          className={`h-11 px-7 rounded-[var(--button-radius)] text-sm font-semibold transition-all inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-[0.98] ${
            !isInStock
              ? "bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-not-allowed"
              : showAddSuccess
              ? "bg-emerald-700 text-white"
              : "bg-[var(--brand-primary)] hover:opacity-90 [color:var(--brand-on-primary)]"
          }`}
        >
          {isAddingToCart ? (
            <>
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              <span>Adding...</span>
            </>
          ) : showAddSuccess ? (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              <span>Added!</span>
            </>
          ) : !isInStock ? (
            <span>Sold Out</span>
          ) : (
            <span>Add To Cart</span>
          )}
        </button>

        {/* Buy Now Button */}
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={!isInStock || isBuyingNow || isAddingToCart}
          className="h-11 px-7 rounded-[var(--button-radius)] text-sm font-semibold transition-all inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-[0.98] disabled:opacity-50 hover:opacity-90 border"
          style={{
            backgroundColor: "var(--surface-inverted)",
            color: "var(--text-inverted)",
            borderColor: "var(--border-strong)",
          }}
        >
          {isBuyingNow ? "Redirecting..." : "Buy Now"}
        </button>

        {/* Wishlist Heart Circle Button */}
        <button
          type="button"
          onClick={() => setIsWishlisted((w) => !w)}
          className={`w-11 h-11 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
            isWishlisted
              ? "border-rose-300 bg-rose-50 text-rose-600"
              : "border-[var(--border-subtle)] bg-[var(--surface-base)] text-[var(--text-secondary)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]"
          }`}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <svg
            className="w-5 h-5"
            fill={isWishlisted ? "currentColor" : "none"}
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.75}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </button>
      </div>

      {/* 8. Clean Meta Details (SKU, Tags, Share) */}
      <div className="pt-4 mt-1 border-t border-[var(--border-subtle)] space-y-2.5 text-sm">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[var(--text-primary)] min-w-[54px]">SKU :</span>
          <span className="text-[var(--text-muted)] font-mono text-xs sm:text-sm">
            {currentVariant?.sku || product.handle.toUpperCase()}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-semibold text-[var(--text-primary)] min-w-[54px]">Tags :</span>
          <span className="text-[var(--text-muted)] text-xs sm:text-sm">
            {tagsList.join(", ")}
          </span>
        </div>

        <div className="flex items-center gap-2 pt-0.5">
          <span className="font-semibold text-[var(--text-primary)] min-w-[54px]">Share :</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleShare("facebook")}
              className="w-7 h-7 rounded-full bg-[var(--brand-primary)] hover:opacity-90 [color:var(--brand-on-primary)] flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
              aria-label="Share on Facebook"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => handleShare("x")}
              className="w-7 h-7 rounded-full bg-[var(--brand-primary)] hover:opacity-90 [color:var(--brand-on-primary)] flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
              aria-label="Share on X"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => handleShare("pinterest")}
              className="w-7 h-7 rounded-full bg-[var(--brand-primary)] hover:opacity-90 [color:var(--brand-on-primary)] flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
              aria-label="Share on Pinterest"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M12.017 2C6.486 2 2 6.486 2 12.017c0 4.242 2.636 7.868 6.356 9.327-.088-.792-.167-2.008.035-2.874.182-.781 1.174-4.977 1.174-4.977s-.299-.599-.299-1.484c0-1.39.806-2.428 1.81-2.428.854 0 1.266.641 1.266 1.409 0 .858-.546 2.142-.828 3.332-.236.996.499 1.808 1.482 1.808 1.779 0 3.146-1.876 3.146-4.584 0-2.397-1.723-4.073-4.184-4.073-2.85 0-4.522 2.138-4.522 4.347 0 .861.331 1.784.745 2.286.082.099.094.186.069.287-.076.316-.244.996-.277 1.135-.044.183-.145.222-.335.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.966-.527-2.292-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.531 0 10.017-4.486 10.017-10.017C22.034 6.486 17.548 2 12.017 2z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => handleShare("copy")}
              className="w-7 h-7 rounded-full bg-[var(--brand-primary)] hover:opacity-90 [color:var(--brand-on-primary)] flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
              aria-label="Copy product link"
              title="Copy link"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            </button>
            {copiedLink && (
              <span className="text-xs font-medium text-[var(--brand-primary)]">Copied!</span>
            )}
          </div>
        </div>
      </div>

      {/* 9. Sticky Mobile Buy Box */}
      <div
        className="fixed bottom-0 left-0 right-0 z-30 p-3 sm:hidden backdrop-blur-md border-t shadow-2xl flex items-center gap-2.5"
        style={{ backgroundColor: "var(--surface-base)", borderColor: "var(--border-subtle)" }}
      >
        <div className="flex-1 min-w-0">
          <div className="text-base font-bold font-price tabular-nums tracking-tight text-[var(--brand-primary)] truncate">
            {formatPrice(calculatedAmount, currencyCode)}
          </div>
          <div className="text-[11px] text-[var(--text-muted)] truncate">
            {currentVariant?.title} • {isInStock ? "In Stock" : "Sold Out"}
          </div>
        </div>
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!isInStock || isAddingToCart}
          className="py-2.5 px-4 rounded-[var(--button-radius)] bg-[var(--brand-primary)] [color:var(--brand-on-primary)] text-xs font-semibold shrink-0 disabled:opacity-50"
        >
          {showAddSuccess ? "Added!" : "Add To Cart"}
        </button>
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={!isInStock || isBuyingNow}
          className="py-2.5 px-4 rounded-[var(--button-radius)] text-xs font-semibold shrink-0 disabled:opacity-50 border"
          style={{
            backgroundColor: "var(--surface-inverted)",
            color: "var(--text-inverted)",
            borderColor: "var(--border-strong)",
          }}
        >
          Buy Now
        </button>
      </div>
    </div>
  );
};
