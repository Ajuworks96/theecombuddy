import { NextRequest, NextResponse } from "next/server";
import { validateCustomerSession } from "@/lib/customer-auth";
import { getRequestTenantContext, MEDUSA_BACKEND_URL } from "@/lib/tenant-context";

export async function POST(req: NextRequest) {
  try {
    const tenant = await getRequestTenantContext(req);
    const session = await validateCustomerSession(req);
    if (!session.isAuthenticated || !session.token) {
      return NextResponse.json(
        { error: session.error || "Unauthenticated session" },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const { order_id, guest_token, code } = body || {};

    if (!order_id || typeof order_id !== "string") {
      return NextResponse.json({ error: "Order ID is required" }, { status: 400 });
    }

    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/orders/${encodeURIComponent(order_id)}/otp`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.token}`,
          "x-publishable-api-key": tenant.publishableKey,
          "x-tenant-id": tenant.tenantId,
        },
        body: JSON.stringify({
          action: "claim",
          guest_token,
          code,
        }),
        cache: "no-store",
      }
    );

    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to link order to account" },
      { status: 500 }
    );
  }
}
