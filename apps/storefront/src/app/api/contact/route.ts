import { NextRequest, NextResponse } from "next/server";

const MEDUSA_BACKEND_URL = (
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
  process.env.MEDUSA_BACKEND_URL ||
  "http://localhost:9000"
).replace(/\/$/, "");

const PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ||
  process.env.MEDUSA_PUBLISHABLE_KEY ||
  "pk_c5e101863d87c3cf1ff6999886522c2d01e083f41a2accb40270328cb0e415e1";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const forwardedFor = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "";

    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/contact`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-publishable-api-key": PUBLISHABLE_KEY,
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
