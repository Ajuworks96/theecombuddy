"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";

interface ProductOption {
  id: string;
  title: string;
  handle: string;
  thumbnail?: string | null;
}

interface ReviewItem {
  id: string;
  product_id: string;
  product_handle?: string | null;
  product_title?: string | null;
  author_name: string;
  author_email?: string | null;
  rating: number;
  headline: string;
  body: string;
  photos: string[];
  is_verified: boolean;
  status: "published" | "pending" | "hidden";
  created_at: string;
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [filterProductId, setFilterProductId] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Add Review Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [rating, setRating] = useState(5);
  const [headline, setHeadline] = useState("");
  const [body, setBody] = useState("");
  const [photoUrlsText, setPhotoUrlsText] = useState("");
  const [isVerified, setIsVerified] = useState(true);
  const [status, setStatus] = useState<"published" | "pending" | "hidden">("published");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [revRes, prodRes] = await Promise.all([
        fetch("/api/reviews", { cache: "no-store" }),
        fetch("/api/products?limit=100", { cache: "no-store" }),
      ]);

      if (!revRes.ok) {
        const errJson = await revRes.json().catch(() => ({}));
        throw new Error(errJson.message || errJson.error || "Failed to load reviews");
      }

      const revJson = await revRes.json();
      setReviews(Array.isArray(revJson.reviews) ? revJson.reviews : []);

      if (prodRes.ok) {
        const prodJson = await prodRes.json();
        const prods: ProductOption[] = Array.isArray(prodJson.products) ? prodJson.products : [];
        setProducts(prods);
        if (prods.length > 0 && !selectedProductId) {
          setSelectedProductId(prods[0].id);
        }
      }
    } catch (err: any) {
      setError(err?.message || "Failed to fetch reviews");
    } finally {
      setLoading(false);
    }
  }, [selectedProductId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const productLookup = useMemo(() => {
    const map: Record<string, ProductOption> = {};
    for (const p of products) map[p.id] = p;
    return map;
  }, [products]);

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      if (filterProductId && r.product_id !== filterProductId) return false;
      if (filterStatus !== "all" && r.status !== filterStatus) return false;
      return true;
    });
  }, [reviews, filterProductId, filterStatus]);

  const stats = useMemo(() => {
    const total = reviews.length;
    const published = reviews.filter((r) => r.status === "published").length;
    const hiddenOrPending = total - published;
    const avg =
      total > 0
        ? (reviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0) / total).toFixed(1)
        : "0.0";
    return { total, published, hiddenOrPending, avg };
  }, [reviews]);

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId || !authorName.trim() || !headline.trim() || !body.trim()) return;

    setSubmitting(true);
    setError(null);
    try {
      const targetProd = productLookup[selectedProductId];
      const photos = photoUrlsText
        .split(/[\n,]+/)
        .map((s) => s.trim())
        .filter((s) => /^https?:\/\//i.test(s) || s.startsWith("/"));

      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: selectedProductId,
          product_handle: targetProd?.handle || null,
          product_title: targetProd?.title || null,
          author_name: authorName.trim(),
          author_email: authorEmail.trim() || null,
          rating,
          headline: headline.trim(),
          body: body.trim(),
          photos,
          is_verified: isVerified,
          status,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || data.error || "Failed to create review");
      }

      if (data.review) {
        setReviews((prev) => [data.review, ...prev]);
      } else {
        await loadData();
      }

      setAuthorName("");
      setAuthorEmail("");
      setRating(5);
      setHeadline("");
      setBody("");
      setPhotoUrlsText("");
      setIsVerified(true);
      setStatus("published");
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err?.message || "Failed to save review");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (rev: ReviewItem) => {
    const nextStatus = rev.status === "published" ? "hidden" : "published";
    try {
      const res = await fetch(`/api/reviews/${encodeURIComponent(rev.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setReviews((prev) =>
          prev.map((item) => (item.id === rev.id ? { ...item, status: nextStatus } : item))
        );
      }
    } catch {}
  };

  const handleToggleVerified = async (rev: ReviewItem) => {
    const nextVerified = !rev.is_verified;
    try {
      const res = await fetch(`/api/reviews/${encodeURIComponent(rev.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_verified: nextVerified }),
      });
      if (res.ok) {
        setReviews((prev) =>
          prev.map((item) =>
            item.id === rev.id ? { ...item, is_verified: nextVerified } : item
          )
        );
      }
    } catch {}
  };

  const handleDeleteReview = async (id: string) => {
    if (!window.confirm("Delete this review permanently from the storefront?")) return;
    try {
      const res = await fetch(`/api/reviews/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setReviews((prev) => prev.filter((item) => item.id !== id));
      }
    } catch {}
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Customer Reviews &amp; Ratings
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Add, verify, moderate, and publish genuine product reviews synced live to your storefront.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
        >
          <span>+ Add Review</span>
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Total Reviews
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{stats.total}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Published Live
          </div>
          <div className="mt-1 text-2xl font-bold text-emerald-600">{stats.published}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Hidden / Pending
          </div>
          <div className="mt-1 text-2xl font-bold text-amber-600">{stats.hiddenOrPending}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Average Rating
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900 flex items-center gap-1.5">
            <span>{stats.avg}</span>
            <span className="text-amber-400 text-lg">★</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {["all", "published", "pending", "hidden"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                filterStatus === st
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-slate-500">Product:</label>
          <select
            value={filterProductId}
            onChange={(e) => setFilterProductId(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
          >
            <option value="">All Products</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Reviews List */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">
            Loading genuine reviews from Hostinger VPS database...
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="text-sm font-semibold text-slate-700">No reviews found yet</div>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Add your first genuine customer review from here, or wait for shoppers to submit reviews directly on your product pages.
            </p>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="mt-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
            >
              + Add First Review
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredReviews.map((rev) => {
              const prod = productLookup[rev.product_id];
              const prodTitle = rev.product_title || prod?.title || rev.product_id;
              return (
                <div
                  key={rev.id}
                  className="p-5 flex flex-col md:flex-row md:items-start justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                >
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{rev.author_name}</span>
                      {rev.is_verified && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                          Verified Buyer
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                          rev.status === "published"
                            ? "bg-blue-50 text-blue-700 border border-blue-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {rev.status}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        • {new Date(rev.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center text-amber-400 text-sm">
                        {"★".repeat(rev.rating)}
                        <span className="text-slate-200">{"★".repeat(5 - rev.rating)}</span>
                      </div>
                      <span className="text-xs font-semibold text-slate-500">
                        Product: <span className="text-slate-800">{prodTitle}</span>
                      </span>
                    </div>

                    <div className="text-sm font-semibold text-slate-900">{rev.headline}</div>
                    <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">{rev.body}</p>

                    {rev.photos && rev.photos.length > 0 && (
                      <div className="flex items-center gap-2 pt-1">
                        {rev.photos.map((url, idx) => (
                          <img
                            key={idx}
                            src={url}
                            alt="Review photo"
                            className="w-12 h-12 rounded-lg object-cover border border-slate-200"
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Moderation Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleVerified(rev)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[11px] font-semibold text-slate-700 cursor-pointer"
                    >
                      {rev.is_verified ? "Unverify" : "Mark Verified"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(rev)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                        rev.status === "published"
                          ? "bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100"
                          : "bg-emerald-600 text-white hover:bg-emerald-700"
                      }`}
                    >
                      {rev.status === "published" ? "Hide" : "Publish"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(rev.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 text-[11px] font-semibold cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Genuine Review Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Add Genuine Product Review</h2>
                <p className="text-[11px] text-slate-500">
                  Saves directly to PostgreSQL and updates the product page immediately.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-lg font-bold px-2 cursor-pointer"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateReview} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Product *
                </label>
                <select
                  required
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                >
                  <option value="">Choose a product...</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="e.g. Ananya Nair"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Customer Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={authorEmail}
                    onChange={(e) => setAuthorEmail(e.target.value)}
                    placeholder="customer@example.com"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Star Rating *
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`w-9 h-9 rounded-lg border text-lg flex items-center justify-center transition-colors cursor-pointer ${
                        star <= rating
                          ? "bg-amber-50 border-amber-300 text-amber-400"
                          : "bg-white border-slate-200 text-slate-300"
                      }`}
                    >
                      ★
                    </button>
                  ))}
                  <span className="text-xs font-semibold text-slate-600 ml-1">
                    {rating}.0 / 5.0
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Review Headline *
                </label>
                <input
                  type="text"
                  required
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Truly authentic quality & fast delivery"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Review Comment *
                </label>
                <textarea
                  rows={3}
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write the genuine customer feedback..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Review Photo URLs (Optional — one per line or comma separated)
                </label>
                <textarea
                  rows={2}
                  value={photoUrlsText}
                  onChange={(e) => setPhotoUrlsText(e.target.value)}
                  placeholder="https://example.com/photo1.jpg"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isVerified}
                    onChange={(e) => setIsVerified(e.target.checked)}
                    className="rounded text-blue-600"
                  />
                  <span>Mark as Verified Purchase</span>
                </label>

                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700"
                >
                  <option value="published">Publish Immediately</option>
                  <option value="pending">Save as Pending</option>
                  <option value="hidden">Save as Hidden</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Saving..." : "Save & Publish Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

