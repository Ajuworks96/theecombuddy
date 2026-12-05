import { NextRequest, NextResponse } from "next/server";
import { getRequestTenantContext, MEDUSA_BACKEND_URL } from "@/lib/tenant-context";

export async function POST(req: NextRequest) {
  try {
    const tenant = await getRequestTenantContext(req);
    const body = await req.json().catch(() => ({}));
    const forwardedFor = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "";

    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/contact`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-publishable-api-key": tenant.publishableKey,
        "x-tenant-id": tenant.tenantId,
        ...(forwardedFor ? { "x-forwarded-for": forwardedFor } : {}),
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    console.error("[contact-api] Proxy error:", err?.message || err);
    return NextResponse.json(
      { error: "Failed to submit your message. Please try again." },
      { status: 500 }
    );
  }
}
