import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function isAllowedImageHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return (
    h === "images.unsplash.com" ||
    h.endsWith(".cdninstagram.com") ||
    h === "scontent.cdninstagram.com" ||
    h.endsWith(".fbcdn.net") ||
    h.endsWith(".fna.fbcdn.net")
  );
}

export async function GET(req: NextRequest) {
  const rawUrl = String(req.nextUrl.searchParams.get("url") || "").trim();
  if (!rawUrl) {
    return NextResponse.json({ error: "Missing image url" }, { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return NextResponse.json({ error: "Invalid image url" }, { status: 400 });
  }

  if (parsed.protocol !== "https:" || !isAllowedImageHost(parsed.hostname)) {
    return NextResponse.json({ error: "Unsupported image host" }, { status: 403 });
  }

  try {
    const upstream = await fetch(parsed.toString(), {
      headers: {
        "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36",
        accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
      },
      signal: AbortSignal.timeout(7000),
    });

    if (!upstream.ok) {
      return NextResponse.json({ error: `Upstream HTTP ${upstream.status}` }, { status: 502 });
    }

    const ct = upstream.headers.get("content-type") || "image/jpeg";
    if (!ct.toLowerCase().startsWith("image/")) {
      return NextResponse.json({ error: "Upstream response is not an image" }, { status: 400 });
    }

    const bytes = await upstream.arrayBuffer();
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": ct,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch external image" }, { status: 504 });
  }
}
