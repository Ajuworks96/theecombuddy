import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_STOREFRONT_URL || "https://the-ecom-buddy-storefront.vercel.app";
  const now = new Date();
  const routes = [
    { path: "/", priority: 1.0 },
    { path: "/saas", priority: 1.0 },
    { path: "/products", priority: 0.9 },
    { path: "/collections", priority: 0.8 },
    { path: "/categories", priority: 0.8 },
    { path: "/offers", priority: 0.7 },
    { path: "/pricing", priority: 0.8 },
    { path: "/start", priority: 0.8 },
    { path: "/about", priority: 0.5 },
    { path: "/contact", priority: 0.5 },
    { path: "/faq", priority: 0.5 },
  ];

  return routes.map((r) => ({
    url: `${baseUrl}${r.path}`,
    lastModified: now,
    changeFrequency: r.priority >= 0.9 ? "daily" : "weekly",
    priority: r.priority,
  }));
}
