import { NextRequest, NextResponse } from "next/server";
import { getRequestTenantContext, MEDUSA_BACKEND_URL } from "@/lib/tenant-context";

async function getCartHeaders(req: NextRequest) {
  const tenant = await getRequestTenantContext(req);
  return {
    "Content-Type": "application/json",
    "x-publishable-api-key": tenant.publishableKey,
    "x-tenant-id": tenant.tenantId,
  };
}

export async function POST(req: NextRequest) {
  try {
    const headers = await getCartHeaders(req);
    const body = await req.json().catch(() => ({}));
    const { cart_id, variant_id, quantity = 1 } = body || {};

    if (!cart_id || typeof cart_id !== "string") {
      return NextResponse.json({ error: "cart_id is required" }, { status: 400 });
    }

    if (!variant_id || typeof variant_id !== "string") {
      return NextResponse.json({ error: "variant_id is required" }, { status: 400 });
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty < 1 || qty > 100) {
      return NextResponse.json(
        { error: "Quantity must be a positive integer between 1 and 100" },
        { status: 400 }
      );
    }

    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/carts/${encodeURIComponent(cart_id)}/line-items`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({ variant_id, quantity: qty }),
      }
    );

    const json = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        {
          error: json.message || "Failed to add item to bag due to stock limitations",
          code: json.code,
        },
        { status: res.status }
      );
    }

    return NextResponse.json({ cart: json.cart }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Line item addition failed" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const headers = await getCartHeaders(req);
    const body = await req.json().catch(() => ({}));
    const { cart_id, line_id, quantity } = body || {};

    if (!cart_id || typeof cart_id !== "string") {
      return NextResponse.json({ error: "cart_id is required" }, { status: 400 });
    }

    if (!line_id || typeof line_id !== "string") {
      return NextResponse.json({ error: "line_id is required" }, { status: 400 });
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty < 1 || qty > 100) {
      return NextResponse.json(
        { error: "Quantity must be a positive integer between 1 and 100" },
        { status: 400 }
      );
    }

    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/carts/${encodeURIComponent(cart_id)}/line-items/${encodeURIComponent(line_id)}`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({ quantity: qty }),
      }
    );

    const json = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: json.message || "Failed to update item quantity" },
        { status: res.status }
      );
    }

    return NextResponse.json({ cart: json.cart }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Line item update failed" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const headers = await getCartHeaders(req);
    const body = await req.json().catch(() => ({}));
    const { searchParams } = new URL(req.url);
    const cart_id = body.cart_id || searchParams.get("cart_id");
    const line_id = body.line_id || searchParams.get("line_id");

    if (!cart_id || typeof cart_id !== "string") {
      return NextResponse.json({ error: "cart_id is required" }, { status: 400 });
    }

    if (!line_id || typeof line_id !== "string") {
      return NextResponse.json({ error: "line_id is required" }, { status: 400 });
    }

    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/carts/${encodeURIComponent(cart_id)}/line-items/${encodeURIComponent(line_id)}`,
      {
        method: "DELETE",
        headers,
      }
    );

    const json = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: json.message || "Failed to remove item" },
        { status: res.status }
      );
    }

    return NextResponse.json({ cart: json.cart || json.parent || null }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Line item deletion failed" },
      { status: 500 }
    );
  }
}


