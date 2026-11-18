import { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import {
  getPublishedTheme,
  getStoreRegions,
  getStoreProducts,
  getStoreCategories,
} from "../../lib/medusa-client";
import { DEFAULT_STOREFRONT_THEME } from "../../lib/default-theme";
import { resolveActiveRegion, REGION_COOKIE_NAME } from "../../lib/region-helper";
import { Header } from "@the-ecom-buddy/ui";
import { Footer } from "@the-ecom-buddy/ui";
import { ThemeRoot } from "@the-ecom-buddy/ui";
import { ProductGrid } from "@the-ecom-buddy/ui";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const title = "Privileges & Offers | The Ecom Buddy";
  const description =
    "Exclusive patron privileges, seasonal promotions, and curated offers across our design and living catalog.";
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://the-ecom-buddy-storefront.vercel.app";
  const canonicalUrl = `${baseUrl}/offers`;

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

export default async function OffersPage() {
  const cookieStore = await cookies();
  const savedRegionId = cookieStore.get(REGION_COOKIE_NAME)?.value;

  const [theme, regions, categories] = await Promise.all([
    getPublishedTheme(),
    getStoreRegions(),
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
                <span className="text-stone-900 font-medium">Offers</span>
              </nav>

              <div className="max-w-3xl">
                <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#C28E5C] mb-2 block">
                  Patron Privileges
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-stone-950 mb-4">
                  Offers & Seasonal Benefits
                </h1>
                <p className="text-sm sm:text-base text-stone-600 leading-relaxed font-light">
                  Enjoy curated patron privileges and seasonal rewards on exceptional, everyday pieces designed to stand the test of time.
                </p>
              </div>
            </div>
          </section>

          {/* Privilege Cards */}
          <section className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Offer 1 */}
              <div className="p-6 bg-white border border-stone-200/80 rounded-xl flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded bg-[#C28E5C]/15 text-[#9E6E3E]">
                      LIMITED CODE
                    </span>
                    <span className="text-xs font-mono text-stone-400">15% OFF</span>
                  </div>
                  <h3 className="font-serif text-lg text-stone-900 mb-2">Private Archive Privilege</h3>
                  <p className="text-xs text-stone-600 font-light leading-relaxed mb-4">
                    Enjoy an exclusive 15% concession across all catalog items with cart values exceeding ₹1,999.
                  </p>
                </div>
                <div className="p-3 bg-stone-50 border border-stone-200/60 rounded-md flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-stone-800 tracking-wider">ARCHIVE15</span>
                  <span className="text-[10px] uppercase tracking-wider text-stone-400 font-medium">Apply at Checkout</span>
                </div>
              </div>

              {/* Offer 2 */}
              <div className="p-6 bg-white border border-stone-200/80 rounded-xl flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded bg-stone-100 text-stone-700">
                      FIRST ORDER
                    </span>
                    <span className="text-xs font-mono text-stone-400">10% OFF</span>
                  </div>
                  <h3 className="font-serif text-lg text-stone-900 mb-2">Welcome Patron Invitation</h3>
                  <p className="text-xs text-stone-600 font-light leading-relaxed mb-4">
                    Receive 10% complimentary savings on your debut acquisition across the entire storefront collection.
                  </p>
                </div>
                <div className="p-3 bg-stone-50 border border-stone-200/60 rounded-md flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-stone-800 tracking-wider">WELCOME10</span>
                  <span className="text-[10px] uppercase tracking-wider text-stone-400 font-medium">Auto Available</span>
                </div>
              </div>

              {/* Offer 3 */}
              <div className="p-6 bg-white border border-stone-200/80 rounded-xl flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded bg-emerald-50 text-emerald-700">
                      ALL ORDERS
                    </span>
                    <span className="text-xs font-mono text-stone-400">₹0 FEE</span>
                  </div>
                  <h3 className="font-serif text-lg text-stone-900 mb-2">Complimentary Express Transit</h3>
                  <p className="text-xs text-stone-600 font-light leading-relaxed mb-4">
                    Doorstep white-glove express transit and 7-day hassle-free doorstep returns across India with zero delivery surcharge.
                  </p>
                </div>
                <div className="p-3 bg-stone-50 border border-stone-200/60 rounded-md flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-stone-800 tracking-wider">FREESHIP</span>
                  <span className="text-[10px] uppercase tracking-wider text-emerald-600 font-medium">Automatic</span>
                </div>
              </div>
            </div>
          </section>

          {/* Curated Products Section */}
          <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-stone-200/60">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-stone-400 block mb-1">
                  Catalog
                </span>
                <h2 className="font-serif text-2xl text-stone-900">
                  Featured Eligible Editions
                </h2>
              </div>
              <Link
                href="/products"
                className="text-xs uppercase tracking-[0.16em] font-medium text-stone-600 hover:text-stone-950 transition-colors"
              >
                View Complete Directory →
              </Link>
            </div>

            <ProductGrid
              products={products}
              currentRegion={activeRegion}
            />
          </section>
        </main>

        <Footer theme={activeTheme} />
      </div>
    </ThemeRoot>
  );
}
