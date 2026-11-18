import { Metadata } from "next";
import { getPublishedTheme, getStoreRegions } from "../../lib/medusa-client";
import { DEFAULT_STOREFRONT_THEME } from "../../lib/default-theme";
import { getServerActiveRegion } from "../../lib/server-region";
import { CartClient } from "../../components/CartClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const theme = (await getPublishedTheme()) || DEFAULT_STOREFRONT_THEME;
  const storeName = theme.identity?.storeName || "The Ecom Buddy";
  return {
    title: `Shopping Bag | ${storeName}`,
    description: `Review your shopping bag items, calculate regional delivery, and proceed to checkout at ${storeName}.`,
  };
}

export default async function CartPage() {
  const [themeRes, regions] = await Promise.all([
    getPublishedTheme(),
    getStoreRegions(),
  ]);

  const theme = themeRes || DEFAULT_STOREFRONT_THEME;
  const initialRegion = await getServerActiveRegion(regions);

  return (
    <CartClient
      theme={theme}
      regions={regions}
      initialRegion={initialRegion}
    />
  );
}

