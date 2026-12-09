"use client";

import React from "react";

export default function MerchantError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-16 bg-slate-950 text-slate-100">
      <div className="max-w-md w-full rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center space-y-4 shadow-xl">
        <span className="inline-block px-3 py-1 rounded-full bg-slate-800 text-xs font-semibold text-emerald-400">
          Workspace Recovery
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-white">Unable to load view</h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          {error?.message || "A temporary issue interrupted the Merchant Console. Try reloading."}
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
          >
            Retry View
          </button>
          <a
            href="/"
            className="px-5 py-2.5 rounded-lg border border-slate-700 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
          >
            Dashboard Home
          </a>
        </div>
      </div>
    </main>
  );
}
