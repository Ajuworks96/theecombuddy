import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { medusaAdmin } from "@/lib/medusa-admin-client";

export const dynamic = "force-dynamic";

const MEDUSA_BACKEND_URL = (
  process.env.MEDUSA_BACKEND_URL ||
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
  "http://localhost:9000"
).replace(/\/$/, "");

const STOREFRONT_URL = (
  process.env.NEXT_PUBLIC_STOREFRONT_URL || "https://the-ecom-buddy-storefront.vercel.app"
).replace(/\/$/, "");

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

function unwrapProxyUrl(srcUrl: string): string {
  const clean = String(srcUrl || "").trim();
  if (clean.startsWith("/api/saas/image-proxy?")) {
    try {
      const qs = new URLSearchParams(clean.split("?")[1] || "");
      const inner = qs.get("url");
      if (inner && /^https:\/\//i.test(inner)) return inner;
    } catch {
      return clean;
    }
  }
  return clean;
}

function stripInstagramNoise(text: string): string {
  return String(text || "")
    .replace(/#[a-z0-9_]+/gi, "")
    .replace(/\b(dm\s*(us|now|for\s+price|to\s+order)|link\s+in\s+bio|comment\s+"?[a-z0-9]+"?|worldwide\s+shipping|free\s+shipping|cod\s+available|order\s+on\s+whatsapp)\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function parsePostToProduct(
  rawText: string,
  idx: number,
  imgUrl?: string,
  bufferPct = 20,
  sourceType = "batch_caption"
) {
  const text = String(rawText || "").trim();
  const cleanText = stripInstagramNoise(text);
  const lines = cleanText
    .split(/\r?\n|•|\|/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 2 && !/^https?:\/\//i.test(l));

  let inr = 1499;
  const inrMatch =
    cleanText.match(/(?:₹|rs\.?|inr)\s*([0-9][0-9,]{1,6})/i) ||
    cleanText.match(/([0-9][0-9,]{2,6})\s*\/-/) ||
    cleanText.match(/\bprice[:\s-]+([0-9][0-9,]{2,6})\b/i);
  const usdMatch = cleanText.match(/\$\s*([0-9]+(?:\.[0-9]{1,2})?)/);
  const aedMatch = cleanText.match(/aed\s*([0-9]+(?:\.[0-9]{1,2})?)/i);
  const gbpMatch = cleanText.match(/£\s*([0-9]+(?:\.[0-9]{1,2})?)/);
  const eurMatch = cleanText.match(/€\s*([0-9]+(?:\.[0-9]{1,2})?)/);

  if (inrMatch?.[1]) inr = Math.max(99, Math.round(Number(inrMatch[1].replace(/,/g, "")) || 1499));
  else if (usdMatch?.[1]) inr = Math.max(199, Math.round(Number(usdMatch[1]) * 83));
  else if (aedMatch?.[1]) inr = Math.max(199, Math.round(Number(aedMatch[1]) * 22.5));
  else if (gbpMatch?.[1]) inr = Math.max(199, Math.round(Number(gbpMatch[1]) * 105));
  else if (eurMatch?.[1]) inr = Math.max(199, Math.round(Number(eurMatch[1]) * 90));

  const title =
    (lines[0] || `Instagram Release #${idx + 1}`)
      .replace(/(?:₹|rs\.?|inr|\$|aed|£|€)\s*[0-9][0-9.,]*(?:\s*\/-)?/gi, "")
      .replace(/\bprice\b[:\s-]*/gi, "")
      .replace(/^[-–—:\s]+|[-–—:\s]+$/g, "")
      .trim()
      .slice(0, 80) || `Instagram Release #${idx + 1}`;

  const inlineUrl = text.match(/https?:\/\/[^\s"'<>]+/i)?.[0];
  const hasRealInline =
    inlineUrl && /\.(jpg|jpeg|png|webp)(\?|$)|unsplash\.com|cdninstagram\.com|fbcdn\.net/i.test(inlineUrl);
  const hasExplicitImg = Boolean(
    imgUrl && (imgUrl.startsWith("data:image/") || /^https?:\/\//i.test(imgUrl) || imgUrl.startsWith("/api/media/"))
  );
  const resolvedThumb = hasExplicitImg
    ? String(imgUrl)
    : hasRealInline
    ? inlineUrl!
    : FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length];

  let optionTitle = "Edition";
  let optionValues = ["Signature"];
  const sizeMatch = cleanText.match(/(?:sizes?|available in)\s*[:\-]?\s*([xsml,\s\/0-9-]{2,28})/i);
  const volMatch = cleanText.match(/\b(\d+\s?(?:ml|g|kg|oz|inch))\b/gi);
  if (sizeMatch?.[1]) {
    const tokens = sizeMatch[1]
      .split(/[,\/|\s]+/)
      .map((s) => s.trim().toUpperCase())
      .filter((s) => /^(XS|S|M|L|XL|XXL|FREE|\d{2})$/.test(s));
    if (tokens.length > 0) {
      optionTitle = "Size";
      optionValues = [...new Set(tokens)].slice(0, 5);
    }
  } else if (volMatch && volMatch.length >= 1) {
    optionTitle = "Size";
    optionValues = [...new Set(volMatch.map((v) => v.trim()))].slice(0, 4);
  }

  const m = 1 + Math.max(0, Math.min(100, bufferPct)) / 100;
  return {
    title,
    subtitle: lines[1]?.slice(0, 60) || "Instagram Release",
    description: cleanText.slice(0, 380) || title,
    thumbnail: resolvedThumb,
    optionTitle,
    optionValues,
    sourceType,
    isPlaceholderImage: !(hasExplicitImg || hasRealInline),
    inr,
    usd: Math.max(9, Number((inr * 0.012 * m).toFixed(2))),
    aed: Math.max(29, Math.round(inr * 0.044 * m)),
    gbp: Math.max(8, Number((inr * 0.0095 * m).toFixed(2))),
    eur: Math.max(9, Number((inr * 0.011 * m).toFixed(2))),
  };
}

async function persistMediaToBackend(token: string, rawUrl: string, idx: number): Promise<string> {
  const clean = unwrapProxyUrl(String(rawUrl || "").trim());
  if (!clean) return FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length];
  if (clean.startsWith("/api/media/")) return clean;

  let mimeType = "";
  let dataBase64 = "";
  let filename = `ig_import_${idx + 1}.jpg`;

  if (clean.startsWith("data:image/")) {
    const m = clean.match(/^data:(image\/[a-z0-9.+-]+);base64,(.+)$/i);
    if (!m) return FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length];
    mimeType = m[1].toLowerCase() === "image/jpg" ? "image/jpeg" : m[1].toLowerCase();
    dataBase64 = m[2];
    filename = `ig_import_${idx + 1}.${mimeType.includes("png") ? "png" : mimeType.includes("webp") ? "webp" : "jpg"}`;
  } else if (/^https:\/\/[^/]*(cdninstagram\.com|fbcdn\.net|instagram\.com)/i.test(clean)) {
    try {
      const res = await fetch(clean, {
        headers: {
          "user-agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36",
          accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        },
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        const ct = (res.headers.get("content-type") || "image/jpeg").split(";")[0].trim().toLowerCase();
        if (ct.startsWith("image/")) {
          const buf = Buffer.from(await res.arrayBuffer());
          if (buf.length > 0 && buf.length <= 4 * 1024 * 1024) {
            mimeType = ct;
            dataBase64 = buf.toString("base64");
            filename = `ig_cdn_${idx + 1}.${ct.includes("png") ? "png" : ct.includes("webp") ? "webp" : "jpg"}`;
          }
        }
      }
    } catch {
      return clean;
    }
  } else {
    return clean;
  }

  if (!dataBase64) return FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length];

  try {
    const uploadRes = await fetch(`${MEDUSA_BACKEND_URL}/admin/theme-media`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        filename,
        mimeType,
        assetType: "product",
        dataBase64,
      }),
      cache: "no-store",
    });
    if (uploadRes.ok) {
      const data: any = await uploadRes.json().catch(() => ({}));
      if (data?.id) return `/api/media/${data.id}`;
    }
  } catch {
    // Non-fatal fallback
  }

  return clean.startsWith("data:") ? FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length] : clean;
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || "preview");
    const bufferPct = Math.min(100, Math.max(0, Number(body.internationalBufferPct ?? 20)));

    // 1. AI Screenshot / Product Photo Extraction (reuses Storefront Vision endpoint)
    if (action === "extract_screenshots") {
      const images = Array.isArray(body.images) ? body.images : [];
      if (images.length === 0) {
        return NextResponse.json(
          { error: "Upload at least one Instagram screenshot or product photo." },
          { status: 400 }
        );
      }

      const sfRes = await fetch(`${STOREFRONT_URL}/api/saas/instagram-import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "extract_screenshots",
          images,
          internationalBufferPct: bufferPct,
        }),
        signal: AbortSignal.timeout(45000),
      });
      const sfJson: any = await sfRes.json().catch(() => ({}));
      if (!sfRes.ok || !Array.isArray(sfJson.products)) {
        return NextResponse.json(
          { error: sfJson.error || "Could not analyze uploaded photos right now." },
          { status: sfRes.status || 502 }
        );
      }

      return NextResponse.json({
        profile: sfJson.profile || null,
        realProductsImported: true,
        aiProvider: sfJson.aiProvider,
        note: sfJson.timelineNote || `Extracted ${sfJson.products.length} product(s) from your uploaded photos.`,
        products: sfJson.products.map((p: any) => ({
          title: p.title,
          subtitle: p.subtitle,
          description: p.description,
          thumbnail: p.thumbnail,
          optionTitle: p.optionTitle || "Edition",
          optionValues: Array.isArray(p.optionValues) && p.optionValues.length > 0 ? p.optionValues : ["Standard"],
          sourceType: p.sourceType || "instagram_vision",
          isPlaceholderImage: Boolean(p.isPlaceholderImage),
          inr: Number(p.prices?.inr ?? p.inr ?? 1499),
          usd: Number(p.prices?.usd ?? p.usd ?? 22),
          aed: Number(p.prices?.aed ?? p.aed ?? 79),
          gbp: Number(p.prices?.gbp ?? p.gbp ?? 18),
          eur: Number(p.prices?.eur ?? p.eur ?? 20),
        })),
      });
    }

    // 2. Publish Selected Products into Tenant Catalog with Persistent PostgreSQL Media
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

        const handleBase =
          title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "")
            .slice(0, 32) || "ig-item";
        const handle = `${handleBase}-${Date.now().toString(36).slice(-4)}-${i + 1}`;
        const optTitle = String(it.optionTitle || "Edition").trim() || "Edition";
        const optVals =
          Array.isArray(it.optionValues) && it.optionValues.length > 0
            ? it.optionValues.map((v: any) => String(v).trim()).filter(Boolean).slice(0, 5)
            : ["Signature"];
        const persistedThumb = await persistMediaToBackend(
          session.token,
          String(it.thumbnail || FALLBACK_IMAGES[i % FALLBACK_IMAGES.length]),
          i
        );

        const payload = {
          title,
          subtitle: String(it.subtitle || "Instagram Import"),
          description: String(it.description || title),
          handle,
          status: "published" as const,
          thumbnail: persistedThumb,
          images: [{ url: persistedThumb }],
          options: [{ title: optTitle, values: optVals.length > 0 ? optVals : ["Signature"] }],
          variants: (optVals.length > 0 ? optVals : ["Signature"]).slice(0, 3).map((val: string, vIdx: number) => ({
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

    // 3. Default: Preview / Scan from handle, Graph Token, posts_1.json, or Captions
    const handle = cleanHandle(String(body.instagramHandle || ""));
    const token = String(body.graphAccessToken || "").trim();
    const exportJson = body.exportJson;
    const catalogText = String(body.catalogText || "").trim();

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
    let warning: string | null = null;

    if (token) {
      try {
        const gRes = await fetch(
          `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=50&access_token=${encodeURIComponent(token)}`,
          { signal: AbortSignal.timeout(8000) }
        );
        const gj: any = await gRes.json().catch(() => ({}));
        if (gRes.ok) {
          const list = Array.isArray(gj?.data) ? gj.data : [];
          if (list.length > 0) {
            products = list.slice(0, 50).map((post: any, i: number) =>
              parsePostToProduct(
                String(post.caption || `IG Item #${i + 1}`),
                i,
                String(post.media_url || post.thumbnail_url || ""),
                bufferPct,
                "instagram_graph"
              )
            );
            note = `Fetched ${products.length} real Instagram posts & photos from Meta Graph API.`;
          } else {
            warning = "Meta Graph API connected, but 0 posts were returned for this account.";
          }
        } else {
          warning = `Meta Graph API rejected the token: ${gj?.error?.message || `HTTP ${gRes.status}`}`;
        }
      } catch {
        warning = "Could not reach Meta Instagram Graph API. Check your token or try Screenshot / Photo Import.";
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
      if (list.length > 0) {
        products = list.slice(0, 50).map((entry: any, i: number) => {
          const mediaZero = Array.isArray(entry.media) ? entry.media[0] : entry;
          return parsePostToProduct(
            String(entry.title || mediaZero?.title || entry.caption || entry.string_list_data?.[0]?.value || `IG Export #${i + 1}`),
            i,
            entry.imageUrl || mediaZero?.image_url || mediaZero?.media_url,
            bufferPct,
            "instagram_export"
          );
        });
        const missingPhotos = products.filter((p) => p.isPlaceholderImage).length;
        note =
          missingPhotos > 0
            ? `Extracted ${products.length} products from posts_1.json (${missingPhotos} need photos—attach real product photos right inside the preview table!).`
            : `Extracted ${products.length} products with photos from posts_1.json.`;
      } else {
        warning = "Uploaded JSON did not contain posts. Choose Meta's content/posts_1.json file.";
      }
    }

    if (products.length === 0 && catalogText.length >= 5) {
      let chunks = catalogText.split(/\r?\n\s*(?:---+|\r?\n)\s*/).map((s) => s.trim()).filter(Boolean);
      if (chunks.length === 1) {
        const lines = catalogText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
        if (lines.length >= 2) chunks = lines;
      }
      products = chunks.slice(0, 50).map((c, i) => parsePostToProduct(c, i, undefined, bufferPct, "batch_caption"));
      const missingPhotos = products.filter((p) => p.isPlaceholderImage).length;
      note =
        missingPhotos > 0
          ? `Parsed ${products.length} products from pasted captions. Click Upload Photo on each row (or use AI Photo/Screenshot Import) to attach your real photos!`
          : `Parsed ${products.length} complete products with photos.`;
    }

    if (products.length === 0) {
      note =
        (warning ? `${warning} ` : "") +
        (liveProfileFetched
          ? `Found Instagram profile "${displayName}" (${followersLabel || "Public"}), but Instagram blocks reading individual posts without login. Use "Upload Photos / Screenshots", paste captions, upload posts_1.json, or add a valid IG Graph Token.`
          : "Use \"Upload Photos / Screenshots\" (fastest with AI!), paste post captions + prices, upload posts_1.json, or connect a valid Instagram Graph Token.");
    }

    return NextResponse.json({
      profile: { handle: handle ? `@${handle}` : "", displayName, bio, followersLabel, liveProfileFetched },
      note,
      warning,
      products,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to process Instagram import" },
      { status: 500 }
    );
  }
}
