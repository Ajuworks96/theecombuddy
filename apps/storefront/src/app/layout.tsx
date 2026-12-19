import React from "react";
import type { Metadata } from "next";
import { getPublishedTheme } from "@/lib/medusa-client";
import { CustomerProvider } from "@/context/CustomerContext";
import { CartProvider } from "@/context/CartContext";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const theme = await getPublishedTheme();
  const storeName = theme?.identity?.storeName || "The Ecom Buddy";
  const tagline = theme?.identity?.tagline || "Independently Self-Hosted Direct-to-Consumer Platform";
  const description = `${storeName} — ${tagline}. Shop curated authentic catalog items with multi-currency pricing, direct order tracking, and cash on delivery.`;
  const siteUrl = process.env.NEXT_PUBLIC_STOREFRONT_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(siteUrl),
    title: `${storeName} | ${tagline}`,
    description,
    alternates: {
      canonical: "/",
    },
    icons: {
      icon: theme?.identity?.faviconUrl || "/favicon.ico",
    },
    openGraph: {
      title: `${storeName} | ${tagline}`,
      description,
      siteName: storeName,
      url: "/",
      locale: "en_IN",
      type: "website",
      images: theme?.identity?.logoUrl
        ? [{ url: theme.identity.logoUrl, width: 800, height: 600, alt: storeName }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${storeName} | ${tagline}`,
      description,
    },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Bodoni+Moda:opsz,wght@6..96,400;6..96,600;6..96,700&family=Caveat:wght@600;700&family=Cinzel:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=DM+Sans:wght@400;500;600;700&family=DM+Serif+Display:ital@0;1&family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Lato:wght@400;700&family=Lora:ital,wght@0,400;0,600;0,700;1,400&family=Manrope:wght@400;500;600;700;800&family=Merriweather:wght@400;700&family=Montserrat:wght@400;500;600;700;800&family=Nunito+Sans:wght@400;500;600;700&family=Open+Sans:wght@400;500;600;700&family=Oswald:wght@500;600;700&family=Outfit:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Sora:wght@400;500;600;700&family=Source+Sans+3:wght@400;600;700&family=Space+Grotesk:wght@500;600;700&family=Syne:wght@600;700;800&family=Work+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen antialiased">
        <CustomerProvider>
          <CartProvider>
            {children}
          </CartProvider>
        </CustomerProvider>
      </body>
    </html>
  );
}
