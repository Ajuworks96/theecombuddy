import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function getBackendBaseUrl(): string {
  return (
    process.env.MEDUSA_BACKEND_URL ||
    process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
    "http://localhost:9000"
  ).replace(/\/$/, "");
}

function getPublishableKey(req: NextRequest): string | undefined {
  return (
    req.headers.get("x-publishable-api-key") ||
    process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ||
    process.env.MEDUSA_PUBLISHABLE_KEY ||
    undefined
  );
}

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

  const backendBase = getBackendBaseUrl();
  const search = req.nextUrl.search || "";
  const targetUrl = `${backendBase}/${joinedPath}${search}`;

  const headers = new Headers();
  const contentType = req.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  else headers.set("content-type", "application/json");

  const publishableKey = getPublishableKey(req);
  if (publishableKey) headers.set("x-publishable-api-key", publishableKey);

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

