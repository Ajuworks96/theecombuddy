import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/products", "/categories", "/collections", "/saas", "/pricing", "/start"],
        disallow: ["/api/", "/account/", "/checkout", "/cart"],
      },
    ],
  };
}
