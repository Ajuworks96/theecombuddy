import { NextResponse } from "next/server";
import { MEDUSA_BACKEND_URL } from "@/lib/tenant-context";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const res = await fetch(`${MEDUSA_BACKEND_URL}/saas/plans`, {
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    return NextResponse.json(
      { message: err?.message || "Failed to fetch SaaS plans" },
      { status: 500 }
    );
  }
}
