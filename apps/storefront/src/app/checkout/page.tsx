import { Metadata } from "next";
import { cookies } from "next/headers";
import { getPublishedTheme, getStoreRegions } from "../../lib/medusa-client";
import { DEFAULT_STOREFRONT_THEME } from "../../lib/default-theme";
import { resolveActiveRegion, REGION_COOKIE_NAME } from "../../lib/region-helper";
import { CheckoutClient } from "../../components/CheckoutClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const theme = (await getPublishedTheme()) || DEFAULT_STOREFRONT_THEME;
  const storeName = theme.identity?.storeName || "The Ecom Buddy";
  return {
    title: `Express Checkout | ${storeName}`,
    description: `Secure guest checkout for your order at ${storeName}. Direct single-merchant fulfillment.`,
  };
}

export default async function CheckoutPage() {
  const cookieStore = await cookies();
  const savedRegionId = cookieStore.get(REGION_COOKIE_NAME)?.value;

  const [themeRes, regions] = await Promise.all([
    getPublishedTheme(),
    getStoreRegions(),
  ]);

  const theme = themeRes || DEFAULT_STOREFRONT_THEME;
  const initialRegion = resolveActiveRegion(savedRegionId, regions);

  return (
    <CheckoutClient
      theme={theme}
      regions={regions}
      initialRegion={initialRegion}
    />
  );
}

