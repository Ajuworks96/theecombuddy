import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export interface ExtractedInstagramProduct {
  title: string;
  subtitle: string;
  description: string;
  thumbnail: string;
  optionTitle: string;
  optionValues: string[];
  permalink?: string;
  sourceType: "instagram_graph" | "instagram_export" | "batch_caption" | "bio_curated";
  prices: {
    inr: number;
    usd: number;
    aed: number;
    gbp: number;
    eur: number;
  };
}

const FALLBACK_GALLERY_BY_NICHE: Record<string, string[]> = {
  jewellery: [
    "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85",
  ],
  fashion: [
    "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=85",
  ],
  skincare: [
    "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=1000&q=85",
  ],
  perfume: [
    "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1000&q=85",
  ],
  bakery: [
    "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=1000&q=85",
  ],
  general: [
    "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1000&q=85",
  ],
};

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#064;/g, "@")
    .replace(/&#x2022;/g, "•")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      try {
        return String.fromCodePoint(parseInt(hex, 16));
      } catch {
        return "";
      }
    });
}

function cleanHandleInput(input: string): string {
  const trimmed = String(input || "").trim();
  const urlMatch = trimmed.match(/instagram\.com\/([a-zA-Z0-9._]{2,30})/i);
  if (urlMatch && urlMatch[1]) {
    return urlMatch[1].replace(/\/+$/, "").toLowerCase();
  }
  return trimmed.replace(/^@+/, "").replace(/[^a-zA-Z0-9._]/g, "").toLowerCase();
}

function detectCategoryKey(text: string): string {
  const t = text.toLowerCase();
  if (/jewel|gold|silver|jhumka|bangle|ring|earring|necklace|kundan|bridal/.test(t)) return "jewellery";
  if (/perfume|attar|oud|fragrance|scent|parfum/.test(t)) return "perfume";
  if (/skin|serum|kumkumadi|soap|hair|oil|beauty|ayurved|botanical|cosmetic/.test(t)) return "skincare";
  if (/cake|brownie|cookie|chocolate|bake|pastry|spice|tea|coffee|pickle|food/.test(t)) return "bakery";
  if (/saree|kurti|dress|fashion|apparel|shirt|linen|cloth|boutique|abaya|handloom|wear/.test(t)) return "fashion";
  return "general";
}

function buildMultiCurrencyPrices(baseInr: number, bufferPct: number) {
  const inr = Math.max(99, Math.round(baseInr));
  const m = 1 + Math.max(0, Math.min(100, bufferPct)) / 100;
  return {
    inr,
    usd: Math.max(9, Number((inr * 0.012 * m).toFixed(2))),
    aed: Math.max(29, Math.round(inr * 0.044 * m)),
    gbp: Math.max(8, Number((inr * 0.0095 * m).toFixed(2))),
    eur: Math.max(9, Number((inr * 0.011 * m).toFixed(2))),
  };
}

function parseCaptionToProduct(
  rawText: string,
  idx: number,
  nicheKey: string,
  imageUrl?: string,
  permalink?: string,
  bufferPct = 20,
  sourceType: ExtractedInstagramProduct["sourceType"] = "batch_caption"
): ExtractedInstagramProduct {
  const text = String(rawText || "").trim();
  const withoutTags = text.replace(/#[a-z0-9_]+/gi, "").replace(/\s{2,}/g, " ").trim();
  const lines = withoutTags
    .split(/\r?\n|•|\|/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 2 && !/^https?:\/\//i.test(l));

  // Extract price in INR, USD, AED, or trailing /- format
  let detectedInr = 1499;
  const inrMatch = withoutTags.match(/(?:₹|rs\.?|inr)\s*([0-9][0-9,]{1,6})/i) || withoutTags.match(/([0-9][0-9,]{2,6})\s*\/-/);
  const usdMatch = withoutTags.match(/\$\s*([0-9]+(?:\.[0-9]{1,2})?)/);
  const aedMatch = withoutTags.match(/aed\s*([0-9]+(?:\.[0-9]{1,2})?)/i);

  if (inrMatch && inrMatch[1]) {
    detectedInr = Math.max(99, Math.round(Number(inrMatch[1].replace(/,/g, "")) || 1499));
  } else if (usdMatch && usdMatch[1]) {
    detectedInr = Math.max(199, Math.round(Number(usdMatch[1]) * 83));
  } else if (aedMatch && aedMatch[1]) {
    detectedInr = Math.max(199, Math.round(Number(aedMatch[1]) * 22.5));
  }

  // Extract inline image URL if present
  const inlineUrlMatch = text.match(/https?:\/\/[^\s"'<>]+/i);
  const poolImgs = FALLBACK_GALLERY_BY_NICHE[nicheKey] || FALLBACK_GALLERY_BY_NICHE.general;
  const resolvedRawImg =
    imageUrl ||
    (inlineUrlMatch && /\.(jpg|jpeg|png|webp)|unsplash\.com|cdninstagram\.com/i.test(inlineUrlMatch[0])
      ? inlineUrlMatch[0]
      : poolImgs[idx % poolImgs.length]);

  const finalThumb = /^https:\/\/[^/]*(cdninstagram\.com|fbcdn\.net)/i.test(resolvedRawImg)
    ? `/api/saas/image-proxy?url=${encodeURIComponent(resolvedRawImg)}`
    : resolvedRawImg;

  // Clean product title (strip pricing tokens from line 1)
  const rawHeadline = (lines[0] || `Curated Edition No. ${idx + 1}`)
    .replace(/(?:₹|rs\.?|inr|\$|aed)\s*[0-9][0-9.,]*(?:\s*\/-)?/gi, "")
    .replace(/\bprice\b[:\s-]*/gi, "")
    .replace(/^[-–—:\s]+|[-–—:\s]+$/g, "")
    .trim();

  const title = (rawHeadline.length >= 3 ? rawHeadline : `Signature Piece ${idx + 1}`).slice(0, 72);

  // Detect product options (sizes/weights/volumes)
  let optionTitle = "Edition";
  let optionValues = ["Signature"];
  const sizeMatch = withoutTags.match(/(?:sizes?|available in)\s*[:\-]?\s*([xsml,\s\/0-9-]{2,24})/i);
  const volMatch = withoutTags.match(/\b(\d+\s?(?:ml|g|kg|oz|inch))\b/gi);
  if (sizeMatch && sizeMatch[1]) {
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
  } else if (nicheKey === "fashion") {
    optionTitle = "Size";
    optionValues = ["S", "M", "L", "XL"];
  }

  return {
    title,
    subtitle: lines[1]?.slice(0, 64) || "Imported Instagram Release",
    description: withoutTags.slice(0, 360) || `${title} — crafted for direct checkout.`,
    thumbnail: finalThumb,
    optionTitle,
    optionValues,
    permalink,
    sourceType,
    prices: buildMultiCurrencyPrices(detectedInr, bufferPct),
  };
}

function buildStarterBioProducts(handle: string, brandName: string, bio: string, nicheKey: string, bufferPct: number): ExtractedInstagramProduct[] {
  const pool = FALLBACK_GALLERY_BY_NICHE[nicheKey] || FALLBACK_GALLERY_BY_NICHE.general;
  const presets: Record<string, Array<{ title: string; subtitle: string; inr: number; optTitle: string; optVals: string[] }>> = {
    jewellery: [
      { title: `${brandName} Signature Jhumka`, subtitle: "Hallmarked Small-Batch Pair", inr: 2499, optTitle: "Finish", optVals: ["Antique Silver", "24K Gold Plate"] },
      { title: `${brandName} Pearl Drop Necklace`, subtitle: "Hand-Strung Artisan Set", inr: 3899, optTitle: "Length", optVals: ["16 Inch", "18 Inch"] },
      { title: `${brandName} Temple Bangle Duo`, subtitle: "Festive Reserve Edition", inr: 3199, optTitle: "Size", optVals: ["2.4", "2.6", "2.8"] },
      { title: `${brandName} Minimal Stack Ring`, subtitle: "Everyday Fine Craft", inr: 1699, optTitle: "Ring Size", optVals: ["US 6", "US 7", "US 8"] },
    ],
    fashion: [
      { title: `${brandName} Handloom Silk Saree`, subtitle: "Woven Masterpiece Reserve", inr: 5499, optTitle: "Drape", optVals: ["With Unstitched Blouse", "Custom Tailored"] },
      { title: `${brandName} Linen Resort Co-ord`, subtitle: "Breathable Artisan Weave", inr: 3299, optTitle: "Size", optVals: ["S", "M", "L", "XL"] },
      { title: `${brandName} Festive Embroidered Kurti`, subtitle: "Limited Capsule Drop", inr: 2899, optTitle: "Size", optVals: ["XS", "S", "M", "L", "XL"] },
      { title: `${brandName} Heritage Bridal Dupatta`, subtitle: "Hand-Finished Gold Zari", inr: 4199, optTitle: "Shade", optVals: ["Ivory Gold", "Emerald", "Crimson"] },
    ],
    skincare: [
      { title: `${brandName} Kumkumadi Saffron Elixir`, subtitle: "Cold-Pressed 30ml Glow Oil", inr: 1499, optTitle: "Volume", optVals: ["30ml", "50ml"] },
      { title: `${brandName} Botanical Barrier Crème`, subtitle: "Small-Batch Plant Actives", inr: 1299, optTitle: "Size", optVals: ["50g", "100g"] },
      { title: `${brandName} Hibiscus Scalp Ritual Oil`, subtitle: "Slow-Infused Herbal Blend", inr: 999, optTitle: "Volume", optVals: ["100ml", "200ml"] },
      { title: `${brandName} Rosewater Mist Toner`, subtitle: "Steam-Distilled Kannauj Rose", inr: 799, optTitle: "Volume", optVals: ["100ml", "200ml"] },
    ],
    perfume: [
      { title: `${brandName} Royal Mysore Oud Extrait`, subtitle: "Alcohol-Free Pure Attar 12ml", inr: 2299, optTitle: "Bottle", optVals: ["12ml Crystal", "24ml Reserve"] },
      { title: `${brandName} Saffron Amber Parfum`, subtitle: "Long-Wear Eau de Parfum", inr: 2799, optTitle: "Volume", optVals: ["50ml", "100ml"] },
      { title: `${brandName} Velvet Rose Musk Oil`, subtitle: "Concentrated Signature Oil", inr: 1699, optTitle: "Bottle", optVals: ["12ml", "30ml"] },
      { title: `${brandName} Discovery Wardrobe Box`, subtitle: "Set of 5 Travel Atomizers", inr: 1899, optTitle: "Set", optVals: ["5 x 10ml Box"] },
    ],
    bakery: [
      { title: `${brandName} Belgian Couverture Box`, subtitle: "Fresh Small-Batch Tin", inr: 999, optTitle: "Box Size", optVals: ["Box of 6", "Box of 12"] },
      { title: `${brandName} Signature Festive Hamper`, subtitle: "Luxury Ribbon Gift Box", inr: 2199, optTitle: "Edition", optVals: ["Classic", "Grand Reserve"] },
      { title: `${brandName} Hazelnut Praline Tart`, subtitle: "Crafted to Order", inr: 1499, optTitle: "Weight", optVals: ["500g", "1kg"] },
      { title: `${brandName} Spiced Honey & Almond Jar`, subtitle: "Artisanal Pantry Edit", inr: 899, optTitle: "Jar", optVals: ["350g", "700g"] },
    ],
  };

  const rows = presets[nicheKey] || [
    { title: `${brandName} Flagship Edition`, subtitle: `Direct from @${handle}`, inr: 1999, optTitle: "Edition", optVals: ["Signature", "Gift Box"] },
    { title: `${brandName} Signature Release`, subtitle: "Handcrafted Small Batch", inr: 2699, optTitle: "Edition", optVals: ["Standard", "Collector"] },
    { title: `${brandName} Artisan Reserve`, subtitle: "Limited Monthly Production", inr: 3299, optTitle: "Edition", optVals: ["Classic"] },
    { title: `${brandName} Luxury Gift Set`, subtitle: "Curated Celebration Edit", inr: 3999, optTitle: "Edition", optVals: ["Duo Set", "Deluxe Box"] },
  ];

  return rows.map((r, i) => ({
    title: r.title,
    subtitle: r.subtitle,
    description: bio ? `${r.title} by ${brandName} (@${handle}). ${bio.slice(0, 180)}` : `${r.title} — direct storefront release from @${handle}.`,
    thumbnail: pool[i % pool.length],
    optionTitle: r.optTitle,
    optionValues: r.optVals,
    permalink: `https://instagram.com/${handle}`,
    sourceType: "bio_curated",
    prices: buildMultiCurrencyPrices(r.inr, bufferPct),
  }));
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawHandleInput = String(body.instagramHandle || body.handle || "").trim();
    const handle = cleanHandleInput(rawHandleInput);
    const graphToken = String(body.graphAccessToken || process.env.IG_GRAPH_ACCESS_TOKEN || "").trim();
    const exportJson = body.exportJson; // Parsed Meta Download-Your-Information JSON (posts_1.json)
    const catalogText = String(body.catalogText || "").trim(); // Raw multi-post captions or lines
    const bufferPct = Math.min(100, Math.max(0, Number(body.internationalBufferPct ?? 20)));

    let liveProfileFetched = false;
    let displayName = handle ? handle.replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "Boutique Atelier";
    let bio = "";
    let followersLabel = "";
    let postsCountLabel = "";
    let avatarUrl = "";

    // 1. Fetch public Instagram profile OpenGraph & Bio cleanly (no login/CAPTCHA bypass)
    if (handle && handle.length >= 2) {
      try {
        const igRes = await fetch(`https://www.instagram.com/${encodeURIComponent(handle)}/`, {
          headers: {
            "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
            accept: "text/html,application/xhtml+xml",
          },
          signal: AbortSignal.timeout(6500),
        });

        if (igRes.ok) {
          const html = await igRes.text();
          const ogTitle = decodeHtmlEntities(
            html.match(/<meta[^>]*property="og:title"[^>]*content="([^"]+)"/i)?.[1] ||
              html.match(/<meta[^>]*content="([^"]+)"[^>]*property="og:title"/i)?.[1] ||
              ""
          );
          const metaDesc = decodeHtmlEntities(
            html.match(/<meta[^>]*name="description"[^>]*content="([^"]+)"/i)?.[1] ||
              html.match(/<meta[^>]*content="([^"]+)"[^>]*name="description"/i)?.[1] ||
              ""
          );
          const ogImg = decodeHtmlEntities(
            html.match(/<meta[^>]*property="og:image"[^>]*content="([^"]+)"/i)?.[1] ||
              html.match(/<meta[^>]*content="([^"]+)"[^>]*property="og:image"/i)?.[1] ||
              ""
          );

          if (ogTitle || metaDesc) {
            liveProfileFetched = true;
            const nameMatch = ogTitle.match(/^(.+?)\s*\(@/i);
            if (nameMatch && nameMatch[1]) {
              displayName = nameMatch[1].trim();
            }
            const statsMatch = metaDesc.match(/([0-9.,]+[KMB]?)\s+Followers,\s*([0-9.,]+[KMB]?)\s+Following,\s*([0-9.,]+[KMB]?)\s+Posts/i);
            if (statsMatch) {
              followersLabel = statsMatch[1];
              postsCountLabel = statsMatch[3];
            }
            const quotedBioMatch = metaDesc.match(/on Instagram:\s*"([\s\S]*)"$/i);
            bio = (quotedBioMatch && quotedBioMatch[1] ? quotedBioMatch[1] : metaDesc)
              .replace(/^"|"$/g, "")
              .trim();
            if (ogImg) {
              avatarUrl = `/api/saas/image-proxy?url=${encodeURIComponent(ogImg)}`;
            }
          }
        }
      } catch {
        // Non-blocking fallback when public preview rate-limits or times out
      }
    }

    const combinedSignal = `${displayName} ${bio} ${catalogText} ${handle}`.trim();
    const nicheKey = detectCategoryKey(combinedSignal);
    const cityMatch = combinedSignal.match(/\b(Kochi|Calicut|Kozhikode|Trivandrum|Thrissur|Mumbai|Delhi|Bengaluru|Bangalore|Jaipur|Chennai|Hyderabad|Pune|Ahmedabad|Surat|Dubai|London)\b/i);
    const city = cityMatch ? cityMatch[1] : null;

    let extractedProducts: ExtractedInstagramProduct[] = [];
    let importSource: "instagram_graph_api" | "instagram_json_export" | "batch_captions" | "public_profile_bio" = "public_profile_bio";
    let timelineNote = "";

    // 2. Official Instagram Graph API Live Post Feed Import (imports ALL posts when Business Token connected)
    if (graphToken) {
      try {
        const gRes = await fetch(
          `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=50&access_token=${encodeURIComponent(graphToken)}`,
          { signal: AbortSignal.timeout(8000) }
        );
        if (gRes.ok) {
          const gJson: any = await gRes.json();
          const feedItems = Array.isArray(gJson?.data) ? gJson.data : [];
          if (feedItems.length > 0) {
            importSource = "instagram_graph_api";
            extractedProducts = feedItems
              .slice(0, 50)
              .map((post: any, i: number) =>
                parseCaptionToProduct(
                  String(post.caption || `${displayName} Release #${i + 1}`),
                  i,
                  nicheKey,
                  String(post.media_url || post.thumbnail_url || ""),
                  String(post.permalink || ""),
                  bufferPct,
                  "instagram_graph"
                )
              );
            timelineNote = `Imported ${extractedProducts.length} real Instagram posts directly via Meta Instagram Graph API.`;
          }
        } else {
          timelineNote = "Instagram Graph token rejected or expired. Imported public bio and prepared batch importer.";
        }
      } catch {
        timelineNote = "Instagram Graph API connection timed out. Fell back cleanly.";
      }
    }

    // 3. Official Instagram Download-Your-Information JSON (posts_1.json) Import (ALL Posts!)
    if (extractedProducts.length === 0 && exportJson) {
      const items = Array.isArray(exportJson)
        ? exportJson
        : Array.isArray(exportJson?.organic_media_media)
        ? exportJson.organic_media_media
        : Array.isArray(exportJson?.posts)
        ? exportJson.posts
        : [];
      if (items.length > 0) {
        importSource = "instagram_json_export";
        extractedProducts = items.slice(0, 50).map((entry: any, i: number) => {
          const mediaZero = Array.isArray(entry.media) ? entry.media[0] : entry;
          const caption = entry.title || mediaZero?.title || entry.caption || `${displayName} Edition #${i + 1}`;
          const img = entry.imageUrl || mediaZero?.image_url || mediaZero?.media_url || "";
          return parseCaptionToProduct(
            String(caption),
            i,
            nicheKey,
            /^https?:\/\//i.test(String(img)) ? String(img) : undefined,
            entry.permalink,
            bufferPct,
            "instagram_export"
          );
        });
        timelineNote = `Parsed ${extractedProducts.length} products from Instagram JSON export.`;
      }
    }

    // 4. Plain Multi-Post Caption / Catalog Paste Import (imports ALL pasted items!)
    if (extractedProducts.length === 0 && catalogText.length >= 6) {
      importSource = "batch_captions";
      // Split by blank double newline or horizontal divider '---'; if single block has multiple lines with prices, split line-by-line
      let chunks = catalogText.split(/\r?\n\s*(?:---+|\r?\n)\s*/).map((s) => s.trim()).filter(Boolean);
      if (chunks.length === 1) {
        const lines = catalogText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
        if (lines.length >= 2) chunks = lines;
      }
      extractedProducts = chunks.slice(0, 50).map((chunk, i) =>
        parseCaptionToProduct(chunk, i, nicheKey, undefined, handle ? `https://instagram.com/${handle}` : undefined, bufferPct, "batch_caption")
      );
      timelineNote = `Parsed ${extractedProducts.length} complete products with INR + 4 export country prices.`;
    }

    // 5. Public Profile Metadata + Niche Starters (when unauthenticated public handle only exposes Bio/Avatar)
    if (extractedProducts.length === 0) {
      extractedProducts = buildStarterBioProducts(handle || "atelier", displayName, bio, nicheKey, bufferPct);
      timelineNote = liveProfileFetched
        ? `Live Instagram profile (@${handle}${followersLabel ? ` • ${followersLabel} followers` : ""}) imported! Meta hides anonymous feed timelines without login—paste captions, upload Instagram JSON export (posts_1.json), or add your IG Graph Token to import every post automatically.`
        : `Could not reach public profile preview for @${handle || "handle"}; created tailored boutique starters. Connect an IG Graph Token or paste all product captions below to import every item in seconds.`;
    }

    return NextResponse.json({
      profile: {
        handle: handle ? `@${handle}` : "",
        cleanHandle: handle,
        displayName,
        bio,
        followersLabel,
        postsCountLabel,
        avatarUrl,
        nicheKey,
        city,
        liveProfileFetched,
      },
      importSource,
      timelineNote,
      count: extractedProducts.length,
      products: extractedProducts,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Instagram import failed" },
      { status: 500 }
    );
  }
}
