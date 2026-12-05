import { headers } from "next/headers";
import {
  DEFAULT_FLAGSHIP_PUB_KEY,
  FLAGSHIP_TENANT,
  type TenantContext,
} from "./tenant-context";

export async function getServerTenantContext(): Promise<TenantContext> {
  try {
    const h = await headers();
    const tenantId = h.get("x-teb-tenant-id");
    const pubKey = h.get("x-teb-publishable-key");
    const slug = h.get("x-teb-tenant-slug");
    const storeName = h.get("x-teb-store-name");
    const basePath = h.get("x-teb-base-path");

    if (tenantId && pubKey) {
      return {
        tenantId,
        slug: slug || "flagship",
        storeName: storeName || "The Ecom Buddy",
        publishableKey: pubKey,
        basePath: basePath || "",
      };
    }
  } catch {
    // Fallback when invoked outside request scope
  }
  return FLAGSHIP_TENANT;
}

export async function getServerStoreHeaders(): Promise<{
  tenant: TenantContext;
  headers: Record<string, string>;
}> {
  const tenant = await getServerTenantContext();
  return {
    tenant,
    headers: {
      "Content-Type": "application/json",
      "x-publishable-api-key": tenant.publishableKey || DEFAULT_FLAGSHIP_PUB_KEY,
      "x-tenant-id": tenant.tenantId || "ten_flagship",
    },
  };
}
