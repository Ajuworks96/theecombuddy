import React from "react";
import { cookies } from "next/headers";
import {
  getPublishedTheme,
  getStoreRegions,
  getStoreCategories,
  getStoreProducts,
} from "@/lib/medusa-client";
import { DEFAULT_STOREFRONT_THEME } from "@/lib/default-theme";
import { StorefrontClient } from "@/components/StorefrontClient";
import { resolveActiveRegion, REGION_COOKIE_NAME } from "@/lib/region-helper";
import type { PublicPublishedTheme } from "@the-ecom-buddy/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const cookieStore = await cookies();
  const savedRegionId = cookieStore.get(REGION_COOKIE_NAME)?.value;

  const [theme, regions, categories] = await Promise.all([
    getPublishedTheme(),
    getStoreRegions(),
    getStoreCategories(),
  ]);

  // Resolve user-selected region or default to India (INR)
  const activeRegion = resolveActiveRegion(savedRegionId, regions);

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
