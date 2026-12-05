import type { NextRequest } from "next/server";

export interface TenantContext {
  tenantId: string;
  slug: string;
  storeName: string;
  publishableKey: string;
  customDomain?: string | null;
  planId?: string;
  status?: string;
  basePath: string;
}

export const MEDUSA_BACKEND_URL = (
  process.env.MEDUSA_BACKEND_URL ||
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
  "http://localhost:9000"
).replace(/\/$/, "");

export const DEFAULT_FLAGSHIP_PUB_KEY =
  process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ||
  process.env.MEDUSA_PUBLISHABLE_KEY ||
  "pk_c5e101863d87c3cf1ff6999886522c2d01e083f41a2accb40270328cb0e415e1";

export const FLAGSHIP_TENANT: TenantContext = {
  tenantId: "ten_flagship",
  slug: "flagship",
  storeName: "The Ecom Buddy",
  publishableKey: DEFAULT_FLAGSHIP_PUB_KEY,
  customDomain: null,
  planId: "scale",
  status: "active",
  basePath: "",
};

const CACHE_TTL_MS = 20_000;
const resolveCache = new Map<string, { value: TenantContext | null; exp: number }>();

export function isPlatformHost(rawHost: string): boolean {
  const host = rawHost.toLowerCase().split(":")[0];
  if (!host || host === "localhost" || host === "127.0.0.1") return true;
  if (host.endsWith(".vercel.app")) return true;
  if (host === "theecombuddy.com" || host === "www.theecombuddy.com") return true;
  return false;
}

export function extractSubdomainSlug(rawHost: string): string | null {
  const host = rawHost.toLowerCase().split(":")[0];
  const m = host.match(/^([a-z0-9-]+)\.theecombuddy\.com$/);
  if (!m) return null;
  const sub = m[1];
  if (["www", "api", "admin", "merchant", "saas", "app", "flagship"].includes(sub)) {
    return null;
  }
  return sub;
}

export async function resolveTenantFromBackend(query: {
  slug?: string;
  host?: string;
}): Promise<TenantContext | null> {
  const key = query.slug ? `slug:${query.slug.toLowerCase()}` : query.host ? `host:${query.host.toLowerCase()}` : "";
  if (!key) return null;

  const cached = resolveCache.get(key);
  if (cached && cached.exp > Date.now()) {
    return cached.value;
  }

  try {
    const qs = query.slug
      ? `slug=${encodeURIComponent(query.slug.toLowerCase())}`
      : `host=${encodeURIComponent(query.host!.toLowerCase())}`;
    const res = await fetch(`${MEDUSA_BACKEND_URL}/saas/resolve?${qs}`, {
      cache: "no-store",
    });

    if (!res.ok) {
      resolveCache.set(key, { value: null, exp: Date.now() + 5000 });
      return null;
    }

    const data: any = await res.json().catch(() => null);
    if (!data?.tenant) {
      resolveCache.set(key, { value: null, exp: Date.now() + 5000 });
      return null;
    }

    const ctx: TenantContext = {
      tenantId: data.tenant.id || "ten_flagship",
      slug: data.tenant.slug || "flagship",
      storeName: data.tenant.store_name || "The Ecom Buddy",
      publishableKey: data.tenant.publishable_api_key || DEFAULT_FLAGSHIP_PUB_KEY,
      customDomain: data.tenant.custom_domain || null,
      planId: data.tenant.plan_id || "starter",
      status: data.tenant.subscription_status || "active",
      basePath: query.slug && data.tenant.slug !== "flagship" ? `/s/${data.tenant.slug}` : "",
    };

    resolveCache.set(key, { value: ctx, exp: Date.now() + CACHE_TTL_MS });
    return ctx;
  } catch {
    return null;
  }
}

export function extractSlugFromReferer(refererHeader: string | null): string | null {
  if (!refererHeader) return null;
  try {
    const u = new URL(refererHeader);
    const m = u.pathname.match(/^\/s\/([a-z0-9-]+)(?:\/|$)/i);
    return m ? m[1].toLowerCase() : null;
  } catch {
    return null;
  }
}

export async function getRequestTenantContext(req: NextRequest): Promise<TenantContext> {
  const hdrTenantId = req.headers.get("x-teb-tenant-id");
  const hdrPubKey = req.headers.get("x-teb-publishable-key") || req.headers.get("x-publishable-api-key");
  const hdrSlug = req.headers.get("x-teb-tenant-slug");
  const hdrStoreName = req.headers.get("x-teb-store-name");
  const hdrBasePath = req.headers.get("x-teb-base-path");

  if (hdrTenantId && hdrPubKey) {
    return {
      tenantId: hdrTenantId,
      slug: hdrSlug || "flagship",
      storeName: hdrStoreName || "The Ecom Buddy",
      publishableKey: hdrPubKey,
      basePath: hdrBasePath || "",
    };
  }

  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  const subSlug = extractSubdomainSlug(host);
  if (subSlug) {
    const t = await resolveTenantFromBackend({ slug: subSlug });
    if (t) return { ...t, basePath: "" };
  }
  if (host && !isPlatformHost(host)) {
    const t = await resolveTenantFromBackend({ host });
    if (t) return { ...t, basePath: "" };
  }

  const refSlug = extractSlugFromReferer(req.headers.get("referer"));
  const activeSlugCookie = req.cookies.get("teb_active_slug")?.value;
  const slugToUse = refSlug || (activeSlugCookie && activeSlugCookie !== "flagship" ? activeSlugCookie : null);
  if (slugToUse) {
    const t = await resolveTenantFromBackend({ slug: slugToUse });
    if (t) return t;
  }

  return FLAGSHIP_TENANT;
}
