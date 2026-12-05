import { NextRequest, NextResponse } from "next/server";
import { getRequestTenantContext, MEDUSA_BACKEND_URL } from "@/lib/tenant-context";

export const dynamic = "force-dynamic";

async function proxyRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const joinedPath = (path || []).join("/");

  // Restrict proxy to Medusa public storefront & health endpoints
  if (!joinedPath.startsWith("store/") && joinedPath !== "health") {
    return NextResponse.json({ message: "Forbidden proxy path" }, { status: 403 });
  }

  const backendBase = MEDUSA_BACKEND_URL;
  const search = req.nextUrl.search || "";
  const targetUrl = `${backendBase}/${joinedPath}${search}`;

  const tenant = await getRequestTenantContext(req);

  const headers = new Headers();
  const contentType = req.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  else headers.set("content-type", "application/json");

  headers.set("x-publishable-api-key", tenant.publishableKey);
  headers.set("x-tenant-id", tenant.tenantId);

  const authHeader = req.headers.get("authorization");
  if (authHeader) headers.set("authorization", authHeader);

  try {
    const hasBody = !["GET", "HEAD"].includes(req.method.toUpperCase());
    const body = hasBody ? await req.text() : undefined;

    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: body && body.length > 0 ? body : undefined,
      cache: "no-store",
    });

    const responseText = await upstream.text();
    return new NextResponse(responseText, {
      status: upstream.status,
      headers: {
        "content-type": upstream.headers.get("content-type") || "application/json",
        "cache-control": "no-store",
      },
    });
  } catch (err: any) {
    console.error("[Medusa Proxy] Upstream error:", err?.message || err);
    return NextResponse.json(
      { message: "Upstream commerce backend unreachable", error: err?.message },
      { status: 502 }
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;

