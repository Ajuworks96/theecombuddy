"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { merchantConfig } from "@/config/merchant.config";
import { LockIcon, UserIcon, AlertCircleIcon } from "@/components/icons";

function formatStoreTitle(slug?: string | null, passedName?: string | null): string | null {
  if (passedName && passedName.trim()) return passedName.trim();
  if (!slug || slug === "flagship") return null;
  return slug
    .split("-")
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
    .join(" ");
}

function MerchantLoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from") || "/";
  const storeSlug = searchParams.get("store");
  const storeName = formatStoreTitle(storeSlug, searchParams.get("name"));
  const emailPrefill = searchParams.get("email") || "";
  const isExpired = searchParams.get("expired") === "true";

  const [email, setEmail] = useState(emailPrefill);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const storefrontBase = (
    process.env.NEXT_PUBLIC_STOREFRONT_URL || "https://the-ecom-buddy-storefront.vercel.app"
  ).replace(/\/$/, "");

  const displayBrand = storeName || "Store Admin Portal";
  const monogram = (storeName || merchantConfig.shortName)
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed");
      }

      const target = from && from.startsWith("/") ? from : "/";
      router.push(target === "/store/" + storeSlug ? "/" : target);
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Invalid store credentials. Please check email and password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-7">
      <div>
        <div className="flex justify-center">
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-900/40">
            {monogram}
          </div>
        </div>

        <h2 className="mt-5 text-center text-xl font-bold tracking-tight text-white">
          {displayBrand}
        </h2>
        <p className="mt-1 text-center text-xs text-slate-400">
          {storeSlug
            ? `Sign in to manage ${displayBrand} products, theme CMS & orders`
            : "Sign in with your store owner credentials to manage your store"}
        </p>
        {storeSlug && (
          <div className="mt-2.5 flex justify-center">
            <span className="px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-[11px] font-mono text-blue-300">
              /s/{storeSlug}/admin
            </span>
          </div>
        )}
      </div>

      <div className="bg-[#111726] py-8 px-6 shadow-2xl rounded-2xl border border-slate-800 sm:px-10">
        {isExpired && !error && (
          <div className="mb-5 p-3 rounded-xl bg-amber-950/60 border border-amber-800/60 flex items-start gap-2.5 text-xs text-amber-300">
            <AlertCircleIcon size={16} className="text-amber-400 shrink-0 mt-0.5" />
            <span>Your session has expired. Please sign in again with your password.</span>
          </div>
        )}

        {error && (
          <div className="mb-5 p-3 rounded-xl bg-rose-950/60 border border-rose-800/60 flex items-start gap-2.5 text-xs text-rose-300">
            <AlertCircleIcon size={16} className="text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Store Owner Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <UserIcon size={16} />
              </div>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="founder@yourbrand.com"
                className="block w-full pl-9 pr-3 py-2 text-xs text-white bg-slate-900/80 border border-slate-700/80 rounded-lg placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <LockIcon size={16} />
              </div>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••••••"
                className="block w-full pl-9 pr-3 py-2 text-xs text-white bg-slate-900/80 border border-slate-700/80 rounded-lg placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-slate-900 transition-colors disabled:opacity-50"
            >
              {loading ? "Signing in..." : storeName ? `Open ${storeName} Admin` : "Sign in to Store Admin"}
            </button>
          </div>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-800/80 text-[11px] text-slate-400 text-center space-y-2">
          {storeSlug ? (
            <div>
              <a
                href={`${storefrontBase}/s/${storeSlug}`}
                target="_blank"
                rel="noreferrer"
                className="text-blue-400 hover:text-blue-300 font-semibold hover:underline"
              >
                Visit {displayBrand} Storefront &rarr;
              </a>
            </div>
          ) : (
            <div>
              Don&apos;t have a store yet?{" "}
              <a
                href={`${storefrontBase}/saas`}
                target="_blank"
                rel="noreferrer"
                className="text-blue-400 hover:text-blue-300 font-semibold hover:underline"
              >
                Build your store in 60 seconds &rarr;
              </a>
            </div>
          )}
          <div className="flex items-center justify-center gap-3 text-slate-500">
            <span>Isolated Store Session</span>
            <span>&bull;</span>
            <Link href="/super-admin/login" className="text-slate-400 hover:text-slate-200 hover:underline">
              Platform Super Admin
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#0B0F19] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 text-slate-200">
      <Suspense fallback={<div className="text-center text-slate-500 text-xs">Loading store portal...</div>}>
        <MerchantLoginInner />
      </Suspense>
    </div>
  );
}
