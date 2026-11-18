import { NextRequest, NextResponse } from "next/server";
import { getServerActiveRegion } from "@/lib/server-region";

const MEDUSA_BACKEND_URL =
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
  process.env.MEDUSA_BACKEND_URL ||
  "http://localhost:9000";

const PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ||
  process.env.MEDUSA_PUBLISHABLE_KEY ||
  "pk_cfee22fd52344d6a2f23778c3b1614b8e659a22bb4a58feb399864fde668e996";

const headers = {
  "Content-Type": "application/json",
  "x-publishable-api-key": PUBLISHABLE_KEY,
};

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const cartId = searchParams.get("cart_id");

    if (!cartId) {
      return NextResponse.json({ error: "cart_id is required" }, { status: 400 });
    }

    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/carts/${encodeURIComponent(cartId)}`, {
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Cart not found or expired" },
        { status: res.status }
      );
    }

    const json = await res.json();
    return NextResponse.json({ cart: json.cart });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to retrieve cart" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    let { cart_id, region_id, email, shipping_address, billing_address } = body || {};

    // If cart_id provided, update existing cart
    if (cart_id) {
      const updatePayload: Record<string, any> = {};
      if (region_id) updatePayload.region_id = region_id;
      if (email) updatePayload.email = email;
      if (shipping_address) updatePayload.shipping_address = shipping_address;
      if (billing_address) updatePayload.billing_address = billing_address;

      const res = await fetch(`${MEDUSA_BACKEND_URL}/store/carts/${encodeURIComponent(cart_id)}`, {
        method: "POST",
        headers,
        body: JSON.stringify(updatePayload),
      });

      const json = await res.json();
      if (!res.ok) {
        return NextResponse.json(
          { error: json.message || "Failed to update cart" },
          { status: res.status }
        );
      }

      return NextResponse.json({ cart: json.cart }, { status: 200 });
    }

    // Otherwise, create new cart
    if (!region_id) {
      const regRes = await fetch(`${MEDUSA_BACKEND_URL}/store/regions`, { headers });
      if (regRes.ok) {
        const regData = await regRes.json();
        const activeRegion = await getServerActiveRegion(regData.regions || []);
        region_id = activeRegion?.id || regData.regions?.[0]?.id;
      }
    }

    if (!region_id) {
      return NextResponse.json(
        { error: "A valid region_id is required to create a cart" },
        { status: 400 }
      );
    }

    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/carts`, {
      method: "POST",
      headers,
      body: JSON.stringify({ region_id }),
    });

    const json = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { error: json.message || "Failed to initialize cart" },
        { status: res.status }
      );
    }

    return NextResponse.json({ cart: json.cart }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Cart creation failed" },
      { status: 500 }
    );
  }
}

