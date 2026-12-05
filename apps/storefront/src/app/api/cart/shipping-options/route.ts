import { NextRequest, NextResponse } from "next/server";
import { getRequestTenantContext, MEDUSA_BACKEND_URL } from "@/lib/tenant-context";

export async function GET(req: NextRequest) {
  try {
    const tenant = await getRequestTenantContext(req);
    const { searchParams } = new URL(req.url);
    const cartId = searchParams.get("cart_id");

    if (!cartId) {
      return NextResponse.json({ error: "cart_id is required" }, { status: 400 });
    }

    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/shipping-options?cart_id=${encodeURIComponent(cartId)}`,
      {
        headers: {
          "Content-Type": "application/json",
          "x-publishable-api-key": tenant.publishableKey,
          "x-tenant-id": tenant.tenantId,
        },
        cache: "no-store",
      }
    );

    const json = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: json.message || "Failed to retrieve shipping options" },
        { status: res.status }
      );
    }

    return NextResponse.json({ shipping_options: json.shipping_options || [] });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to load shipping options" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const tenant = await getRequestTenantContext(req);
    const body = await req.json().catch(() => ({}));
    const { cart_id, option_id } = body || {};

    if (!cart_id || typeof cart_id !== "string") {
      return NextResponse.json({ error: "cart_id is required" }, { status: 400 });
    }

    if (!option_id || typeof option_id !== "string") {
      return NextResponse.json({ error: "option_id is required" }, { status: 400 });
    }

    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/carts/${encodeURIComponent(cart_id)}/shipping-methods`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-publishable-api-key": tenant.publishableKey,
          "x-tenant-id": tenant.tenantId,
        },
        body: JSON.stringify({ option_id }),
      }
    );

    const json = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: json.message || "Failed to set shipping method" },
        { status: res.status }
      );
    }

    return NextResponse.json({ cart: json.cart }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to set shipping method" },
      { status: 500 }
    );
  }
}

