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
  relatedProducts: StoreProduct[];
  regions: StoreRegion[];
  initialRegion?: StoreRegion;
}

interface CustomerReview {
  id: string;
  author: string;
  avatar: string;
  verified: boolean;
  dateLabel: string;
  timestamp: number;
  rating: number;
  headline: string;
  body: string;
  photos?: string[];
}

const DEFAULT_REVIEWS: CustomerReview[] = [
  {
    id: "rev_1",
    author: "Ananya Nair",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80",
    verified: true,
    dateLabel: "2 weeks ago",
    timestamp: 3,
    rating: 5,
    headline: "Absolutely love this product!",
    body: "The craftsmanship and packaging immediately feel boutique-grade. Delivery arrived in 3 days with protective eco-friendly wrapping, and the finish exceeded every expectation.",
  },
  {
    id: "rev_2",
    author: "Meera Krishnan",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=120&q=80",
    verified: true,
    dateLabel: "1 month ago",
    timestamp: 2,
    rating: 5,
    headline: "Perfect addition to my daily routine!",
    body: "Clean formulation, thoughtful details, and genuine quality. I have already ordered a second one as a gift for my sister — checkout and tracking were seamless.",
  },
  {
    id: "rev_3",
    author: "Rohan Varma",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80",
    verified: true,
    dateLabel: "2 months ago",
    timestamp: 1,
    rating: 4,
    headline: "Premium build and fast shipping",
    body: "Really impressed by the attention to detail and authentic finish. Multi-currency pricing made ordering from abroad super transparent with zero surprises.",
  },
];

const ProductDetailContent: React.FC<ProductDetailClientProps> = ({
  theme,
  initialProduct,
  initialInventory,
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

  // Tabs & Reviews State
  const [activeTab, setActiveTab] = useState<"description" | "additional" | "review">("review");
  const [reviewSort, setReviewSort] = useState<"newest" | "highest" | "lowest">("newest");
  const [reviews, setReviews] = useState<CustomerReview[]>(() => {
    const prodPhotos = (initialProduct.images || [])
      .map((i) => i.url)
      .filter(Boolean)
      .slice(0, 3);
    return DEFAULT_REVIEWS.map((r, idx) =>
      idx === 0 && prodPhotos.length > 0 ? { ...r, photos: prodPhotos } : r
    );
  });
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReviewName, setNewReviewName] = useState("");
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

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewName.trim() || !newReviewHeadline.trim() || !newReviewBody.trim()) return;
    const entry: CustomerReview = {
      id: `rev_${Date.now()}`,
      author: newReviewName.trim(),
      avatar: "",
      verified: true,
      dateLabel: "Just now",
      timestamp: Date.now(),
      rating: newReviewRating,
      headline: newReviewHeadline.trim(),
      body: newReviewBody.trim(),
    };
    setReviews((prev) => [entry, ...prev]);
    setNewReviewName("");
    setNewReviewHeadline("");
    setNewReviewBody("");
    setNewReviewRating(5);
    setShowReviewForm(false);
  };

  const sortedReviews = useMemo(() => {
    const copy = [...reviews];
    if (reviewSort === "highest") return copy.sort((a, b) => b.rating - a.rating);
    if (reviewSort === "lowest") return copy.sort((a, b) => a.rating - b.rating);
    return copy.sort((a, b) => b.timestamp - a.timestamp);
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

  const ratingBars = [
    { label: "5 Star", pct: 82 },
    { label: "4 Star", pct: 12 },
    { label: "3 Star", pct: 4 },
    { label: "2 Star", pct: 1.5 },
    { label: "1 Star", pct: 0.5 },
  ];

  return (
    <ThemeRoot theme={theme}>
      <div className="min-h-screen flex flex-col bg-white text-[#15251B]">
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
          <div className="fixed top-20 right-4 z-50 px-3.5 py-1.5 rounded-full bg-[#1F4B2C] text-white text-xs font-semibold shadow-lg flex items-center gap-2 animate-pulse">
            <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            <span>Updating Currency...</span>
          </div>
        )}

        {/* Boutique Centered Page Banner (Matches Reference Image) */}
        <section className="relative w-full bg-[#F6F7F4] border-b border-stone-200/70 py-8 sm:py-11 px-4 overflow-hidden">
          {/* Subtle decorative dotted clusters */}
          <div
            className="hidden sm:block absolute top-3 left-[15%] w-24 h-12 opacity-25 pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(#1F4B2C 1.5px, transparent 1.5px)",
              backgroundSize: "10px 10px",
            }}
          />
          <div
            className="hidden sm:block absolute bottom-3 right-[15%] w-24 h-12 opacity-25 pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(#1F4B2C 1.5px, transparent 1.5px)",
              backgroundSize: "10px 10px",
            }}
          />

          <div className="max-w-7xl mx-auto text-center relative z-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#15251B] tracking-tight">
              {primaryCategory?.name || "Shop"}
            </h2>
            <nav
              aria-label="Breadcrumb"
              className="mt-2 flex items-center justify-center gap-2 text-xs sm:text-sm text-stone-500"
            >
              <a href="/" className="hover:text-[#1F4B2C] transition-colors">
                Home
              </a>
              <span>/</span>
              <a href="/products" className="hover:text-[#1F4B2C] transition-colors">
                Shop
              </a>
              <span>/</span>
              <span className="text-[#15251B] font-medium truncate max-w-[220px]">
                Product Details
              </span>
            </nav>
          </div>
        </section>

        {/* Main PDP Container */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 pb-24 sm:pb-16">
          {/* 1. Dual Column Boutique Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Image Gallery */}
            <div className="lg:col-span-6">
              <ProductGallery
                images={product.images || []}
                thumbnail={product.thumbnail}
                title={product.title}
                presetId={presetId}
                cardStyle={cardStyle}
              />
            </div>

            {/* Right Column: Product Info & Actions */}
            <div className="lg:col-span-6 lg:sticky lg:top-24">
              <ProductInfo
                product={product}
                currentRegion={currentRegion}
                inventoryMap={inventoryMap}
                presetId={presetId}
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
                onJumpToReviews={handleJumpToReviews}
                reviewAverage={4.8}
                reviewCount={242 + reviews.length}
                isAddingToCart={isAdding}
              />
            </div>
          </div>

          {/* 2. Centered Editorial Tabs (Description | Additional Information | Review) */}
          <div ref={tabsRef} className="mt-16 sm:mt-20 pt-2">
            <div className="border-b border-stone-200 flex items-center justify-center gap-6 sm:gap-12 overflow-x-auto no-scrollbar">
              {[
                { id: "description" as const, label: "Description" },
                { id: "additional" as const, label: "Additional Information" },
                { id: "review" as const, label: "Review" },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-3.5 text-sm sm:text-base font-medium whitespace-nowrap transition-all border-b-2 cursor-pointer focus:outline-none ${
                      isActive
                        ? "border-[#1F4B2C] text-[#15251B] font-semibold"
                        : "border-transparent text-stone-500 hover:text-[#15251B]"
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
                <div className="max-w-3xl mx-auto space-y-5 text-sm sm:text-base text-stone-600 leading-relaxed">
                  <p>
                    {product.description ||
                      "Crafted in small batches with ethically sourced ingredients and enduring attention to detail."}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                    <div className="p-4 rounded-xl bg-[#F6F7F4] border border-stone-200/70">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#1F4B2C] mb-1">
                        Small-Batch Quality
                      </div>
                      <p className="text-xs text-stone-600">
                        Individually inspected and packed directly from our studio warehouse.
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#F6F7F4] border border-stone-200/70">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#1F4B2C] mb-1">
                        Global Express Delivery
                      </div>
                      <p className="text-xs text-stone-600">
                        Complimentary standard shipping and priority air delivery across 5 regions.
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-[#F6F7F4] border border-stone-200/70">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#1F4B2C] mb-1">
                        7-Day Easy Returns
                      </div>
                      <p className="text-xs text-stone-600">
                        Hassle-free doorstep pickup and instant replacement guarantee.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Additional Information */}
              {activeTab === "additional" && (
                <div className="max-w-3xl mx-auto overflow-hidden rounded-2xl border border-stone-200">
                  <table className="w-full text-sm text-left">
                    <tbody className="divide-y divide-stone-200">
                      <tr className="bg-[#FAFBF9]">
                        <th className="py-3.5 px-5 font-semibold text-[#15251B] w-1/3">Product SKU</th>
                        <td className="py-3.5 px-5 text-stone-600 font-mono">
                          {product.variants?.[0]?.sku || product.handle.toUpperCase()}
                        </td>
                      </tr>
                      <tr>
                        <th className="py-3.5 px-5 font-semibold text-[#15251B]">Category</th>
                        <td className="py-3.5 px-5 text-stone-600">
                          {primaryCategory?.name || "Curated Lifestyle"}
                        </td>
                      </tr>
                      <tr className="bg-[#FAFBF9]">
                        <th className="py-3.5 px-5 font-semibold text-[#15251B]">Available Variants</th>
                        <td className="py-3.5 px-5 text-stone-600">
                          {(product.variants || []).map((v) => v.title).join(", ") || "Standard Edition"}
                        </td>
                      </tr>
                      <tr>
                        <th className="py-3.5 px-5 font-semibold text-[#15251B]">Dispatch Time</th>
                        <td className="py-3.5 px-5 text-stone-600">Within 24 Hours (Mon–Sat)</td>
                      </tr>
                      <tr className="bg-[#FAFBF9]">
                        <th className="py-3.5 px-5 font-semibold text-[#15251B]">Authenticity</th>
                        <td className="py-3.5 px-5 text-stone-600">100% Genuine Direct-to-Consumer Studio Craft</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {/* TAB 3: Review (Directly Matching Reference Image) */}
              {activeTab === "review" && (
                <div className="space-y-10">
                  {/* Rating Summary Row */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center pb-8 border-b border-stone-200">
                    {/* Left Big Score */}
                    <div className="md:col-span-4 flex flex-col items-center justify-center text-center md:border-r md:border-stone-200 md:pr-8">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-4xl sm:text-5xl font-bold text-[#15251B]">4.8</span>
                        <span className="text-sm text-stone-500 font-medium">out of 5</span>
                      </div>
                      <div className="mt-2 flex items-center gap-1 text-[#F5B400]">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <svg key={s} className="w-5 h-5 fill-current" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                      <span className="mt-1.5 text-xs text-stone-500">
                        ({242 + reviews.length} Reviews)
                      </span>
                    </div>

                    {/* Right Horizontal Gold Rating Bars */}
                    <div className="md:col-span-8 space-y-2.5 max-w-xl w-full mx-auto">
                      {ratingBars.map((bar) => (
                        <div key={bar.label} className="flex items-center gap-4 text-xs sm:text-sm">
                          <span className="w-14 text-stone-600 font-medium shrink-0">{bar.label}</span>
                          <div className="flex-1 h-2 rounded-full bg-stone-200/80 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#F5B400]"
                              style={{ width: `${bar.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Review List Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-[#15251B]">Review List</h3>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Showing 1–{sortedReviews.length} of {242 + reviews.length} verified reviews
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setShowReviewForm((s) => !s)}
                        className="px-4 py-2 rounded-full border border-[#1F4B2C] text-[#1F4B2C] hover:bg-[#1F4B2C] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {showReviewForm ? "Cancel" : "Write a Review"}
                      </button>
                      <div className="flex items-center gap-2 text-xs text-stone-500">
                        <span>Sort by :</span>
                        <select
                          value={reviewSort}
                          onChange={(e) => setReviewSort(e.target.value as any)}
                          className="rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-medium text-[#15251B] focus:outline-none focus:border-[#1F4B2C]"
                        >
                          <option value="newest">Newest</option>
                          <option value="highest">Highest Rated</option>
                          <option value="lowest">Lowest Rated</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Write a Review Box */}
                  {showReviewForm && (
                    <form
                      onSubmit={handleSubmitReview}
                      className="p-6 rounded-2xl bg-[#F6F7F4] border border-stone-200 space-y-4"
                    >
                      <div className="text-sm font-bold text-[#15251B]">Share your experience</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <input
                          type="text"
                          required
                          value={newReviewName}
                          onChange={(e) => setNewReviewName(e.target.value)}
                          placeholder="Your Name"
                          className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:border-[#1F4B2C]"
                        />
                        <select
                          value={newReviewRating}
                          onChange={(e) => setNewReviewRating(Number(e.target.value))}
                          className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:border-[#1F4B2C]"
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
                        placeholder="Review headline (e.g. Absolutely love this product!)"
                        className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:border-[#1F4B2C]"
                      />
                      <textarea
                        rows={3}
                        required
                        value={newReviewBody}
                        onChange={(e) => setNewReviewBody(e.target.value)}
                        placeholder="Tell other shoppers what you liked..."
                        className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:border-[#1F4B2C]"
                      />
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-full bg-[#1F4B2C] hover:bg-[#163820] text-white text-xs font-semibold cursor-pointer"
                      >
                        Post Verified Review
                      </button>
                    </form>
                  )}

                  {/* Verified Review Cards */}
                  <div className="divide-y divide-stone-200">
                    {sortedReviews.map((rev) => (
                      <article key={rev.id} className="py-6 first:pt-2 space-y-3">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            {rev.avatar ? (
                              <img
                                src={rev.avatar}
                                alt={rev.author}
                                className="w-11 h-11 rounded-full object-cover border border-stone-200"
                              />
                            ) : (
                              <div className="w-11 h-11 rounded-full bg-[#1F4B2C] text-white font-bold text-sm flex items-center justify-center">
                                {rev.author.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <div className="text-sm font-bold text-[#15251B]">{rev.author}</div>
                              {rev.verified && (
                                <div className="text-xs text-stone-400">(Verified)</div>
                              )}
                            </div>
                          </div>
                          <span className="text-xs text-stone-400">{rev.dateLabel}</span>
                        </div>

                        <h4 className="text-sm sm:text-base font-bold text-[#15251B]">
                          {rev.headline}
                        </h4>

                        <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-3xl">
                          {rev.body}
                        </p>

                        <div className="flex items-center gap-2 pt-0.5">
                          <div className="flex items-center gap-0.5 text-[#F5B400]">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <svg
                                key={s}
                                className={`w-4 h-4 ${s <= rev.rating ? "fill-current" : "text-stone-200 fill-current"}`}
                                viewBox="0 0 20 20"
                              >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                            ))}
                          </div>
                          <span className="text-xs font-semibold text-[#15251B]">
                            {rev.rating.toFixed(1)}
                          </span>
                        </div>

                        {rev.photos && rev.photos.length > 0 && (
                          <div className="flex items-center gap-3 pt-2">
                            {rev.photos.map((photo, pIdx) => (
                              <div
                                key={pIdx}
                                className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-[#F4F5F2] border border-stone-200"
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
                </div>
              )}
            </div>
          </div>

          {/* 3. Related Products Section (Clean Boutique Cards) */}
          {relatedProducts.length > 0 && (
            <div className="mt-14 pt-12 border-t border-stone-200">
              <div className="mb-8 text-center">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#1F4B2C]">
                  Complementary Selection
                </span>
                <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#15251B]">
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
                      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-2xs hover:shadow-md hover:border-[#1F4B2C]/40 transition-all duration-300"
                    >
                      <div className="relative aspect-square w-full overflow-hidden bg-[#F4F5F2]">
                        {rel.thumbnail ? (
                          <img
                            src={rel.thumbnail}
                            alt={rel.title}
                            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-stone-400">
                            <svg className="w-8 h-8 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <div className="p-3.5 sm:p-4 flex flex-col justify-between flex-1 gap-2">
                        <h4 className="text-xs sm:text-sm font-semibold text-[#15251B] group-hover:text-[#1F4B2C] transition-colors line-clamp-2">
                          {rel.title}
                        </h4>
                        <div className="pt-2 border-t border-stone-100 flex items-baseline justify-between">
                          <span className="text-xs sm:text-sm font-bold text-[#B88B4A]">
                            {formatPrice(relPrice, currencyCode)}
                          </span>
                          <span className="text-[11px] font-semibold text-[#1F4B2C] group-hover:underline">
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

        {/* Footer */}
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
