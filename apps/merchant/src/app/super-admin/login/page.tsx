"use client";

import React, { useState, Suspense } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LockIcon, UserIcon, AlertCircleIcon } from "@/components/icons";

function SuperAdminLoginInner() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

      router.push("/super-admin");
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Invalid Super Admin credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-6">
      <div className="text-center space-y-2">
        <span className="inline-block px-3 py-1 rounded-full bg-violet-950 border border-violet-700/70 text-[10px] font-bold uppercase tracking-widest text-violet-300">
          Platform Operations Only
        </span>
        <h2 className="text-xl font-bold tracking-tight text-white">
          TheEcomBuddy Super Admin
        </h2>
        <p className="text-xs text-slate-400">
          Manage all provisioned merchant stores, SaaS billing plans &amp; flagship infrastructure
        </p>
      </div>

      <div className="bg-[#111726] py-8 px-6 shadow-2xl rounded-2xl border border-slate-800 sm:px-10">
        {error && (
          <div className="mb-5 p-3 rounded-xl bg-rose-950/60 border border-rose-800/60 flex items-start gap-2.5 text-xs text-rose-300">
            <AlertCircleIcon size={16} className="text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="sa-email"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Super Admin Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <UserIcon size={16} />
              </div>
              <input
                id="sa-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@theecombuddy.com"
                className="block w-full pl-9 pr-3 py-2 text-xs text-white bg-slate-900/80 border border-slate-700/80 rounded-lg placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="sa-password"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <LockIcon size={16} />
              </div>
              <input
                id="sa-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••••••"
                className="block w-full pl-9 pr-3 py-2 text-xs text-white bg-slate-900/80 border border-slate-700/80 rounded-lg placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2.5 px-4 rounded-lg shadow-sm text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-colors disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign in to Super Admin"}
            </button>
          </div>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-800/80 text-[11px] text-slate-400 text-center">
          Store Owner looking for your store dashboard?{" "}
          <Link href="/login" className="text-blue-400 hover:text-blue-300 font-semibold hover:underline">
            Go to Store Login &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SuperAdminLoginPage() {
  return (
    <div className="min-h-screen bg-[#0B0F19] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 text-slate-200">
      <Suspense fallback={<div className="text-center text-slate-500 text-xs">Loading Super Admin portal...</div>}>
        <SuperAdminLoginInner />
      </Suspense>
    </div>
  );
}
