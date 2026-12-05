import React from "react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function StoreSuspendedPage({
  searchParams,
}: {
  searchParams: Promise<{ store?: string; reason?: string }>;
}) {
  const sp = await searchParams;
  const isUnmapped = sp.reason === "unmapped";
  const storeName = sp.store || "This Storefront";

  return (
    <main className="min-h-screen bg-stone-50 flex items-center justify-center px-6 py-16">
      <div className="max-w-md w-full bg-white rounded-2xl border border-stone-200 shadow-sm p-8 text-center">
        <div className="w-12 h-12 mx-auto rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mb-5 text-xl font-semibold">
          !
        </div>
        <h1 className="text-2xl font-semibold text-stone-900 mb-3">
          {isUnmapped ? "Store Domain Not Connected" : `${storeName} is Temporarily Unavailable`}
        </h1>
        <p className="text-sm text-stone-600 leading-relaxed mb-6">
          {isUnmapped
            ? "No active merchant store is currently mapped to this custom hostname. Verify your domain settings inside the Merchant Console."
            : "This storefront has been paused by the store owner or platform administrator. Please check back shortly."}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/saas"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-stone-900 text-white text-sm font-medium hover:bg-stone-800 transition-colors"
          >
            Launch Your Own Store
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-stone-300 text-stone-700 text-sm font-medium hover:bg-stone-50 transition-colors"
          >
            Visit Flagship Store
          </Link>
        </div>
      </div>
    </main>
  );
}
