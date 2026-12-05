import { Metadata } from "next";
import { getPublishedTheme, getStoreRegions } from "../../lib/medusa-client";
import { DEFAULT_STOREFRONT_THEME } from "../../lib/default-theme";
import { RegisterClient } from "../../components/RegisterClient";
import { getServerActiveRegion } from "../../lib/server-region";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const theme = (await getPublishedTheme()) || DEFAULT_STOREFRONT_THEME;
  const storeName = theme.identity?.storeName || "The Ecom Buddy";
  return {
    title: `Create Account | ${storeName}`,
    description: `Create a customer account at ${storeName} to save delivery addresses and access order tracking history.`,
  };
}

export default async function RegisterPage() {
  const [themeRes, regions] = await Promise.all([
    getPublishedTheme(),
    getStoreRegions(),
  ]);

  const theme = themeRes || DEFAULT_STOREFRONT_THEME;
  const initialRegion = await getServerActiveRegion(regions);

  return (
    <RegisterClient
      theme={theme}
      regions={regions}
      initialRegion={initialRegion}
    />
  );
}

