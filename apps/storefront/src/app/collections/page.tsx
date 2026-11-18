import { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import {
  getPublishedTheme,
  getStoreRegions,
  getStoreCollections,
  getStoreProducts,
  getStoreCategories,
} from "../../lib/medusa-client";
import { DEFAULT_STOREFRONT_THEME } from "../../lib/default-theme";
import { resolveActiveRegion, REGION_COOKIE_NAME } from "../../lib/region-helper";
import { Header } from "@the-ecom-buddy/ui";
import { Footer } from "@the-ecom-buddy/ui";
import { ThemeRoot } from "@the-ecom-buddy/ui";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const title = "Curated Collections | The Ecom Buddy";
  const description =
    "Explore our signature themed collections, seasonal capsules, and enduring editions curated for modern living.";
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://the-ecom-buddy-storefront.vercel.app";
  const canonicalUrl = `${baseUrl}/collections`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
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

export default async function CollectionsDirectoryPage() {
  const cookieStore = await cookies();
  const savedRegionId = cookieStore.get(REGION_COOKIE_NAME)?.value;

  const [theme, regions, collections, categories] = await Promise.all([
    getPublishedTheme(),
    getStoreRegions(),
    getStoreCollections(),
    getStoreCategories(),
  ]);

  const activeRegion = resolveActiveRegion(savedRegionId, regions);
  const products = await getStoreProducts(activeRegion.id, 24);
  const activeTheme = theme || DEFAULT_STOREFRONT_THEME;

  return (
    <ThemeRoot theme={activeTheme}>
      <div className="min-h-screen flex flex-col bg-[#FAF9F5] text-stone-900">
        <Header
          theme={activeTheme}
          regions={regions}
          currentRegion={activeRegion}
          cartItemCount={0}
        />

        <main className="flex-1">
          {/* Editorial Header */}
          <section className="border-b border-stone-200/80 bg-white py-12 sm:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {/* Breadcrumb */}
              <nav className="flex items-center gap-2 text-xs text-stone-400 mb-6 uppercase tracking-[0.16em]">
                <Link href="/" className="hover:text-stone-900 transition-colors">
                  Home
                </Link>
                <span>/</span>
                <span className="text-stone-900 font-medium">Collections</span>
              </nav>

              <div className="max-w-3xl">
                <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#C28E5C] mb-2 block">
                  Curated Portfolios
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-stone-950 mb-4">
                  Signature Collections
                </h1>
                <p className="text-sm sm:text-base text-stone-600 leading-relaxed font-light">
                  Explore editions thoughtfully arranged by aesthetic, utility, and craft. Each capsule is curated with a shared commitment to timeless design and enduring quality.
                </p>
              </div>
            </div>
          </section>

          {/* Collections Grid */}
          <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {collections.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {collections.map((col, idx) => (
                  <Link
                    key={col.id}
                    href={`/collections/${col.handle}`}
                    className="group flex flex-col bg-white border border-stone-200/80 rounded-xl overflow-hidden shadow-sm hover:shadow-md hover:border-stone-400 transition-all duration-300"
                  >
                    <div className="h-48 sm:h-56 bg-stone-100 flex items-center justify-center p-6 relative overflow-hidden">
                      <div className="absolute inset-0 bg-stone-900/5 group-hover:bg-transparent transition-colors" />
                      <div className="relative text-center z-10">
                        <span className="text-[10px] tracking-[0.24em] font-medium text-stone-400 uppercase block mb-1">
                          Edition 0{idx + 1}
                        </span>
                        <h2 className="font-serif text-2xl font-normal text-stone-900 group-hover:text-[#C28E5C] transition-colors">
                          {col.title}
                        </h2>
                      </div>
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <p className="text-xs sm:text-sm text-stone-500 line-clamp-2 mb-4 font-light">
                        {col.description || "Curated assortment curated specifically for the discerning home."}
                      </p>
                      <div className="flex items-center justify-between text-xs font-medium tracking-[0.16em] uppercase text-stone-900 group-hover:text-[#C28E5C] transition-colors pt-4 border-t border-stone-100">
                        <span>Explore Collection</span>
                        <span className="text-lg leading-none transition-transform group-hover:translate-x-1">→</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="py-20 text-center max-w-md mx-auto">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-stone-100 flex items-center justify-center text-stone-400">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <h2 className="font-serif text-xl text-stone-900 mb-2">Collections Archive Updating</h2>
                <p className="text-xs text-stone-500 font-light mb-6">
                  Our curators are currently preparing new seasonal capsules. Check back shortly or browse our general directory.
                </p>
                <Link
                  href="/products"
                  className="inline-flex items-center justify-center px-6 py-2.5 text-xs uppercase tracking-[0.18em] font-medium rounded-md bg-stone-900 text-white hover:bg-stone-800 transition-colors"
                >
                  Browse All Products
                </Link>
              </div>
            )}
          </section>
        </main>

        <Footer theme={activeTheme} />
      </div>
    </ThemeRoot>
  );
}

