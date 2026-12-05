import { cookies, headers } from "next/headers";
import type { StoreRegion } from "@the-ecom-buddy/ui";
import { REGION_COOKIE_NAME, resolveActiveRegion } from "./region-helper";

/**
 * Server-side region resolver combining:
 * 1. Explicit user cookie (`_medusa_region_id`)
 * 2. Automatic Vercel Edge Geo-IP (`x-vercel-ip-country`), Cloudflare (`cf-ipcountry`),
 *    or explicit preview header (`x-geo-country`)
 * 3. Safe INR fallback
 */
export async function getServerActiveRegion(regions: StoreRegion[]): Promise<StoreRegion> {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);

  const savedRegionId = cookieStore.get(REGION_COOKIE_NAME)?.value;
  const detectedCountry =
    headerStore.get("x-geo-country") ||
    headerStore.get("x-vercel-ip-country") ||
    headerStore.get("cf-ipcountry") ||
    null;

  return resolveActiveRegion(savedRegionId, regions, detectedCountry);
}

