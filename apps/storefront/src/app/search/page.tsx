import { Metadata } from "next";
import {
  getPublishedTheme,
  getStoreRegions,
  getStoreCategories,
  searchStoreProducts,
} from "../../lib/medusa-client";
import { DEFAULT_STOREFRONT_THEME } from "../../lib/default-theme";
import { getServerActiveRegion } from "../../lib/server-region";
import { getServerTenantContext } from "../../lib/server-tenant";
import { ListingPageLayout } from "@the-ecom-buddy/ui";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ q?: string }>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { q } = await searchParams;
  const query = q?.trim() || "";

  const { storeName } = await getServerTenantContext();
  const title = query ? `Search: "${query}" | ${storeName}` : `Search Catalog | ${storeName}`;
  const description = query
    ? `Explore search results for "${query}" across our catalog at ${storeName}.`
    : "Search across curated lifestyle, electronics, apparel, and home essentials.";

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const canonicalUrl = query
    ? `${baseUrl}/search?q=${encodeURIComponent(query)}`
    : `${baseUrl}/search`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "website",
    },
  };
}

export default async function SearchPage({ searchParams }: PageProps) {
  const { q } = await searchParams;
  const query = q?.trim() || "";

  // 1. Fetch store regions, categories, and theme
  const [regions, categories, theme] = await Promise.all([
    getStoreRegions(),
    getStoreCategories(),
    getPublishedTheme(),
  ]);

  const activeRegion = await getServerActiveRegion(regions);

  // 2. Perform search if query provided
  let products: any[] = [];
  let count = 0;

  if (query) {
    const searchRes = await searchStoreProducts(query, activeRegion?.id, 100);
    products = searchRes.products;
    count = searchRes.count;
  }

  const activeTheme = theme || DEFAULT_STOREFRONT_THEME;

  // Category shortcut suggestion pills
  const categoryPills = categories.slice(0, 6).map((c) => ({
    label: c.name,
    href: `/categories/${c.handle}`,
    isActive: false,
  }));

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Search Results" },
    ...(query ? [{ label: `"${query}"` }] : []),
  ];

  const title = query ? `Search: "${query}"` : "Product Catalog Search";
  const subtitle = query ? `Results for keyword query` : "Discover by title or keyword";
  const description = query
    ? `Found ${count} ${count === 1 ? "catalog item" : "catalog items"} matching your query.`
    : "Enter keywords above or browse our curated category departments below.";

  return (
    <ListingPageLayout
      theme={activeTheme}
      title={title}
      subtitle={subtitle}
      description={description}
      breadcrumbs={breadcrumbs}
      products={products}
      categories={categories}
      regions={regions}
      currentRegion={activeRegion}
      categoryPills={categoryPills}
      initialQuery={query}
      isSearchPage={true}
    />
  );
}
