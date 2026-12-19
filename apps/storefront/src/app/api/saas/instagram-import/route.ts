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
  sourceType:
    | "instagram_graph"
    | "instagram_export"
    | "instagram_vision"
    | "batch_caption"
    | "bio_curated";
  isPlaceholderImage?: boolean;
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
  if (/jewel|gold|silver|jhumka|bangle|ring|earring|necklace|kundan|bridal|chain|bracelet/.test(t)) return "jewellery";
  if (/perfume|attar|oud|fragrance|scent|parfum|mist/.test(t)) return "perfume";
  if (/skin|serum|kumkumadi|soap|hair|oil|beauty|ayurved|botanical|cosmetic|cream|lotion/.test(t)) return "skincare";
  if (/cake|brownie|cookie|chocolate|bake|pastry|spice|tea|coffee|pickle|food|snack/.test(t)) return "bakery";
  if (/saree|kurti|dress|fashion|apparel|shirt|linen|cloth|boutique|abaya|handloom|wear|hoodie|t-shirt|jeans/.test(t)) return "fashion";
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

function stripInstagramNoise(text: string): string {
  return String(text || "")
    .replace(/#[a-z0-9_]+/gi, "")
    .replace(/\b(dm\s*(us|now|for\s+price|to\s+order)|link\s+in\s+bio|comment\s+"?[a-z0-9]+"?|worldwide\s+shipping|free\s+shipping|cod\s+available|order\s+on\s+whatsapp)\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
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
  const withoutTags = stripInstagramNoise(text);
  const lines = withoutTags
    .split(/\r?\n|•|\|/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 2 && !/^https?:\/\//i.test(l));

  let detectedInr = 1499;
  const inrMatch =
    withoutTags.match(/(?:₹|rs\.?|inr)\s*([0-9][0-9,]{1,6})/i) ||
    withoutTags.match(/([0-9][0-9,]{2,6})\s*\/-/) ||
    withoutTags.match(/\bprice[:\s-]+([0-9][0-9,]{2,6})\b/i);
  const usdMatch = withoutTags.match(/\$\s*([0-9]+(?:\.[0-9]{1,2})?)/);
  const aedMatch = withoutTags.match(/aed\s*([0-9]+(?:\.[0-9]{1,2})?)/i);
  const gbpMatch = withoutTags.match(/£\s*([0-9]+(?:\.[0-9]{1,2})?)/);
  const eurMatch = withoutTags.match(/€\s*([0-9]+(?:\.[0-9]{1,2})?)/);

  if (inrMatch?.[1]) {
    detectedInr = Math.max(99, Math.round(Number(inrMatch[1].replace(/,/g, "")) || 1499));
  } else if (usdMatch?.[1]) {
    detectedInr = Math.max(199, Math.round(Number(usdMatch[1]) * 83));
  } else if (aedMatch?.[1]) {
    detectedInr = Math.max(199, Math.round(Number(aedMatch[1]) * 22.5));
  } else if (gbpMatch?.[1]) {
    detectedInr = Math.max(199, Math.round(Number(gbpMatch[1]) * 105));
  } else if (eurMatch?.[1]) {
    detectedInr = Math.max(199, Math.round(Number(eurMatch[1]) * 90));
  }

  const inlineUrlMatch = text.match(/https?:\/\/[^\s"'<>]+/i);
  const hasRealInlineImg =
    inlineUrlMatch && /\.(jpg|jpeg|png|webp)(\?|$)|unsplash\.com|cdninstagram\.com|fbcdn\.net/i.test(inlineUrlMatch[0]);
  const poolImgs = FALLBACK_GALLERY_BY_NICHE[nicheKey] || FALLBACK_GALLERY_BY_NICHE.general;
  const resolvedRawImg =
    imageUrl && (imageUrl.startsWith("data:image/") || /^https?:\/\//i.test(imageUrl) || imageUrl.startsWith("/api/media/"))
      ? imageUrl
      : hasRealInlineImg
      ? inlineUrlMatch![0]
      : poolImgs[idx % poolImgs.length];
  const isPlaceholderImage = !(
    (imageUrl && (imageUrl.startsWith("data:image/") || /^https?:\/\//i.test(imageUrl) || imageUrl.startsWith("/api/media/"))) ||
    hasRealInlineImg
  );

  const finalThumb = /^https:\/\/[^/]*(cdninstagram\.com|fbcdn\.net)/i.test(resolvedRawImg)
    ? `/api/saas/image-proxy?url=${encodeURIComponent(resolvedRawImg)}`
    : resolvedRawImg;

  const rawHeadline = (lines[0] || `Curated Edition No. ${idx + 1}`)
    .replace(/(?:₹|rs\.?|inr|\$|aed|£|€)\s*[0-9][0-9.,]*(?:\s*\/-)?/gi, "")
    .replace(/\bprice\b[:\s-]*/gi, "")
    .replace(/^[-–—:\s]+|[-–—:\s]+$/g, "")
    .trim();

  const title = (rawHeadline.length >= 3 ? rawHeadline : `Signature Piece ${idx + 1}`).slice(0, 72);

  let optionTitle = "Edition";
  let optionValues = ["Signature"];
  const sizeMatch = withoutTags.match(/(?:sizes?|available in)\s*[:\-]?\s*([xsml,\s\/0-9-]{2,28})/i);
  const volMatch = withoutTags.match(/\b(\d+\s?(?:ml|g|kg|oz|inch))\b/gi);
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
    isPlaceholderImage,
    prices: buildMultiCurrencyPrices(detectedInr, bufferPct),
  };
}

function buildStarterBioProducts(
  handle: string,
  brandName: string,
  bio: string,
  nicheKey: string,
  bufferPct: number
): ExtractedInstagramProduct[] {
  const pool = FALLBACK_GALLERY_BY_NICHE[nicheKey] || FALLBACK_GALLERY_BY_NICHE.general;
  const presets: Record<string, Array<{ title: string; subtitle: string; inr: number; optTitle: string; optVals: string[] }>> = {
    jewellery: [
      { title: `${brandName} Signature Jhumka`, subtitle: "Sample Template — Edit or Replace", inr: 2499, optTitle: "Finish", optVals: ["Antique Silver", "24K Gold Plate"] },
      { title: `${brandName} Pearl Drop Necklace`, subtitle: "Sample Template — Edit or Replace", inr: 3899, optTitle: "Length", optVals: ["16 Inch", "18 Inch"] },
      { title: `${brandName} Temple Bangle Duo`, subtitle: "Sample Template — Edit or Replace", inr: 3199, optTitle: "Size", optVals: ["2.4", "2.6", "2.8"] },
      { title: `${brandName} Minimal Stack Ring`, subtitle: "Sample Template — Edit or Replace", inr: 1699, optTitle: "Ring Size", optVals: ["US 6", "US 7", "US 8"] },
    ],
    fashion: [
      { title: `${brandName} Handloom Silk Saree`, subtitle: "Sample Template — Edit or Replace", inr: 5499, optTitle: "Drape", optVals: ["With Unstitched Blouse", "Custom Tailored"] },
      { title: `${brandName} Linen Resort Co-ord`, subtitle: "Sample Template — Edit or Replace", inr: 3299, optTitle: "Size", optVals: ["S", "M", "L", "XL"] },
      { title: `${brandName} Festive Embroidered Kurti`, subtitle: "Sample Template — Edit or Replace", inr: 2899, optTitle: "Size", optVals: ["XS", "S", "M", "L", "XL"] },
      { title: `${brandName} Heritage Bridal Dupatta`, subtitle: "Sample Template — Edit or Replace", inr: 4199, optTitle: "Shade", optVals: ["Ivory Gold", "Emerald", "Crimson"] },
    ],
    skincare: [
      { title: `${brandName} Kumkumadi Saffron Elixir`, subtitle: "Sample Template — Edit or Replace", inr: 1499, optTitle: "Volume", optVals: ["30ml", "50ml"] },
      { title: `${brandName} Botanical Barrier Crème`, subtitle: "Sample Template — Edit or Replace", inr: 1299, optTitle: "Size", optVals: ["50g", "100g"] },
      { title: `${brandName} Hibiscus Scalp Ritual Oil`, subtitle: "Sample Template — Edit or Replace", inr: 999, optTitle: "Volume", optVals: ["100ml", "200ml"] },
      { title: `${brandName} Rosewater Mist Toner`, subtitle: "Sample Template — Edit or Replace", inr: 799, optTitle: "Volume", optVals: ["100ml", "200ml"] },
    ],
    perfume: [
      { title: `${brandName} Royal Mysore Oud Extrait`, subtitle: "Sample Template — Edit or Replace", inr: 2299, optTitle: "Bottle", optVals: ["12ml Crystal", "24ml Reserve"] },
      { title: `${brandName} Saffron Amber Parfum`, subtitle: "Sample Template — Edit or Replace", inr: 2799, optTitle: "Volume", optVals: ["50ml", "100ml"] },
      { title: `${brandName} Velvet Rose Musk Oil`, subtitle: "Sample Template — Edit or Replace", inr: 1699, optTitle: "Bottle", optVals: ["12ml", "30ml"] },
      { title: `${brandName} Discovery Wardrobe Box`, subtitle: "Sample Template — Edit or Replace", inr: 1899, optTitle: "Set", optVals: ["5 x 10ml Box"] },
    ],
    bakery: [
      { title: `${brandName} Belgian Couverture Box`, subtitle: "Sample Template — Edit or Replace", inr: 999, optTitle: "Box Size", optVals: ["Box of 6", "Box of 12"] },
      { title: `${brandName} Signature Festive Hamper`, subtitle: "Sample Template — Edit or Replace", inr: 2199, optTitle: "Edition", optVals: ["Classic", "Grand Reserve"] },
      { title: `${brandName} Hazelnut Praline Tart`, subtitle: "Sample Template — Edit or Replace", inr: 1499, optTitle: "Weight", optVals: ["500g", "1kg"] },
      { title: `${brandName} Spiced Honey & Almond Jar`, subtitle: "Sample Template — Edit or Replace", inr: 899, optTitle: "Jar", optVals: ["350g", "700g"] },
    ],
  };

  const rows = presets[nicheKey] || [
    { title: `${brandName} Flagship Edition`, subtitle: "Sample Template — Edit or Replace", inr: 1999, optTitle: "Edition", optVals: ["Signature", "Gift Box"] },
    { title: `${brandName} Signature Release`, subtitle: "Sample Template — Edit or Replace", inr: 2699, optTitle: "Edition", optVals: ["Standard", "Collector"] },
    { title: `${brandName} Artisan Reserve`, subtitle: "Sample Template — Edit or Replace", inr: 3299, optTitle: "Edition", optVals: ["Classic"] },
    { title: `${brandName} Luxury Gift Set`, subtitle: "Sample Template — Edit or Replace", inr: 3999, optTitle: "Edition", optVals: ["Duo Set", "Deluxe Box"] },
  ];

  return rows.map((r, i) => ({
    title: r.title,
    subtitle: r.subtitle,
    description: bio ? `${r.title} by ${brandName} (@${handle}). ${bio.slice(0, 180)}` : `${r.title} — starter preview template for @${handle}.`,
    thumbnail: pool[i % pool.length],
    optionTitle: r.optTitle,
    optionValues: r.optVals,
    permalink: handle ? `https://instagram.com/${handle}` : undefined,
    sourceType: "bio_curated",
    isPlaceholderImage: true,
    prices: buildMultiCurrencyPrices(r.inr, bufferPct),
  }));
}

async function extractProductsFromImagesWithAI(
  images: Array<{ dataUrl: string; name?: string }>,
  bufferPct: number
): Promise<{ products: ExtractedInstagramProduct[]; aiProvider: string }> {
  const validImages = images
    .slice(0, 10)
    .filter((img) => typeof img?.dataUrl === "string" && /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(img.dataUrl));

  if (validImages.length === 0) {
    return { products: [], aiProvider: "none" };
  }

  const visionPrompt = `You are an e-commerce catalog extractor. Analyze the ${validImages.length} uploaded image(s) (Instagram post screenshots, Instagram grid screenshots, or real product photos).
For EACH distinct product shown or described across the images, return a structured JSON object:
{
  "products": [
    {
      "sourceImageIndex": 0,
      "title": "Concise luxury product title (3-65 chars)",
      "subtitle": "Short material/type tag (max 45 chars)",
      "description": "Clean 1-2 sentence storefront product description without hashtags or DM-to-order spam",
      "optionTitle": "Size" | "Finish" | "Volume" | "Shade" | "Edition",
      "optionValues": ["Standard"],
      "priceInr": 1499
    }
  ]
}
Rules:
- Read ANY visible price (INR/₹/Rs, USD/$, AED, etc.) and convert accurately to priceInr (integer >= 99). If no price is visible, estimate a realistic D2C INR price for that item (e.g. 999-4999).
- Match sourceImageIndex strictly to the 0-based index of the uploaded image where that product appears.
- If an image shows multiple distinct products (like an IG grid screenshot), list each visible product with that image's index.
- Output strict JSON only.`;

  const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
  const openaiKey = (process.env.OPENAI_API_KEY || "").trim();

  let parsedProducts: any[] | null = null;
  let aiProvider = "manual_photo_fallback";

  if (geminiKey) {
    const geminiModels = [
      "gemini-flash-lite-latest",
      "gemini-2.5-flash",
      "gemini-2.0-flash",
      "gemini-3.5-flash-lite",
    ];
    const parts: any[] = [{ text: visionPrompt }];
    for (const img of validImages) {
      const m = img.dataUrl.match(/^data:(image\/[a-z0-9.+-]+);base64,(.+)$/i);
      if (m) {
        parts.push({ inline_data: { mime_type: m[1].toLowerCase(), data: m[2] } });
      }
    }

    for (const modelName of geminiModels) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: AbortSignal.timeout(18000),
            body: JSON.stringify({
              contents: [{ parts }],
              generationConfig: { responseMimeType: "application/json", temperature: 0.3 },
            }),
          }
        );
        if (res.ok) {
          const j: any = await res.json();
          const outParts: any[] = j?.candidates?.[0]?.content?.parts || [];
          const rawTxt = (outParts.find((p) => !p?.thought && typeof p?.text === "string") || outParts[outParts.length - 1])?.text;
          if (rawTxt) {
            const clean = String(rawTxt).trim().replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
            const parsed = JSON.parse(clean);
            if (Array.isArray(parsed?.products) && parsed.products.length > 0) {
              parsedProducts = parsed.products;
              aiProvider = modelName;
              break;
            }
          }
        }
      } catch {
        // Try next Gemini model
      }
    }
  }

  if (!parsedProducts && openaiKey) {
    try {
      const content: any[] = [{ type: "text", text: visionPrompt }];
      for (const img of validImages) {
        content.push({
          type: "image_url",
          image_url: { url: img.dataUrl, detail: "low" },
        });
      }
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        signal: AbortSignal.timeout(18000),
        body: JSON.stringify({
          model: "gpt-4o-mini",
          response_format: { type: "json_object" },
          temperature: 0.3,
          messages: [{ role: "user", content }],
        }),
      });
      if (res.ok) {
        const j: any = await res.json();
        const txt = j?.choices?.[0]?.message?.content;
        if (txt) {
          const parsed = JSON.parse(txt);
          if (Array.isArray(parsed?.products) && parsed.products.length > 0) {
            parsedProducts = parsed.products;
            aiProvider = "gpt-4o-mini";
          }
        }
      }
    } catch {
      // Fall back cleanly to keeping real uploaded images editable
    }
  }

  if (!parsedProducts || parsedProducts.length === 0) {
    return {
      aiProvider: "manual_photo_fallback",
      products: validImages.map((img, i) => {
        const baseName = String(img.name || `Product ${i + 1}`)
          .replace(/\.[^.]+$/, "")
          .replace(/[_-]+/g, " ")
          .replace(/\bscreenshot\b|\bimg\b|\bwhatsapp\b|\bimage\b/gi, "")
          .trim();
        const title = (baseName.length >= 3 ? baseName : `Uploaded Product ${i + 1}`).slice(0, 64);
        return {
          title,
          subtitle: "Edit title & price before publishing",
          description: `${title} — uploaded directly from Instagram / product gallery.`,
          thumbnail: img.dataUrl,
          optionTitle: "Edition",
          optionValues: ["Standard"],
          sourceType: "instagram_vision",
          isPlaceholderImage: false,
          prices: buildMultiCurrencyPrices(1499, bufferPct),
        };
      }),
    };
  }

  return {
    aiProvider,
    products: parsedProducts.slice(0, 30).map((item: any, idx: number) => {
      const imgIdx = Math.max(
        0,
        Math.min(validImages.length - 1, Number.isFinite(Number(item.sourceImageIndex)) ? Number(item.sourceImageIndex) : idx % validImages.length)
      );
      const title = String(item.title || `Imported Product ${idx + 1}`).trim().slice(0, 72);
      const optVals = Array.isArray(item.optionValues) && item.optionValues.length > 0
        ? item.optionValues.map((v: any) => String(v).trim()).filter(Boolean).slice(0, 5)
        : ["Standard"];
      return {
        title,
        subtitle: String(item.subtitle || "Imported from Instagram").trim().slice(0, 64),
        description: String(item.description || `${title} — curated direct-to-consumer piece.`).trim().slice(0, 360),
        thumbnail: validImages[imgIdx].dataUrl,
        optionTitle: String(item.optionTitle || "Edition").trim().slice(0, 24),
        optionValues: optVals.length > 0 ? optVals : ["Standard"],
        sourceType: "instagram_vision",
        isPlaceholderImage: false,
        prices: buildMultiCurrencyPrices(Number(item.priceInr || 1499), bufferPct),
      };
    }),
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || "").trim();
    const bufferPct = Math.min(100, Math.max(0, Number(body.internationalBufferPct ?? 20)));

    // Dedicated AI Screenshot / Product Photo Extraction Mode
    if (action === "extract_screenshots" || (Array.isArray(body.images) && body.images.length > 0)) {
      const rawImages = Array.isArray(body.images) ? body.images : [];
      if (rawImages.length === 0) {
        return NextResponse.json({ error: "Please upload at least one product photo or Instagram screenshot." }, { status: 400 });
      }
      const { products, aiProvider } = await extractProductsFromImagesWithAI(rawImages, bufferPct);
      if (products.length === 0) {
        return NextResponse.json({ error: "No valid JPEG, PNG, or WebP images were received." }, { status: 400 });
      }
      return NextResponse.json({
        profile: {
          handle: body.instagramHandle ? `@${cleanHandleInput(String(body.instagramHandle))}` : "",
          displayName: "Uploaded Instagram Catalog",
          bio: "",
          nicheKey: detectCategoryKey(products.map((p) => p.title).join(" ")),
          liveProfileFetched: false,
        },
        importSource: "instagram_vision",
        realProductsImported: true,
        aiProvider,
        timelineNote:
          aiProvider === "manual_photo_fallback"
            ? `Added ${products.length} real uploaded photo(s). AI OCR was unavailable, so please verify product titles & prices before publishing.`
            : `Extracted ${products.length} real product(s) with your uploaded photos using ${aiProvider}. Review titles & prices below!`,
        count: products.length,
        products,
      });
    }

    const rawHandleInput = String(body.instagramHandle || body.handle || "").trim();
    const handle = cleanHandleInput(rawHandleInput);
    const graphToken = String(body.graphAccessToken || process.env.IG_GRAPH_ACCESS_TOKEN || "").trim();
    const exportJson = body.exportJson;
    const catalogText = String(body.catalogText || "").trim();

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
            if (nameMatch?.[1]) displayName = nameMatch[1].trim();
            const statsMatch = metaDesc.match(/([0-9.,]+[KMB]?)\s+Followers,\s*([0-9.,]+[KMB]?)\s+Following,\s*([0-9.,]+[KMB]?)\s+Posts/i);
            if (statsMatch) {
              followersLabel = statsMatch[1];
              postsCountLabel = statsMatch[3];
            }
            const quotedBioMatch = metaDesc.match(/on Instagram:\s*"([\s\S]*)"$/i);
            bio = (quotedBioMatch?.[1] || metaDesc).replace(/^"|"$/g, "").trim();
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
    let importSource:
      | "instagram_graph_api"
      | "instagram_json_export"
      | "batch_captions"
      | "public_profile_bio" = "public_profile_bio";
    let realProductsImported = false;
    let timelineNote = "";
    let warning: string | null = null;

    // 2. Official Instagram Graph API Live Post Feed Import
    if (graphToken) {
      try {
        const gRes = await fetch(
          `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=50&access_token=${encodeURIComponent(graphToken)}`,
          { signal: AbortSignal.timeout(8000) }
        );
        const gJson: any = await gRes.json().catch(() => ({}));
        if (gRes.ok) {
          const feedItems = Array.isArray(gJson?.data) ? gJson.data : [];
          if (feedItems.length > 0) {
            importSource = "instagram_graph_api";
            realProductsImported = true;
            extractedProducts = feedItems.slice(0, 50).map((post: any, i: number) =>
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
            timelineNote = `Imported ${extractedProducts.length} real Instagram posts & photos directly via Meta Instagram Graph API.`;
          } else {
            warning = "Meta Instagram Graph API connected, but this account returned 0 media posts.";
          }
        } else {
          const metaMsg = gJson?.error?.message || `HTTP ${gRes.status}`;
          warning = `Meta Instagram Graph API rejected the token: ${metaMsg}`;
        }
      } catch {
        warning = "Instagram Graph API connection timed out. Check network or try uploading screenshots/posts_1.json.";
      }
    }

    // 3. Official Instagram Download-Your-Information JSON (posts_1.json) Import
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
        realProductsImported = true;
        extractedProducts = items.slice(0, 50).map((entry: any, i: number) => {
          const mediaZero = Array.isArray(entry.media) ? entry.media[0] : entry;
          const caption =
            entry.title ||
            mediaZero?.title ||
            entry.caption ||
            entry.string_list_data?.[0]?.value ||
            `${displayName} Edition #${i + 1}`;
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
        const missingPhotos = extractedProducts.filter((p) => p.isPlaceholderImage).length;
        timelineNote =
          missingPhotos > 0
            ? `Imported ${extractedProducts.length} products from posts_1.json (${missingPhotos} need real photos—Meta exports local image files separately, so attach photos in Prices tab!).`
            : `Imported ${extractedProducts.length} products with photos from Instagram JSON export.`;
      } else {
        warning = "Uploaded JSON did not contain posts. Choose Meta's content/posts_1.json file.";
      }
    }

    // 4. Plain Multi-Post Caption / Catalog Paste Import
    if (extractedProducts.length === 0 && catalogText.length >= 6) {
      importSource = "batch_captions";
      realProductsImported = true;
      let chunks = catalogText.split(/\r?\n\s*(?:---+|\r?\n)\s*/).map((s) => s.trim()).filter(Boolean);
      if (chunks.length === 1) {
        const lines = catalogText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
        if (lines.length >= 2) chunks = lines;
      }
      extractedProducts = chunks.slice(0, 50).map((chunk, i) =>
        parseCaptionToProduct(
          chunk,
          i,
          nicheKey,
          undefined,
          handle ? `https://instagram.com/${handle}` : undefined,
          bufferPct,
          "batch_caption"
        )
      );
      const missingPhotos = extractedProducts.filter((p) => p.isPlaceholderImage).length;
      timelineNote =
        missingPhotos > 0
          ? `Imported ${extractedProducts.length} real product titles & prices. Upload real photos for each row in the Prices tab (or use Screenshot/Photo Import)!`
          : `Imported ${extractedProducts.length} complete products with image URLs and 5 currencies.`;
    }

    // 5. Public Profile Metadata + Transparent Starter Templates (when only @handle was scanned)
    if (extractedProducts.length === 0) {
      extractedProducts = buildStarterBioProducts(handle || "atelier", displayName, bio, nicheKey, bufferPct);
      timelineNote = liveProfileFetched
        ? `Public profile found for @${handle}${followersLabel ? ` (${followersLabel} followers)` : ""}, but Instagram blocks reading individual posts without login. Use Upload Screenshots / Product Photos (recommended), Paste Captions, posts_1.json, or Meta Graph API Token to import your real products.`
        : `Instagram hides individual posts from anonymous scans. Loaded editable preview templates only—upload your Instagram post screenshots/product photos, paste captions, upload posts_1.json, or add a Meta Graph Token for your real products.`;
      if (warning) {
        timelineNote = `${warning} ${timelineNote}`;
      }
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
      realProductsImported,
      warning,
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
