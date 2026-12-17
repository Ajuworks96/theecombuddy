import { NextRequest, NextResponse } from "next/server";
import {
  FLAGSHIP_TENANT,
  extractSlugFromReferer,
  extractSubdomainSlug,
  isPlatformHost,
  resolveTenantFromBackend,
  type TenantContext,
} from "./lib/tenant-context";

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images/|fonts/|robots.txt|sitemap.xml).*)",
  ],
};

const PLATFORM_ROUTES = ["/saas", "/pricing", "/start", "/store-suspended", "/api/saas", "/api/health", "/api/media"];

function applyTenantHeaders(headers: Headers, tenant: TenantContext, basePath: string) {
  headers.set("x-teb-tenant-id", tenant.tenantId);
  headers.set("x-teb-tenant-slug", tenant.slug);
  headers.set("x-teb-publishable-key", tenant.publishableKey);
  headers.set("x-teb-store-name", tenant.storeName);
  headers.set("x-teb-base-path", basePath);
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";

  // Platform SaaS portal & health endpoints bypass tenant storefront rewrites
  if (PLATFORM_ROUTES.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return NextResponse.next();
  }

  // 1. Handle path-based tenant route: /s/<slug> or /s/<slug>/...
  const slugMatch = pathname.match(/^\/s\/([a-z0-9-]+)(\/.*)?$/i);
  if (slugMatch) {
    const slug = slugMatch[1].toLowerCase();
    const restPath = slugMatch[2] || "/";

    const tenant =
      slug === "flagship"
        ? FLAGSHIP_TENANT
        : await resolveTenantFromBackend({ slug });

    if (!tenant) {
      const notFoundUrl = req.nextUrl.clone();
      notFoundUrl.pathname = "/_not-found";
      return NextResponse.rewrite(notFoundUrl);
    }

    if (tenant.status === "suspended") {
      const suspUrl = req.nextUrl.clone();
      suspUrl.pathname = "/store-suspended";
      suspUrl.searchParams.set("store", tenant.storeName);
      return NextResponse.rewrite(suspUrl);
    }

    const rewriteUrl = req.nextUrl.clone();
    rewriteUrl.pathname = restPath;
    const reqHeaders = new Headers(req.headers);
    applyTenantHeaders(reqHeaders, tenant, `/s/${slug}`);

    const res = NextResponse.rewrite(rewriteUrl, { request: { headers: reqHeaders } });
    res.cookies.set("teb_active_slug", slug, { path: "/", sameSite: "lax" });
    res.cookies.set("teb_tenant_id", tenant.tenantId, { path: "/", sameSite: "lax" });
    res.cookies.set("teb_pub_key", tenant.publishableKey, { path: "/", sameSite: "lax" });
    return res;
  }

  // 2. Handle wildcard subdomain (<slug>.theecombuddy.com) or verified custom domain
  const subSlug = extractSubdomainSlug(host);
  if (subSlug || (host && !isPlatformHost(host))) {
    const tenant = subSlug
      ? await resolveTenantFromBackend({ slug: subSlug })
      : await resolveTenantFromBackend({ host });

    if (!tenant) {
      const suspUrl = req.nextUrl.clone();
      suspUrl.pathname = "/store-suspended";
      suspUrl.searchParams.set("reason", "unmapped");
      return NextResponse.rewrite(suspUrl);
    }

    if (tenant.status === "suspended") {
      const suspUrl = req.nextUrl.clone();
      suspUrl.pathname = "/store-suspended";
      suspUrl.searchParams.set("store", tenant.storeName);
      return NextResponse.rewrite(suspUrl);
    }

    const reqHeaders = new Headers(req.headers);
    applyTenantHeaders(reqHeaders, tenant, "");
    const res = NextResponse.next({ request: { headers: reqHeaders } });
    res.cookies.set("teb_active_slug", tenant.slug, { path: "/", sameSite: "lax" });
    res.cookies.set("teb_tenant_id", tenant.tenantId, { path: "/", sameSite: "lax" });
    res.cookies.set("teb_pub_key", tenant.publishableKey, { path: "/", sameSite: "lax" });
    return res;
  }

  // 3. Handle /api/* calls on shared platform domain (uses Referer /s/<slug> or cookie)
  if (pathname.startsWith("/api/")) {
    const refSlug = extractSlugFromReferer(req.headers.get("referer"));
    const cookieSlug = req.cookies.get("teb_active_slug")?.value;
    const slug = refSlug || (cookieSlug && cookieSlug !== "flagship" ? cookieSlug : null);

    if (slug) {
      const tenant = await resolveTenantFromBackend({ slug });
      if (tenant) {
        if (tenant.status === "suspended") {
          return NextResponse.json({ message: "Storefront suspended" }, { status: 403 });
        }
        const reqHeaders = new Headers(req.headers);
        applyTenantHeaders(reqHeaders, tenant, `/s/${slug}`);
        return NextResponse.next({ request: { headers: reqHeaders } });
      }
    }

    const reqHeaders = new Headers(req.headers);
    applyTenantHeaders(reqHeaders, FLAGSHIP_TENANT, "");
    return NextResponse.next({ request: { headers: reqHeaders } });
  }

  // 4. Preserve /s/<slug> URL cleanly if navigating from inside a /s/<slug> store
  const refSlug = extractSlugFromReferer(req.headers.get("referer"));
  const wantsRoot = req.nextUrl.searchParams.get("root") === "1";
  if (refSlug && refSlug !== "flagship" && req.method === "GET" && !wantsRoot) {
    const targetUrl = req.nextUrl.clone();
    targetUrl.pathname = pathname === "/" ? `/s/${refSlug}` : `/s/${refSlug}${pathname}`;
    targetUrl.search = search;
    return NextResponse.redirect(targetUrl);
  }

  // 5. Default Flagship store on platform root domain: clear any lingering tenant cookie
  const reqHeaders = new Headers(req.headers);
  applyTenantHeaders(reqHeaders, FLAGSHIP_TENANT, "");
  const res = NextResponse.next({ request: { headers: reqHeaders } });
  if (req.cookies.get("teb_active_slug")?.value) {
    res.cookies.set("teb_active_slug", "", { path: "/", maxAge: 0 });
    res.cookies.set("teb_tenant_id", "", { path: "/", maxAge: 0 });
    res.cookies.set("teb_pub_key", "", { path: "/", maxAge: 0 });
  }
  return res;
}
