import { NextRequest, NextResponse } from "next/server";
import { getServerStoreHeaders } from "../../lib/server-tenant";
import { getStoreProducts, getStoreRegions } from "../../lib/medusa-client";

export const dynamic = "force-dynamic";

function xmlEscape(val: unknown): string {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const COUNTRY_TO_CURRENCY: Record<string, string> = {
  IN: "inr",
  US: "usd",
  CA: "usd",
  AU: "usd",
  SG: "usd",
  AE: "aed",
  SA: "aed",
  QA: "aed",
  KW: "aed",
  OM: "aed",
  BH: "aed",
  GB: "gbp",
  UK: "gbp",
  DE: "eur",
  FR: "eur",
  IT: "eur",
  ES: "eur",
  NL: "eur",
};

export async function GET(req: NextRequest) {
  try {
    const { tenant } = await getServerStoreHeaders();
    const country = String(req.nextUrl.searchParams.get("country") || "IN")
      .trim()
      .toUpperCase();
    const targetCurrency = COUNTRY_TO_CURRENCY[country] || "inr";

    const regions = await getStoreRegions();
    const region =
      regions.find((r) => r.currency_code?.toLowerCase() === targetCurrency) ||
      regions[0];

    const products = await getStoreProducts(region?.id, 200, 0);

    const proto = req.headers.get("x-forwarded-proto") || "https";
    const host =
      req.headers.get("x-forwarded-host") ||
      req.headers.get("host") ||
      "the-ecom-buddy-storefront.vercel.app";
    const baseUrl = `${proto}://${host}${tenant.basePath || ""}`;

    const itemsXml = products
      .map((prod: any) => {
        const variant = prod.variants?.[0];
        const prices = Array.isArray(variant?.prices) ? variant.prices : [];
        const matched =
          prices.find((p: any) => p.currency_code?.toLowerCase() === targetCurrency) ||
          prices.find((p: any) => p.currency_code?.toLowerCase() === "inr") ||
          prices[0];

        const calcAmount =
          variant?.calculated_price?.calculated_amount ??
          matched?.amount ??
          0;
        const currCode = String(
          matched?.currency_code || targetCurrency || "inr"
        ).toUpperCase();
        const priceFormatted = `${Number(calcAmount || 0).toFixed(2)} ${currCode}`;
        const productUrl = `${baseUrl}/products/${encodeURIComponent(prod.handle || prod.id)}`;
        const rawImage =
          prod.thumbnail ||
          prod.images?.[0]?.url ||
          "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85";
        const imageUrl = /^\/(?!\/)/.test(String(rawImage))
          ? `${proto}://${host}${rawImage}`
          : String(rawImage);

        return `    <item>
      <g:id>${xmlEscape(variant?.sku || variant?.id || prod.id)}</g:id>
      <g:title>${xmlEscape(prod.title)}</g:title>
      <g:description>${xmlEscape(prod.description || prod.subtitle || prod.title)}</g:description>
      <g:link>${xmlEscape(productUrl)}</g:link>
      <g:image_link>${xmlEscape(imageUrl)}</g:image_link>
      <g:condition>new</g:condition>
      <g:availability>in_stock</g:availability>
      <g:price>${xmlEscape(priceFormatted)}</g:price>
      <g:brand>${xmlEscape(tenant.storeName || "The Ecom Buddy")}</g:brand>
    </item>`;
      })
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${xmlEscape(tenant.storeName)} — Direct Product Catalog</title>
    <link>${xmlEscape(baseUrl || "https://the-ecom-buddy-storefront.vercel.app")}</link>
    <description>Direct-to-consumer catalog with independent checkout on ${xmlEscape(tenant.storeName)}</description>
${itemsXml}
  </channel>
</rss>`;

    return new NextResponse(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to generate product feed" },
      { status: 500 }
    );
  }
}
