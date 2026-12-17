import { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPublishedTheme,
  getStoreRegions,
  getStoreCollections,
  getCollectionByHandle,
  getProductsByCollection,
} from "../../../lib/medusa-client";
import { DEFAULT_STOREFRONT_THEME } from "../../../lib/default-theme";
import { getServerActiveRegion } from "../../../lib/server-region";
import { getServerTenantContext } from "../../../lib/server-tenant";
import { ListingPageLayout } from "@the-ecom-buddy/ui";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ handle: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const [{ handle }, { storeName }] = await Promise.all([params, getServerTenantContext()]);
  const collection = await getCollectionByHandle(handle);

  if (!collection) {
    return {
      title: `Collection Not Found | ${storeName}`,
      description: "The requested curated collection could not be located.",
    };
  }

  const title = `${collection.title} | ${storeName}`;
  const description =
    collection.description ||
    `Discover curated ${collection.title} products handpicked for quality and value at ${storeName}.`;

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const canonicalUrl = `${baseUrl}/collections/${handle}`;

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
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function CollectionPage({ params }: PageProps) {
  const { handle } = await params;

  // 1. Fetch collection
  const collection = await getCollectionByHandle(handle);
  if (!collection) {
    notFound();
  }

  // 2. Fetch regions, collections and theme
  const [regions, collections, theme] = await Promise.all([
    getStoreRegions(),
    getStoreCollections(),
    getPublishedTheme(),
  ]);

  const activeRegion = await getServerActiveRegion(regions);

  // 3. Fetch products in collection with regional currency prices
  const { products } = await getProductsByCollection(
    collection.id,
    activeRegion?.id,
    100
  );

  const activeTheme = theme || DEFAULT_STOREFRONT_THEME;

  // Sibling collection navigation pills
  const collectionPills = collections.map((col) => ({
    label: col.title,
    href: `/collections/${col.handle}`,
    isActive: col.handle === collection.handle,
  }));

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Collections", href: "/collections" },
    { label: collection.title },
  ];

  return (
    <ListingPageLayout
      theme={activeTheme}
      title={collection.title}
      subtitle="Curated Showcase"
      description={collection.description || `Handpicked items from our ${collection.title} catalog showcase.`}
      breadcrumbs={breadcrumbs}
      products={products}
      regions={regions}
      currentRegion={activeRegion}
      categoryPills={collectionPills}
    />
  );
}
