import { NextRequest, NextResponse } from "next/server";
import { getRequestTenantContext, MEDUSA_BACKEND_URL } from "@/lib/tenant-context";

export async function POST(req: NextRequest) {
  try {
    const tenant = await getRequestTenantContext(req);
    const body = await req.json().catch(() => ({}));
    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/newsletter`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-publishable-api-key": tenant.publishableKey,
        "x-tenant-id": tenant.tenantId,
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    console.error("[newsletter-api] Proxy error:", err?.message || err);
    return NextResponse.json(
      { error: "Failed to process newsletter subscription" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const tenant = await getRequestTenantContext(req);
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token") || "";
    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/newsletter?token=${encodeURIComponent(token)}`,
      {
        headers: {
          "x-publishable-api-key": tenant.publishableKey,
          "x-tenant-id": tenant.tenantId,
        },
        cache: "no-store",
      }
    );

    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Failed to process unsubscribe request" },
      { status: 500 }
    );
  }
}
