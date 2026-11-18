import type { StoreRegion } from "@the-ecom-buddy/ui";
import { DEFAULT_INDIA_REGION_ID } from "./medusa-client";

export const REGION_COOKIE_NAME = "_medusa_region_id";

/**
 * Resolves the active region from cookies or falls back to India (INR) or first available region.
 */
export function resolveActiveRegion(
  cookieRegionId: string | undefined | null,
  regions: StoreRegion[]
): StoreRegion {
  if (cookieRegionId && regions.length > 0) {
    const matched = regions.find((r) => r.id === cookieRegionId);
    if (matched) return matched;
  }

  // Fallback 1: India (INR)
  const india = regions.find((r) => r.currency_code?.toLowerCase() === "inr");
  if (india) return india;

  // Fallback 2: First region
  if (regions[0]) return regions[0];

  // Fallback 3: Default India Region object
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

  // Set cookie with 1-year expiration, Lax SameSite
  const oneYear = 60 * 60 * 24 * 365;
  document.cookie = `${REGION_COOKIE_NAME}=${encodeURIComponent(
    region.id
  )}; path=/; max-age=${oneYear}; SameSite=Lax`;

  try {
    localStorage.setItem("medusa_region_id", region.id);
    localStorage.setItem("medusa_currency_code", region.currency_code.toLowerCase());
  } catch {}
}

