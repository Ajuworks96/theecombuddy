import type { StoreRegion } from "@the-ecom-buddy/ui";

export const DEFAULT_INDIA_REGION_ID = "reg_01M7PQ9Z63MR5C4NTD2DDTB4AA";
export const REGION_COOKIE_NAME = "_medusa_region_id";

const GCC_COUNTRIES = new Set(["AE", "SA", "QA", "KW", "OM", "BH"]);
const EU_COUNTRIES = new Set([
  "DE", "FR", "IT", "ES", "NL", "BE", "AT", "IE", "PT", "FI", "GR", "LU",
  "SE", "DK", "PL", "CZ", "HU", "RO", "BG", "HR", "SK", "SI", "EE", "LV", "LT", "CY", "MT",
]);

/**
 * Maps an ISO-2 visitor country code (e.g. from Vercel Edge `x-vercel-ip-country`
 * or Cloudflare `cf-ipcountry`) to the best storefront currency code.
 */
export function resolveCurrencyFromCountry(countryCode?: string | null): string | null {
  if (!countryCode || typeof countryCode !== "string") return null;
  const iso = countryCode.trim().toUpperCase();
  if (!iso || iso === "XX" || iso === "T1") return null;

  if (iso === "IN") return "inr";
  if (GCC_COUNTRIES.has(iso)) return "aed";
  if (iso === "GB" || iso === "UK") return "gbp";
  if (EU_COUNTRIES.has(iso)) return "eur";

  // Default international markets (US, CA, AU, SG, etc.) to USD
  return "usd";
}

/**
 * Resolves the active region with strict priority:
 * 1. User's explicit manual selection (`_medusa_region_id` cookie)
 * 2. Automatic Geo-IP country detection (`x-vercel-ip-country` / `cf-ipcountry`)
 * 3. Default India (INR) fallback
 */
export function resolveActiveRegion(
  cookieRegionId: string | undefined | null,
  regions: StoreRegion[],
  detectedCountryCode?: string | null
): StoreRegion {
  // 1. Respect explicit user preference saved in cookie
  if (cookieRegionId && regions.length > 0) {
    const matched = regions.find((r) => r.id === cookieRegionId);
    if (matched) return matched;
  }

  // 2. Auto Geo-IP country match
  if (detectedCountryCode && regions.length > 0) {
    const isoLower = detectedCountryCode.trim().toLowerCase();
    // Exact country match from Medusa region.countries first
    const byCountry = regions.find((r) =>
      r.countries?.some((c) => c.iso_2?.toLowerCase() === isoLower)
    );
    if (byCountry) return byCountry;

    // Currency-group match (e.g. GCC -> AED, EU -> EUR, Global -> USD)
    const mappedCurrency = resolveCurrencyFromCountry(detectedCountryCode);
    if (mappedCurrency) {
      const byCurrency = regions.find(
        (r) => r.currency_code?.toLowerCase() === mappedCurrency
      );
      if (byCurrency) return byCurrency;
    }
  }

  // 3. Fallback 1: India (INR)
  const india = regions.find((r) => r.currency_code?.toLowerCase() === "inr");
  if (india) return india;

  // 4. Fallback 2: First available region
  if (regions[0]) return regions[0];

  // 5. Fallback 3: Default India Region object
  return {
    id: DEFAULT_INDIA_REGION_ID,
    name: "India",
    currency_code: "inr",
  };
}

/**
 * Client-side helper to persist region choice in cookie & localStorage.
 */
export function persistSelectedRegion(region: StoreRegion): void {
  if (typeof document === "undefined") return;

  const oneYear = 60 * 60 * 24 * 365;
  document.cookie = `${REGION_COOKIE_NAME}=${encodeURIComponent(
    region.id
  )}; path=/; max-age=${oneYear}; SameSite=Lax`;

  try {
    localStorage.setItem("medusa_region_id", region.id);
    localStorage.setItem("_medusa_region_id", region.id);
    localStorage.setItem("medusa_currency_code", region.currency_code.toLowerCase());
  } catch {}
}
