import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_STOREFRONT_URL || "https://the-ecom-buddy-storefront.vercel.app";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/products", "/categories", "/collections", "/saas", "/pricing", "/start"],
        disallow: ["/api/", "/account/", "/checkout", "/cart"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
