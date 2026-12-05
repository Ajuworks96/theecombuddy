import { NextRequest, NextResponse } from "next/server";
import { validateCustomerSession } from "@/lib/customer-auth";
import { getRequestTenantContext, MEDUSA_BACKEND_URL } from "@/lib/tenant-context";

export async function GET(req: NextRequest) {
  try {
    const tenant = await getRequestTenantContext(req);
    const session = await validateCustomerSession(req);
    if (!session.isAuthenticated || !session.token) {
      return NextResponse.json(
        { error: session.error || "Unauthenticated session" },
        { status: 401 }
      );
    }
    const token = session.token;

    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/orders?fields=*items,*shipping_address,*payment_collections,*payment_collections.payments,*fulfillments,*fulfillments.labels&order=-created_at`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "x-publishable-api-key": tenant.publishableKey,
          "x-tenant-id": tenant.tenantId,
        },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: "Failed to retrieve order history" },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json({
      orders: data.orders || [],
      count: data.count || (data.orders ? data.orders.length : 0),
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to process customer orders" },
      { status: 500 }
    );
  }
}
