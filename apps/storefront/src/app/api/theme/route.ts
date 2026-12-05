import { NextRequest, NextResponse } from "next/server";
import { getRequestTenantContext, MEDUSA_BACKEND_URL } from "@/lib/tenant-context";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const tenant = await getRequestTenantContext(req);
    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/theme`, {
      headers: {
        "Content-Type": "application/json",
        "x-publishable-api-key": tenant.publishableKey,
        "x-tenant-id": tenant.tenantId,
      },
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.theme) {
      return NextResponse.json(
        { theme: null, error: "No published theme configured" },
        { status: 404 }
      );
    }

    return NextResponse.json({ theme: data.theme });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to load theme" },
      { status: 500 }
    );
  }
}

