import React from "react";
import type { Metadata } from "next";
import { MerchantLoginForm } from "@/components/MerchantLoginForm";

export const dynamic = "force-dynamic";

function formatStoreTitle(slug?: string | null, passedName?: string | null): string | null {
  if (passedName && passedName.trim()) return passedName.trim();
  if (!slug || slug === "flagship") return null;
  return slug
    .split("-")
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
    .join(" ");
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ store?: string; name?: string }>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const storeName = formatStoreTitle(sp?.store, sp?.name);
  return {
    title: {
      absolute: storeName ? `${storeName} — Store Admin Login` : "Store Admin Login",
    },
  };
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ store?: string; name?: string; email?: string; from?: string; expired?: string }>;
}) {
  const sp = await searchParams;
  const storeSlug = sp?.store || null;
  const storeName = formatStoreTitle(storeSlug, sp?.name);

  return (
    <div className="min-h-screen bg-[#0B0F19] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 text-slate-200">
      <MerchantLoginForm
        storeSlug={storeSlug}
        storeName={storeName}
        emailPrefill={sp?.email || ""}
        fromPath={sp?.from || "/"}
        isExpired={sp?.expired === "true"}
      />
    </div>
  );
}
