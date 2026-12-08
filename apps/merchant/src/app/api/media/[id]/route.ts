import { NextRequest, NextResponse } from "next/server";

const MEDUSA_BACKEND_URL =
  process.env.MEDUSA_BACKEND_URL || "http://localhost:9000";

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
