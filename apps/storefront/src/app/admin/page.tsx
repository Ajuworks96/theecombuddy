import { redirect } from "next/navigation";
import { getServerTenantContext } from "@/lib/server-tenant";

export const dynamic = "force-dynamic";

const MERCHANT_CONSOLE_URL = (
  process.env.NEXT_PUBLIC_MERCHANT_URL || "https://the-ecom-buddy-merchant.vercel.app"
).replace(/\/$/, "");

/**
 * Per-store Store Admin router:
 * - /s/<slug>/admin or <custom-domain>/admin -> redirects into <store>'s branded Store Admin portal
 * - Root /admin (Flagship) -> redirects to Super Admin portal login
 */
export default async function StoreAdminEntryPage() {
  const tenant = await getServerTenantContext();

  if (!tenant.slug || tenant.slug === "flagship") {
    redirect(`${MERCHANT_CONSOLE_URL}/super-admin/login`);
  }

  const target = `${MERCHANT_CONSOLE_URL}/store/${encodeURIComponent(tenant.slug)}?name=${encodeURIComponent(
    tenant.storeName || tenant.slug
  )}`;
  redirect(target);
}
