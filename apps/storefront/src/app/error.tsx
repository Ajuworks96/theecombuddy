"use client";

import React from "react";

export default function StorefrontError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-16 bg-white text-neutral-950">
      <div className="max-w-md w-full rounded-2xl border border-neutral-200 p-8 text-center space-y-4 shadow-sm">
        <span className="inline-block px-3 py-1 rounded-full bg-neutral-100 text-xs font-semibold text-neutral-700">
          Temporary Issue
        </span>
        <h1 className="text-2xl font-bold tracking-tight">Something interrupted this page</h1>
        <p className="text-sm text-neutral-600 leading-relaxed">
          {error?.message || "We could not load this storefront view right now. Please try again."}
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-lg bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 transition-colors"
          >
            Try Again
          </button>
          <a
            href="/"
            className="px-5 py-2.5 rounded-lg border border-neutral-300 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 transition-colors"
          >
            Store Home
          </a>
        </div>
      </div>
    </main>
  );
}
