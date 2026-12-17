import { Metadata } from "next";
import Link from "next/link";
import {
  getPublishedTheme,
  getStoreRegions,
  getStoreProducts,
  getStoreCategories,
} from "../../lib/medusa-client";
import { DEFAULT_STOREFRONT_THEME } from "../../lib/default-theme";
import { getServerActiveRegion } from "../../lib/server-region";
import { getServerTenantContext } from "../../lib/server-tenant";
import { Header } from "@the-ecom-buddy/ui";
import { Footer } from "@the-ecom-buddy/ui";
import { ThemeRoot } from "@the-ecom-buddy/ui";
import { ProductGrid } from "@the-ecom-buddy/ui";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { storeName } = await getServerTenantContext();
  const title = `Privileges & Offers | ${storeName}`;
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
  const [theme, regions, categories] = await Promise.all([
    getPublishedTheme(),
    getStoreRegions(),
    getStoreCategories(),
  ]);

  const activeRegion = await getServerActiveRegion(regions);
  const products = await getStoreProducts(activeRegion.id, 24);
  const activeTheme = theme || DEFAULT_STOREFRONT_THEME;

  return (
    <ThemeRoot theme={activeTheme}>
      <div className="min-h-screen flex flex-col bg-[var(--surface-base)] text-[var(--text-primary)]">
        <Header
          theme={activeTheme}
          regions={regions}
          currentRegion={activeRegion}
          cartItemCount={0}
        />

        <main className="flex-1">
          {/* Editorial Header */}
          <section className="border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)] py-12 sm:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {/* Breadcrumb */}
              <nav className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-6 uppercase tracking-[0.16em]">
                <Link href="/" className="hover:text-[var(--text-primary)] transition-colors">
                  Home
                </Link>
                <span>/</span>
                <span className="text-[var(--text-primary)] font-medium">Offers</span>
              </nav>

              <div className="max-w-3xl">
                <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[var(--brand-primary)] mb-2 block">
                  Patron Privileges
                </span>
                <h1 className="font-[var(--font-display)] text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-[var(--text-primary)] mb-4">
                  Offers &amp; Seasonal Benefits
                </h1>
                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed font-light">
                  Enjoy curated patron privileges and seasonal rewards on exceptional, everyday pieces designed to stand the test of time.
                </p>
              </div>
            </div>
          </section>

          {/* Privilege Cards */}
          <section className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Offer 1 */}
              <div className="p-6 bg-[var(--surface-subtle)] border border-[var(--border-subtle)] rounded-xl flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded bg-[var(--brand-primary)]/15 text-[var(--brand-primary)]">
                      LIMITED CODE
                    </span>
                    <span className="text-xs font-price font-bold tabular-nums text-[var(--text-secondary)]">15% OFF</span>
                  </div>
                  <h3 className="font-[var(--font-display)] text-lg text-[var(--text-primary)] mb-2">Private Archive Privilege</h3>
                  <p className="text-xs text-[var(--text-secondary)] font-light leading-relaxed mb-4">
                    Enjoy an exclusive 15% concession across all catalog items with cart values exceeding ₹1,999.
                  </p>
                </div>
                <div className="p-3 bg-[var(--surface-base)] border border-[var(--border-subtle)] rounded-md flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[var(--text-primary)] tracking-wider">ARCHIVE15</span>
                  <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-medium">Apply at Checkout</span>
                </div>
              </div>

              {/* Offer 2 */}
              <div className="p-6 bg-[var(--surface-subtle)] border border-[var(--border-subtle)] rounded-xl flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded bg-[var(--surface-muted)] text-[var(--text-primary)]">
                      FIRST ORDER
                    </span>
                    <span className="text-xs font-price font-bold tabular-nums text-[var(--text-secondary)]">10% OFF</span>
                  </div>
                  <h3 className="font-[var(--font-display)] text-lg text-[var(--text-primary)] mb-2">Welcome Patron Invitation</h3>
                  <p className="text-xs text-[var(--text-secondary)] font-light leading-relaxed mb-4">
                    Receive 10% complimentary savings on your debut acquisition across the entire storefront collection.
                  </p>
                </div>
                <div className="p-3 bg-[var(--surface-base)] border border-[var(--border-subtle)] rounded-md flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[var(--text-primary)] tracking-wider">WELCOME10</span>
                  <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-medium">Auto Available</span>
                </div>
              </div>

              {/* Offer 3 */}
              <div className="p-6 bg-[var(--surface-subtle)] border border-[var(--border-subtle)] rounded-xl flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded bg-emerald-500/15 text-emerald-500">
                      ALL ORDERS
                    </span>
                    <span className="text-xs font-price font-bold tabular-nums text-[var(--text-secondary)]">₹0 FEE</span>
                  </div>
                  <h3 className="font-[var(--font-display)] text-lg text-[var(--text-primary)] mb-2">Complimentary Express Transit</h3>
                  <p className="text-xs text-[var(--text-secondary)] font-light leading-relaxed mb-4">
                    Doorstep white-glove express transit and 7-day hassle-free doorstep returns across India with zero delivery surcharge.
                  </p>
                </div>
                <div className="p-3 bg-[var(--surface-base)] border border-[var(--border-subtle)] rounded-md flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[var(--text-primary)] tracking-wider">FREESHIP</span>
                  <span className="text-[10px] uppercase tracking-wider text-emerald-500 font-medium">Automatic</span>
                </div>
              </div>
            </div>
          </section>

          {/* Curated Products Section */}
          <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[var(--border-subtle)]">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[var(--text-muted)] block mb-1">
                  Catalog
                </span>
                <h2 className="font-[var(--font-display)] text-2xl text-[var(--text-primary)]">
                  Featured Eligible Editions
                </h2>
              </div>
              <Link
                href="/products"
                className="text-xs uppercase tracking-[0.16em] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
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
