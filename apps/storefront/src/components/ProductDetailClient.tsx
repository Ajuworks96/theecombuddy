"use client";

import React, { useState, useRef, useMemo } from "react";
import type { PublicPublishedTheme } from "@the-ecom-buddy/types";
import {
  ThemeRoot,
  Header,
  Footer,
  ProductGallery,
  ProductInfo,
  CartDrawer,
  type StoreProduct,
  type StoreRegion,
  type StoreVariant,
} from "@the-ecom-buddy/ui";
import { CartProvider, useCart } from "../context/CartContext";
import { persistSelectedRegion } from "../lib/region-helper";
import type { ProductReviewItem, ProductReviewSummary } from "../lib/medusa-client";

interface ProductDetailClientProps {
  theme: PublicPublishedTheme;
  initialProduct: StoreProduct;
  initialInventory: Record<
    string,
    {
      in_stock: boolean;
      available_quantity: number;
      manage_inventory: boolean;
      allow_backorder: boolean;
      sku: string;
    }
  >;
  initialReviews?: ProductReviewItem[];
  initialReviewSummary?: ProductReviewSummary;
  relatedProducts: StoreProduct[];
  regions: StoreRegion[];
  initialRegion?: StoreRegion;
}

const EMPTY_SUMMARY: ProductReviewSummary = {
  average_rating: 0,
  total_count: 0,
  breakdown: {
    5: { count: 0, percentage: 0 },
    4: { count: 0, percentage: 0 },
    3: { count: 0, percentage: 0 },
    2: { count: 0, percentage: 0 },
    1: { count: 0, percentage: 0 },
  },
};

function formatRelativeDate(isoDate: string): string {
  const created = new Date(isoDate).getTime();
  if (Number.isNaN(created)) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - created) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay} day${diffDay === 1 ? "" : "s"} ago`;
  const diffMonth = Math.floor(diffDay / 30);
  if (diffMonth < 12) return `${diffMonth} month${diffMonth === 1 ? "" : "s"} ago`;
  return new Date(isoDate).toLocaleDateString();
}

const ProductDetailContent: React.FC<ProductDetailClientProps> = ({
  theme,
  initialProduct,
  initialInventory,
  initialReviews = [],
  initialReviewSummary = EMPTY_SUMMARY,
  relatedProducts = [],
  regions = [],
  initialRegion,
}) => {
  const [currentRegion, setCurrentRegion] = useState<StoreRegion | undefined>(
    initialRegion || regions[0]
  );
  const [product, setProduct] = useState<StoreProduct>(initialProduct);
  const [inventoryMap] = useState(initialInventory);
  const [isUpdatingRegion, setIsUpdatingRegion] = useState(false);

  // Genuine Database Reviews State
  const [activeTab, setActiveTab] = useState<"description" | "additional" | "review">("review");
  const [reviewSort, setReviewSort] = useState<"newest" | "highest" | "lowest">("newest");
  const [reviews, setReviews] = useState<ProductReviewItem[]>(initialReviews);
  const [reviewSummary, setReviewSummary] = useState<ProductReviewSummary>(initialReviewSummary);

  // Interactive Review Form State
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [newReviewName, setNewReviewName] = useState("");
  const [newReviewEmail, setNewReviewEmail] = useState("");
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewHeadline, setNewReviewHeadline] = useState("");
  const [newReviewBody, setNewReviewBody] = useState("");

  const tabsRef = useRef<HTMLDivElement | null>(null);

  const {
    cart,
    addToCart,
    isAdding,
    itemCount,
    isCartDrawerOpen,
    openCartDrawer,
    closeCartDrawer,
    updateItemQuantity,
    removeItem,
    isMutating,
    updateCartRegion,
  } = useCart();

  const presetId = theme.presetId || "velora";
  const cardStyle = theme.styling?.cardStyle || "tactile";

  const handleSelectRegion = async (reg: StoreRegion) => {
    setCurrentRegion(reg);
    persistSelectedRegion(reg);
    updateCartRegion(reg.id).catch(() => {});
    setIsUpdatingRegion(true);

    try {
      const params = new URLSearchParams({
        handle: product.handle,
        region_id: reg.id,
        limit: "1",
        fields:
          "*variants,*variants.calculated_price,*variants.prices,*variants.options,*options,*options.values,*images,*categories,*collection",
      });

      const res = await fetch(`/api/medusa/store/products?${params.toString()}`, {
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      if (res.ok) {
        const json = await res.json();
        if (json.products?.[0]) {
          setProduct(json.products[0]);
        }
      }
    } catch (err) {
      console.error("[PDP] Failed to update region:", err);
    } finally {
      setIsUpdatingRegion(false);
    }
  };

  const handleAddToCart = async (variant: StoreVariant, qty: number) => {
    return await addToCart(variant, qty);
  };

  const handleBuyNow = async (variant: StoreVariant, qty: number) => {
    const ok = await addToCart(variant, qty);
    if (ok !== false && typeof window !== "undefined") {
      window.location.href = "/checkout";
    }
  };

  const handleJumpToReviews = () => {
    setActiveTab("review");
    tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const refreshLiveReviews = async () => {
    try {
      const res = await fetch(
        `/api/medusa/store/reviews?product_id=${encodeURIComponent(product.id)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.reviews)) setReviews(json.reviews);
        if (json.summary) setReviewSummary(json.summary);
      }
    } catch {}
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewName.trim() || !newReviewHeadline.trim() || !newReviewBody.trim()) return;

    setSubmittingReview(true);
    setReviewError(null);
    setReviewSuccess(false);

    try {
      const res = await fetch("/api/medusa/store/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.id,
          product_handle: product.handle,
          product_title: product.title,
          author_name: newReviewName.trim(),
          author_email: newReviewEmail.trim() || undefined,
          rating: newReviewRating,
          headline: newReviewHeadline.trim(),
          body: newReviewBody.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Could not submit review");
      }

      await refreshLiveReviews();
      setNewReviewName("");
      setNewReviewEmail("");
      setNewReviewHeadline("");
      setNewReviewBody("");
      setNewReviewRating(5);
      setShowReviewForm(false);
      setReviewSuccess(true);
      setTimeout(() => setReviewSuccess(false), 3500);
    } catch (err: any) {
      setReviewError(err?.message || "Failed to save your review. Please try again.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const sortedReviews = useMemo(() => {
    const copy = [...reviews];
    if (reviewSort === "highest") return copy.sort((a, b) => b.rating - a.rating);
    if (reviewSort === "lowest") return copy.sort((a, b) => a.rating - b.rating);
    return copy.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [reviews, reviewSort]);

  const currencyCode = (currentRegion?.currency_code || "inr").toLowerCase();
  const primaryCategory = product.categories?.[0];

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

  const ratingBars = [5, 4, 3, 2, 1].map((star) => ({
    star,
    label: `${star} Star`,
    count: reviewSummary.breakdown?.[star]?.count ?? 0,
    pct: reviewSummary.breakdown?.[star]?.percentage ?? 0,
  }));

  return (
    <ThemeRoot theme={theme}>
      <div className="min-h-screen flex flex-col bg-[var(--surface-base)] text-[var(--text-primary)]">
        {/* Header */}
        <Header
          theme={theme}
          regions={regions}
          currentRegion={currentRegion}
          cartItemCount={itemCount}
          onOpenCartDrawer={openCartDrawer}
          onSelectRegion={handleSelectRegion}
        />

        {isUpdatingRegion && (
          <div
            className="fixed top-20 right-4 z-50 px-3.5 py-1.5 rounded-full bg-[var(--brand-primary)] [color:var(--brand-on-primary)] text-xs font-semibold shadow-lg flex items-center gap-2 animate-pulse"
            style={{ color: "var(--brand-on-primary)" }}
          >
            <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            <span>Updating Currency...</span>
          </div>
        )}

        {/* Boutique Centered Page Banner */}
        <section className="relative w-full bg-[var(--surface-subtle)] border-b border-[var(--border-subtle)] py-8 sm:py-11 px-4 overflow-hidden">
          <div
            className="hidden sm:block absolute top-3 left-[15%] w-24 h-12 opacity-20 pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(var(--brand-primary) 1.5px, transparent 1.5px)",
              backgroundSize: "10px 10px",
            }}
          />
          <div
            className="hidden sm:block absolute bottom-3 right-[15%] w-24 h-12 opacity-20 pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(var(--brand-primary) 1.5px, transparent 1.5px)",
              backgroundSize: "10px 10px",
            }}
          />

          <div className="max-w-7xl mx-auto text-center relative z-10">
            <h2 className="text-2xl sm:text-3xl font-bold font-[var(--font-display)] text-[var(--text-primary)] tracking-tight">
              {primaryCategory?.name || "Shop"}
            </h2>
            <nav
              aria-label="Breadcrumb"
              className="mt-2 flex items-center justify-center gap-2 text-xs sm:text-sm text-[var(--text-muted)]"
            >
              <a href="/" className="hover:text-[var(--text-primary)] transition-colors">
                Home
              </a>
              <span>/</span>
              <a href="/products" className="hover:text-[var(--text-primary)] transition-colors">
                Shop
              </a>
              <span>/</span>
              <span className="text-[var(--text-primary)] font-medium truncate max-w-[220px]">
                Product Details
              </span>
            </nav>
          </div>
        </section>

        {/* Main PDP Container */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 pb-24 sm:pb-16">
          {/* 1. Dual Column Boutique Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-6">
              <ProductGallery
                images={product.images || []}
                thumbnail={product.thumbnail}
                title={product.title}
                presetId={presetId}
                cardStyle={cardStyle}
              />
            </div>

            <div className="lg:col-span-6 lg:sticky lg:top-24">
              <ProductInfo
                product={product}
                currentRegion={currentRegion}
                inventoryMap={inventoryMap}
                presetId={presetId}
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
                onJumpToReviews={handleJumpToReviews}
                reviewAverage={reviewSummary.average_rating}
                reviewCount={reviewSummary.total_count}
                isAddingToCart={isAdding}
              />
            </div>
          </div>

          {/* 2. Centered Editorial Tabs (Description | Additional Information | Review) */}
          <div ref={tabsRef} className="mt-16 sm:mt-20 pt-2">
            <div className="border-b border-[var(--border-subtle)] flex items-center justify-center gap-6 sm:gap-12 overflow-x-auto no-scrollbar">
              {[
                { id: "description" as const, label: "Description" },
                { id: "additional" as const, label: "Additional Information" },
                {
                  id: "review" as const,
                  label:
                    reviewSummary.total_count > 0
                      ? `Review (${reviewSummary.total_count})`
                      : "Review",
                },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-3.5 text-sm sm:text-base font-medium whitespace-nowrap transition-all border-b-2 cursor-pointer focus:outline-none ${
                      isActive
                        ? "border-[var(--brand-primary)] text-[var(--text-primary)] font-semibold"
                        : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Panels */}
            <div className="py-8 sm:py-10">
              {/* TAB 1: Description */}
              {activeTab === "description" && (
                <div className="max-w-3xl mx-auto space-y-5 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  <p>
                    {product.description ||
                      "Crafted in small batches with ethically sourced ingredients and enduring attention to detail."}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                    <div className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
                      <div className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)] mb-1">
                        Small-Batch Quality
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Individually inspected and packed directly from our studio warehouse.
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
                      <div className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)] mb-1">
                        Global Express Delivery
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Complimentary standard shipping and priority air delivery across 5 regions.
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)]">
                      <div className="text-xs font-bold uppercase tracking-wider text-[var(--brand-primary)] mb-1">
                        7-Day Easy Returns
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Hassle-free doorstep pickup and instant replacement guarantee.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Additional Information */}
              {activeTab === "additional" && (
                <div className="max-w-3xl mx-auto overflow-hidden rounded-2xl border border-[var(--border-subtle)]">
                  <table className="w-full text-sm text-left">
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      <tr className="bg-[var(--surface-subtle)]">
                        <th className="py-3.5 px-5 font-semibold text-[var(--text-primary)] w-1/3">Product SKU</th>
                        <td className="py-3.5 px-5 text-[var(--text-secondary)] font-mono">
                          {product.variants?.[0]?.sku || product.handle.toUpperCase()}
                        </td>
                      </tr>
                      <tr>
                        <th className="py-3.5 px-5 font-semibold text-[var(--text-primary)]">Category</th>
                        <td className="py-3.5 px-5 text-[var(--text-secondary)]">
                          {primaryCategory?.name || "Curated Lifestyle"}
                        </td>
                      </tr>
                      <tr className="bg-[var(--surface-subtle)]">
                        <th className="py-3.5 px-5 font-semibold text-[var(--text-primary)]">Available Variants</th>
                        <td className="py-3.5 px-5 text-[var(--text-secondary)]">
                          {(product.variants || []).map((v) => v.title).join(", ") || "Standard Edition"}
                        </td>
                      </tr>
                      <tr>
                        <th className="py-3.5 px-5 font-semibold text-[var(--text-primary)]">Dispatch Time</th>
                        <td className="py-3.5 px-5 text-[var(--text-secondary)]">Within 24 Hours (Mon–Sat)</td>
                      </tr>
                      <tr className="bg-[var(--surface-subtle)]">
                        <th className="py-3.5 px-5 font-semibold text-[var(--text-primary)]">Authenticity</th>
                        <td className="py-3.5 px-5 text-[var(--text-secondary)]">100% Genuine Direct-to-Consumer Studio Craft</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {/* TAB 3: 100% Genuine Database Reviews */}
              {activeTab === "review" && (
                <div className="space-y-10">
                  {/* Rating Summary Row */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center pb-8 border-b border-[var(--border-subtle)]">
                    <div className="md:col-span-4 flex flex-col items-center justify-center text-center md:border-r md:border-[var(--border-subtle)] md:pr-8">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-4xl sm:text-5xl font-bold text-[var(--text-primary)]">
                          {reviewSummary.average_rating.toFixed(1)}
                        </span>
                        <span className="text-sm text-[var(--text-muted)] font-medium">out of 5</span>
                      </div>
                      <div className="mt-2 flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <svg
                            key={s}
                            className={`w-5 h-5 fill-current ${
                              reviewSummary.total_count > 0 &&
                              s <= Math.round(reviewSummary.average_rating)
                                ? "text-[#F5B400]"
                                : "text-[var(--surface-muted)]"
                            }`}
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                      <span className="mt-1.5 text-xs text-[var(--text-muted)]">
                        ({reviewSummary.total_count}{" "}
                        {reviewSummary.total_count === 1 ? "Review" : "Reviews"})
                      </span>
                    </div>

                    {/* Real Calculated Horizontal Star Bars */}
                    <div className="md:col-span-8 space-y-2.5 max-w-xl w-full mx-auto">
                      {ratingBars.map((bar) => (
                        <div key={bar.label} className="flex items-center gap-4 text-xs sm:text-sm">
                          <span className="w-14 text-[var(--text-secondary)] font-medium shrink-0">{bar.label}</span>
                          <div className="flex-1 h-2 rounded-full bg-[var(--surface-muted)] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#F5B400] transition-all duration-500"
                              style={{ width: `${bar.pct}%` }}
                            />
                          </div>
                          <span className="w-8 text-right text-xs text-[var(--text-muted)] font-mono">
                            {bar.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Review List Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-[var(--text-primary)]">Review List</h3>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {sortedReviews.length === 0
                          ? "No published reviews yet for this product."
                          : `Showing 1–${sortedReviews.length} of ${reviewSummary.total_count} genuine reviews`}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setShowReviewForm((s) => !s)}
                        className="px-4 py-2 rounded-full border border-[var(--brand-primary)] text-[var(--brand-primary)] hover:opacity-85 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {showReviewForm ? "Cancel" : "Write a Review"}
                      </button>
                      {sortedReviews.length > 1 && (
                        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                          <span>Sort by :</span>
                          <select
                            value={reviewSort}
                            onChange={(e) => setReviewSort(e.target.value as any)}
                            className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)]"
                          >
                            <option value="newest">Newest</option>
                            <option value="highest">Highest Rated</option>
                            <option value="lowest">Lowest Rated</option>
                          </select>
                        </div>
                      )}
                    </div>
                  </div>

                  {reviewSuccess && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                      Thank you! Your review has been published directly to the store.
                    </div>
                  )}

                  {reviewError && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                      {reviewError}
                    </div>
                  )}

                  {/* Interactive Write a Review Form (Saves directly to PostgreSQL) */}
                  {showReviewForm && (
                    <form
                      onSubmit={handleSubmitReview}
                      className="p-6 rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)] space-y-4"
                    >
                      <div className="text-sm font-bold text-[var(--text-primary)]">Write a Review</div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <input
                          type="text"
                          required
                          value={newReviewName}
                          onChange={(e) => setNewReviewName(e.target.value)}
                          placeholder="Your Name *"
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-base)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--brand-primary)]"
                        />
                        <input
                          type="email"
                          value={newReviewEmail}
                          onChange={(e) => setNewReviewEmail(e.target.value)}
                          placeholder="Your Email (optional)"
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-base)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--brand-primary)]"
                        />
                        <select
                          value={newReviewRating}
                          onChange={(e) => setNewReviewRating(Number(e.target.value))}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-base)] text-[var(--text-primary)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--brand-primary)]"
                        >
                          <option value={5}>5 Stars — Loved it</option>
                          <option value={4}>4 Stars — Great</option>
                          <option value={3}>3 Stars — Good</option>
                          <option value={2}>2 Stars — Fair</option>
                          <option value={1}>1 Star — Needs improvement</option>
                        </select>
                      </div>
                      <input
                        type="text"
                        required
                        value={newReviewHeadline}
                        onChange={(e) => setNewReviewHeadline(e.target.value)}
                        placeholder="Review headline *"
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-base)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--brand-primary)]"
                      />
                      <textarea
                        rows={3}
                        required
                        value={newReviewBody}
                        onChange={(e) => setNewReviewBody(e.target.value)}
                        placeholder="Share your honest experience with this product... *"
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-base)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--brand-primary)]"
                      />
                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="px-6 py-2.5 rounded-full bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] [color:var(--brand-on-primary)] text-xs font-semibold cursor-pointer disabled:opacity-50"
                        style={{ color: "var(--brand-on-primary)" }}
                      >
                        {submittingReview ? "Publishing..." : "Submit Review"}
                      </button>
                    </form>
                  )}

                  {/* Genuine Reviews List or Clean Empty State */}
                  {sortedReviews.length === 0 ? (
                    <div className="py-12 px-6 text-center rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface-subtle)] space-y-2.5">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        No customer reviews yet
                      </p>
                      <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                        Be the first to share your experience with {product.title}, or publish verified reviews directly from your Merchant Dashboard.
                      </p>
                      {!showReviewForm && (
                        <button
                          type="button"
                          onClick={() => setShowReviewForm(true)}
                          className="mt-2 px-5 py-2 rounded-full bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] [color:var(--brand-on-primary)] text-xs font-semibold cursor-pointer"
                          style={{ color: "var(--brand-on-primary)" }}
                        >
                          Write the First Review
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="divide-y divide-[var(--border-subtle)]">
                      {sortedReviews.map((rev) => (
                        <article key={rev.id} className="py-6 first:pt-2 space-y-3">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                              <div
                                className="w-11 h-11 rounded-full bg-[var(--brand-primary)] [color:var(--brand-on-primary)] font-bold text-sm flex items-center justify-center shrink-0"
                                style={{ color: "var(--brand-on-primary)" }}
                              >
                                {rev.author_name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="text-sm font-bold text-[var(--text-primary)]">
                                  {rev.author_name}
                                </div>
                                {rev.is_verified && (
                                  <div className="text-xs text-[var(--brand-primary)] font-medium">
                                    (Verified Buyer)
                                  </div>
                                )}
                              </div>
                            </div>
                            <span className="text-xs text-[var(--text-muted)]">
                              {formatRelativeDate(rev.created_at)}
                            </span>
                          </div>

                          <h4 className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                            {rev.headline}
                          </h4>

                          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-3xl whitespace-pre-line">
                            {rev.body}
                          </p>

                          <div className="flex items-center gap-2 pt-0.5">
                            <div className="flex items-center gap-0.5 text-[#F5B400]">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <svg
                                  key={s}
                                  className={`w-4 h-4 fill-current ${
                                    s <= rev.rating ? "text-[#F5B400]" : "text-[var(--surface-muted)]"
                                  }`}
                                  viewBox="0 0 20 20"
                                >
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                              ))}
                            </div>
                            <span className="text-xs font-semibold text-[var(--text-primary)]">
                              {Number(rev.rating).toFixed(1)}
                            </span>
                          </div>

                          {Array.isArray(rev.photos) && rev.photos.length > 0 && (
                            <div className="flex items-center gap-3 pt-2">
                              {rev.photos.map((photo, pIdx) => (
                                <div
                                  key={pIdx}
                                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-[var(--surface-subtle)] border border-[var(--border-subtle)]"
                                >
                                  <img
                                    src={photo}
                                    alt="Customer review photo"
                                    className="w-full h-full object-cover"
                                    loading="lazy"
                                  />
                                </div>
                              ))}
                            </div>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 3. Related Products Section */}
          {relatedProducts.length > 0 && (
            <div className="mt-14 pt-12 border-t border-[var(--border-subtle)]">
              <div className="mb-8 text-center">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
                  Complementary Selection
                </span>
                <h2 className="mt-1 text-2xl sm:text-3xl font-bold font-[var(--font-display)] text-[var(--text-primary)]">
                  You May Also Like
                </h2>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                {relatedProducts.map((rel) => {
                  const firstVar = rel.variants?.[0];
                  const relPrice = firstVar?.calculated_price?.calculated_amount ?? 0;
                  return (
                    <a
                      key={rel.id}
                      href={`/products/${rel.handle}`}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] shadow-2xs hover:shadow-md hover:border-[var(--brand-primary)] transition-all duration-300"
                    >
                      <div className="relative aspect-square w-full overflow-hidden bg-[var(--surface-subtle)]">
                        {rel.thumbnail ? (
                          <img
                            src={rel.thumbnail}
                            alt={rel.title}
                            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[var(--text-muted)]">
                            <svg className="w-8 h-8 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <div className="p-3.5 sm:p-4 flex flex-col justify-between flex-1 gap-2">
                        <h4 className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--brand-primary)] transition-colors line-clamp-2">
                          {rel.title}
                        </h4>
                        <div className="pt-2 border-t border-[var(--border-subtle)] flex items-baseline justify-between">
                          <span className="text-xs sm:text-sm font-bold font-price tabular-nums tracking-tight text-[var(--text-primary)]">
                            {formatPrice(relPrice, currencyCode)}
                          </span>
                          <span className="text-[11px] font-semibold text-[var(--brand-primary)] group-hover:underline">
                            View →
                          </span>
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </main>

        <Footer theme={theme} />
      </div>

      <CartDrawer
        isOpen={isCartDrawerOpen}
        onClose={closeCartDrawer}
        cart={cart}
        onUpdateQuantity={updateItemQuantity}
        onRemoveItem={removeItem}
        isMutating={isMutating}
        theme={theme}
      />
    </ThemeRoot>
  );
};

export const ProductDetailClient: React.FC<ProductDetailClientProps> = (props) => {
  return (
    <CartProvider currentRegion={props.initialRegion || props.regions[0]}>
      <ProductDetailContent {...props} />
    </CartProvider>
  );
};
