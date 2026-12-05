"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLinkIcon, RefreshIcon } from "./icons";
import { merchantConfig } from "../config/merchant.config";

interface HeaderProps {
  title?: string;
  storeName?: string;
  storefrontSlug?: string | null;
  planId?: string | null;
}

const pageTitles: Record<string, string> = {
  "/": "Overview & Business Pulse",
  "/products": "Catalog & Product Matrix",
  "/categories": "Taxonomy & Categories",
  "/collections": "Curated Collections",
  "/inventory": "Stock & Inventory Control",
  "/orders": "Orders & Fulfillment",
  "/customers": "Customer Directory",
  "/discounts": "Promotions & Discounts",
  "/global-selling": "International Markets & Multi-Currency",
  "/appearance": "Storefront Theme & Layout",
  "/analytics": "Revenue & Traffic Analytics",
  "/billing": "Billing, Plans & Custom Domains",
  "/super-admin": "SaaS Super Admin Control Center",
  "/settings": "Platform & White-Label Settings",
};

export function Header({
  title,
  storeName = "The Ecom Buddy",
  storefrontSlug,
  planId,
}: HeaderProps) {
  const pathname = usePathname();
  const currentTitle = title || pageTitles[pathname] || "Merchant Console";
  const baseStoreUrl = (
    process.env.NEXT_PUBLIC_STOREFRONT_URL ||
    "https://the-ecom-buddy-storefront.vercel.app"
  ).replace(/\/$/, "");
  const storefrontUrl =
    storefrontSlug && storefrontSlug !== "flagship"
      ? `${baseStoreUrl}/s/${storefrontSlug}`
      : baseStoreUrl;

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0 sticky top-0 z-10 shadow-2xs">
      {/* Title & Context */}
      <div className="flex items-center gap-3">
        <h1 className="text-base font-bold text-slate-900 tracking-tight">
          {currentTitle}
        </h1>
        {planId && (
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
            {storeName} &bull; {planId}
          </span>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* View Storefront Link */}
        <a
          href={storefrontUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-2xs"
        >
          <span>View Storefront</span>
          <ExternalLinkIcon size={13} className="text-slate-400" />
        </a>
      </div>
    </header>
  );
}

