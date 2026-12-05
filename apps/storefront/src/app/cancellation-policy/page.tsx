import { Metadata } from "next";
import { getPublishedTheme, getStoreRegions } from "../../lib/medusa-client";
import { DEFAULT_STOREFRONT_THEME } from "../../lib/default-theme";
import { getStorePolicy } from "../../lib/policies";
import { PolicyPageLayout } from "../../components/PolicyPageLayout";
import { getServerActiveRegion } from "../../lib/server-region";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const theme = (await getPublishedTheme()) || DEFAULT_STOREFRONT_THEME;
  const storeName = theme.identity?.storeName || "The Ecom Buddy";
  return {
    title: `Cancellation Policy | ${storeName}`,
    description: `Order cancellation terms and pre-dispatch cancellation rules at ${storeName}.`,
  };
}

export default async function CancellationPolicyPage() {
  const [themeRes, regions, policy] = await Promise.all([
    getPublishedTheme(),
    getStoreRegions(),
    getStorePolicy("cancellation-policy"),
  ]);

  const theme = themeRes || DEFAULT_STOREFRONT_THEME;
  const initialRegion = await getServerActiveRegion(regions);

  return (
    <PolicyPageLayout
      theme={theme}
      regions={regions}
      initialRegion={initialRegion}
      title={policy.title}
      content={policy.content}
      updatedAt={policy.updated_at}
    />
  );
}
