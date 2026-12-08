import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { medusaAdmin } from "@/lib/medusa-admin-client";

export const dynamic = "force-dynamic";

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1000&q=85",
];

function decodeHtml(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#064;/g, "@")
    .replace(/&#x2022;/g, "•")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function cleanHandle(input: string): string {
  const m = String(input || "").trim().match(/instagram\.com\/([a-zA-Z0-9._]{2,30})/i);
  if (m && m[1]) return m[1].replace(/\/+$/, "").toLowerCase();
  return String(input || "").trim().replace(/^@+/, "").replace(/[^a-zA-Z0-9._]/g, "").toLowerCase();
}

function parsePostToProduct(rawText: string, idx: number, imgUrl?: string, bufferPct = 20) {
  const text = String(rawText || "").trim();
  const cleanText = text.replace(/#[a-z0-9_]+/gi, "").replace(/\s{2,}/g, " ").trim();
  const lines = cleanText.split(/\r?\n|•|\|/).map((l) => l.trim()).filter((l) => l.length >= 2 && !/^https?:\/\//i.test(l));

  let inr = 1499;
  const inrMatch = cleanText.match(/(?:₹|rs\.?|inr)\s*([0-9][0-9,]{1,6})/i) || cleanText.match(/([0-9][0-9,]{2,6})\s*\/-/);
  const usdMatch = cleanText.match(/\$\s*([0-9]+(?:\.[0-9]{1,2})?)/);
  const aedMatch = cleanText.match(/aed\s*([0-9]+(?:\.[0-9]{1,2})?)/i);

  if (inrMatch?.[1]) inr = Math.max(99, Math.round(Number(inrMatch[1].replace(/,/g, "")) || 1499));
  else if (usdMatch?.[1]) inr = Math.max(199, Math.round(Number(usdMatch[1]) * 83));
  else if (aedMatch?.[1]) inr = Math.max(199, Math.round(Number(aedMatch[1]) * 22.5));

  const title =
    (lines[0] || `Instagram Release #${idx + 1}`)
      .replace(/(?:₹|rs\.?|inr|\$|aed)\s*[0-9][0-9.,]*(?:\s*\/-)?/gi, "")
      .replace(/\bprice\b[:\s-]*/gi, "")
      .replace(/^[-–—:\s]+|[-–—:\s]+$/g, "")
      .trim()
      .slice(0, 80) || `Instagram Release #${idx + 1}`;

  const inlineUrl = text.match(/https?:\/\/[^\s"'<>]+/i)?.[0];
  const resolvedThumb =
    imgUrl ||
    (inlineUrl && /\.(jpg|jpeg|png|webp)|unsplash\.com|cdninstagram\.com/i.test(inlineUrl)
      ? inlineUrl
      : FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length]);

  const m = 1 + Math.max(0, Math.min(100, bufferPct)) / 100;
  return {
    title,
    subtitle: lines[1]?.slice(0, 60) || "Instagram Release",
    description: cleanText.slice(0, 380) || title,
    thumbnail: resolvedThumb,
    optionTitle: "Edition",
    optionValues: ["Signature"],
    inr,
    usd: Math.max(9, Number((inr * 0.012 * m).toFixed(2))),
    aed: Math.max(29, Math.round(inr * 0.044 * m)),
    gbp: Math.max(8, Number((inr * 0.0095 * m).toFixed(2))),
    eur: Math.max(9, Number((inr * 0.011 * m).toFixed(2))),
  };
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || "preview");

    if (action === "import") {
      const items = Array.isArray(body.products) ? body.products : [];
      if (items.length === 0) {
        return NextResponse.json({ error: "No products provided for import" }, { status: 400 });
      }

      let importedCount = 0;
      let failedCount = 0;
      const errors: string[] = [];

      for (let i = 0; i < Math.min(items.length, 60); i++) {
        const it = items[i];
        const title = String(it.title || "").trim();
        if (!title) continue;
        const handleBase = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 32) || "ig-item";
        const handle = `${handleBase}-${Date.now().toString(36).slice(-4)}-${i + 1}`;
        const optTitle = String(it.optionTitle || "Edition");
        const optVals = Array.isArray(it.optionValues) && it.optionValues.length > 0 ? it.optionValues.map(String) : ["Signature"];
        const thumb = String(it.thumbnail || FALLBACK_IMAGES[i % FALLBACK_IMAGES.length]);

        const payload = {
          title,
          subtitle: String(it.subtitle || "Instagram Import"),
          description: String(it.description || title),
          handle,
          status: "published" as const,
          thumbnail: thumb,
          images: [{ url: thumb }],
          options: [{ title: optTitle, values: optVals }],
          variants: optVals.slice(0, 3).map((val: string, vIdx: number) => ({
            title: val,
            sku: `IG-${Date.now().toString(36).slice(-4).toUpperCase()}-${i + 1}-${vIdx + 1}`,
            options: { [optTitle]: val },
            prices: [
              { currency_code: "inr", amount: Math.max(1, Number(it.inr || 1499)) },
              { currency_code: "usd", amount: Math.max(1, Number(it.usd || 22)) },
              { currency_code: "aed", amount: Math.max(1, Number(it.aed || 79)) },
              { currency_code: "gbp", amount: Math.max(1, Number(it.gbp || 18)) },
              { currency_code: "eur", amount: Math.max(1, Number(it.eur || 20)) },
            ],
          })),
        };

        try {
          await medusaAdmin.createProduct(session.token, payload);
          importedCount++;
        } catch (err: any) {
          failedCount++;
          errors.push(`${title}: ${err?.message || "Plan limit or validation error"}`);
        }
      }

      return NextResponse.json({
        success: importedCount > 0,
        importedCount,
        failedCount,
        errors: errors.slice(0, 5),
      });
    }

    // Default: Preview / Scan from handle, Graph Token, posts_1.json, or Captions
    const handle = cleanHandle(String(body.instagramHandle || ""));
    const token = String(body.graphAccessToken || "").trim();
    const exportJson = body.exportJson;
    const catalogText = String(body.catalogText || "").trim();
    const bufferPct = Math.min(100, Math.max(0, Number(body.internationalBufferPct ?? 20)));

    let liveProfileFetched = false;
    let displayName = handle || "Instagram Store";
    let bio = "";
    let followersLabel = "";

    if (handle.length >= 2) {
      try {
        const res = await fetch(`https://www.instagram.com/${encodeURIComponent(handle)}/`, {
          headers: {
            "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
            accept: "text/html",
          },
          signal: AbortSignal.timeout(6000),
        });
        if (res.ok) {
          const html = await res.text();
          const ogTitle = decodeHtml(html.match(/<meta[^>]*property="og:title"[^>]*content="([^"]+)"/i)?.[1] || "");
          const metaDesc = decodeHtml(html.match(/<meta[^>]*name="description"[^>]*content="([^"]+)"/i)?.[1] || "");
          if (ogTitle || metaDesc) {
            liveProfileFetched = true;
            const nm = ogTitle.match(/^(.+?)\s*\(@/i);
            if (nm?.[1]) displayName = nm[1].trim();
            const st = metaDesc.match(/([0-9.,]+[KMB]?)\s+Followers/i);
            if (st?.[1]) followersLabel = st[1];
            const bm = metaDesc.match(/on Instagram:\s*"([\s\S]*)"$/i);
            bio = (bm?.[1] || metaDesc).trim();
          }
        }
      } catch {
        // Fallback smoothly
      }
    }

    let products: any[] = [];
    let note = "";

    if (token) {
      try {
        const gRes = await fetch(
          `https://graph.instagram.com/me/media?fields=id,caption,media_url,thumbnail_url,permalink&limit=50&access_token=${encodeURIComponent(token)}`,
          { signal: AbortSignal.timeout(8000) }
        );
        if (gRes.ok) {
          const gj: any = await gRes.json();
          const list = Array.isArray(gj?.data) ? gj.data : [];
          products = list.slice(0, 50).map((post: any, i: number) =>
            parsePostToProduct(String(post.caption || `IG Item #${i + 1}`), i, String(post.media_url || post.thumbnail_url || ""), bufferPct)
          );
          note = `Fetched ${products.length} real Instagram posts from Graph API.`;
        }
      } catch {
        note = "Could not connect to Instagram Graph API token.";
      }
    }

    if (products.length === 0 && exportJson) {
      const list = Array.isArray(exportJson)
        ? exportJson
        : Array.isArray(exportJson?.organic_media_media)
        ? exportJson.organic_media_media
        : Array.isArray(exportJson?.posts)
        ? exportJson.posts
        : [];
      products = list.slice(0, 50).map((entry: any, i: number) => {
        const mediaZero = Array.isArray(entry.media) ? entry.media[0] : entry;
        return parsePostToProduct(
          String(entry.title || mediaZero?.title || entry.caption || `IG Export #${i + 1}`),
          i,
          entry.imageUrl || mediaZero?.image_url || mediaZero?.media_url,
          bufferPct
        );
      });
      note = `Extracted ${products.length} products from uploaded JSON export.`;
    }

    if (products.length === 0 && catalogText.length >= 5) {
      let chunks = catalogText.split(/\r?\n\s*(?:---+|\r?\n)\s*/).map((s) => s.trim()).filter(Boolean);
      if (chunks.length === 1) {
        const lines = catalogText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
        if (lines.length >= 2) chunks = lines;
      }
      products = chunks.slice(0, 50).map((c, i) => parsePostToProduct(c, i, undefined, bufferPct));
      note = `Parsed ${products.length} products from pasted captions/catalog lines.`;
    }

    if (products.length === 0) {
      note = liveProfileFetched
        ? `Found Instagram profile "${displayName}" (${followersLabel || "Public"}). Paste captions, upload posts_1.json, or add your IG Graph Token to import all individual items.`
        : "Paste post captions + prices, upload posts_1.json, or enter an Instagram Graph Token to extract products.";
    }

    return NextResponse.json({
      profile: { handle: handle ? `@${handle}` : "", displayName, bio, followersLabel, liveProfileFetched },
      note,
      products,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to process Instagram import" },
      { status: 500 }
    );
  }
}
