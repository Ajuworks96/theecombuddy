import { NextRequest, NextResponse } from "next/server";
import { MEDUSA_BACKEND_URL } from "@/lib/tenant-context";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const cleanId = String(id || "").replace(/[^a-zA-Z0-9._-]/g, "");
    if (!cleanId) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    const upstream = await fetch(`${MEDUSA_BACKEND_URL}/media/${encodeURIComponent(cleanId)}`, {
      cache: "force-cache",
    });
    if (!upstream.ok) {
      return NextResponse.json({ message: "Asset not found" }, { status: 404 });
    }

    const buf = await upstream.arrayBuffer();
    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": upstream.headers.get("content-type") || "image/jpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ message: "Asset unavailable" }, { status: 500 });
  }
}
