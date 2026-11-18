import React from "react";
import {
  getPublishedTheme,
  getStoreRegions,
  getStoreCategories,
  getStoreProducts,
} from "@/lib/medusa-client";
import { DEFAULT_STOREFRONT_THEME } from "@/lib/default-theme";
import { StorefrontClient } from "@/components/StorefrontClient";
import { getServerActiveRegion } from "@/lib/server-region";
import type { PublicPublishedTheme } from "@the-ecom-buddy/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [theme, regions, categories] = await Promise.all([
    getPublishedTheme(),
    getStoreRegions(),
    getStoreCategories(),
  ]);

  // Resolve user-selected region, automatic Geo-IP country, or default to India (INR)
  const activeRegion = await getServerActiveRegion(regions);

  // Fetch initial products for the active region with exact currency conversion
  const initialProducts = await getStoreProducts(activeRegion.id, 24);

  // Fallback theme in case no custom merchant theme was published yet
  const effectiveTheme: PublicPublishedTheme = theme || DEFAULT_STOREFRONT_THEME;

  return (
    <StorefrontClient
      theme={effectiveTheme}
      initialProducts={initialProducts}
      categories={categories}
      regions={regions}
      initialRegion={activeRegion}
    />
  );
}
