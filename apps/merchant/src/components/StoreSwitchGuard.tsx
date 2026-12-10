"use client";

import React, { useState } from "react";
import Link from "next/link";

export function StoreSwitchGuard({
  currentStoreName,
  currentSlug,
  requestedSlug,
  requestedStoreName,
}: {
  currentStoreName: string;
  currentSlug: string;
  requestedSlug: string;
  requestedStoreName: string;
}) {
  const [busy, setBusy] = useState(false);

  const handleSwitch = async () => {
    setBusy(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.href = `/login?store=${encodeURIComponent(requestedSlug)}&name=${encodeURIComponent(
        requestedStoreName
      )}`;
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-12 bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-5">
      <div className="space-y-1.5">
        <span className="inline-block px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold uppercase tracking-wider">
          Different Store Session Active
        </span>
        <h2 className="text-xl font-bold text-slate-900">
          Switch to {requestedStoreName} Admin?
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          You are currently signed in to <strong>{currentStoreName}</strong> (<code>/{currentSlug}</code>). To open{" "}
          <strong>{requestedStoreName}</strong>&apos;s own admin panel safely without mixing stores, sign out and sign in with{" "}
          <strong>{requestedStoreName}</strong>&apos;s store owner account.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 pt-1">
        <button
          type="button"
          disabled={busy}
          onClick={handleSwitch}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors disabled:opacity-60"
        >
          {busy ? "Signing out..." : `Sign In to ${requestedStoreName} Admin`}
        </button>
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors"
        >
          Stay in {currentStoreName}
        </Link>
      </div>
    </div>
  );
}
