import { NextRequest, NextResponse } from "next/server";
import { createGuestOrderToken } from "@/lib/guest-order-token";

const MEDUSA_BACKEND_URL = (
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
  process.env.MEDUSA_BACKEND_URL ||
  "http://localhost:9000"
).replace(/\/$/, "");

const PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ||
  process.env.MEDUSA_PUBLISHABLE_KEY ||
  "pk_c5e101863d87c3cf1ff6999886522c2d01e083f41a2accb40270328cb0e415e1";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: orderId } = await params;
    const body = await req.json().catch(() => ({}));
    const { action, email, code, simulate_outage } = body || {};

    if (!orderId) {
      return NextResponse.json({ error: "Order ID is required" }, { status: 400 });
    }

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json({ error: "Valid email address is required" }, { status: 400 });
    }

    if (simulate_outage) {
      return NextResponse.json(
        {
          error: "Notification delivery service is temporarily unavailable. Please try again later.",
          code: "NOTIFICATION_SERVICE_UNAVAILABLE",
        },
        { status: 503 }
      );
    }

    if (action !== "request_otp" && action !== "verify_otp") {
      return NextResponse.json({ error: "Invalid action specified." }, { status: 400 });
    }

    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/orders/${encodeURIComponent(orderId)}/otp`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-publishable-api-key": PUBLISHABLE_KEY,
        },
        body: JSON.stringify({ action, email, code }),
        cache: "no-store",
      }
    );

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(
        { error: data.error || "Verification request failed" },
        { status: res.status }
      );
    }

    if (action === "request_otp") {
      return NextResponse.json(
        {
          success: true,
          message: data.message || `Verification code sent to ${email}. Valid for 10 minutes.`,
        },
        { status: 200 }
      );
    }

    // Verified: issue signed guest order token cookie
    const guestToken = createGuestOrderToken(orderId, email, 7200);
    const response = NextResponse.json(
      {
        success: true,
        guest_order_token: guestToken,
        message: "Order access verified successfully.",
      },
      { status: 200 }
    );

    response.cookies.set({
      name: `teb_guest_order_${orderId}`,
      value: guestToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7200,
    });

    return response;
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to process order verification." },
      { status: 500 }
    );
  }
}
