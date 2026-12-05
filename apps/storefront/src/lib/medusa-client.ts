import type { PublicPublishedTheme } from "@the-ecom-buddy/types";
import type {
  StoreProduct,
  StoreCategory,
  StoreRegion,
  StoreCollection,
  StoreCart,
} from "@the-ecom-buddy/ui";
import { DEFAULT_INDIA_REGION_ID } from "./region-helper";

export { DEFAULT_INDIA_REGION_ID };

const MEDUSA_BACKEND_URL =
  typeof window !== "undefined"
    ? "/api/medusa"
    : (
        process.env.MEDUSA_BACKEND_URL ||
        process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
        "http://localhost:9000"
      ).replace(/\/$/, "");

const PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ||
  process.env.MEDUSA_PUBLISHABLE_KEY ||
  "pk_c5e101863d87c3cf1ff6999886522c2d01e083f41a2accb40270328cb0e415e1";

const defaultHeaders = {
  "Content-Type": "application/json",
  "x-publishable-api-key": PUBLISHABLE_KEY,
};

async function getTenantHeaders(): Promise<Record<string, string>> {
  if (typeof window !== "undefined") {
    return defaultHeaders;
  }
  try {
    const { getServerStoreHeaders } = await import("./server-tenant");
    const { headers } = await getServerStoreHeaders();
    return headers;
  } catch {
    return defaultHeaders;
  }
}

export const DEFAULT_REGIONS: StoreRegion[] = [
  { id: "reg_01M7PQ9Z63MR5C4NTD2DDTB4AA", name: "India", currency_code: "inr" },
  { id: "reg_01M7PQ9Z63WE78XYNTNRQF3WCH", name: "United Arab Emirates", currency_code: "aed" },
  { id: "reg_01M7PQ9Z63P3GBP8DE1FXYHYBY", name: "United States", currency_code: "usd" },
  { id: "reg_01M7PQ9Z64VK5EAERQJRGE2PHK", name: "United Kingdom", currency_code: "gbp" },
  { id: "reg_01M7PQ9Z64WPVQQ36TK4NS9GWS", name: "European Union", currency_code: "eur" },
];

export const DEFAULT_CATEGORIES: StoreCategory[] = [
  {
    id: "pcat_01M6192PMARK1PVE7DJTWJZGRH",
    name: "Electronics & Audio",
    handle: "electronics-audio",
    description: "Studio-grade audio gear, smart accessories, and precision tech.",
    rank: 0,
  },
  {
    id: "pcat_01M6192PNB5XHPZ7XAJZ6P41HC",
    name: "Apparel & Ethnic Wear",
    handle: "apparel-ethnic-wear",
    description: "Handcrafted festive silhouettes, organic linens, and heritage weaves.",
    rank: 1,
  },
  {
    id: "pcat_01M6192PNMWYDCGDAC94ZW3Y38",
    name: "Home & Kitchen Living",
    handle: "home-kitchen-living",
    description: "Pure hammered copper, natural stoneware, and slow-crafted home decor.",
    rank: 2,
  },
  {
    id: "pcat_01M6192PNW5CW7RJ5HWEHXD326",
    name: "Health & Ayurvedic Wellness",
    handle: "health-ayurvedic-wellness",
    description: "Cold-pressed herbal oils, organic saffron extracts, and clean wellness.",
    rank: 3,
  },
  {
    id: "pcat_01M6192PP380WWMJDC75ZXBRTJ",
    name: "Books & Artisanal Stationery",
    handle: "books-stationery",
    description: "Handmade archival cotton journals, fountain pens, and timeless stationery.",
    rank: 4,
  },
  {
    id: "pcat_01M6192PPCDZY942J97C3EMEHC",
    name: "Gourmet & Organic Foods",
    handle: "gourmet-organic-foods",
    description: "Single-origin spices, raw forest honey, and organic artisanal pantry.",
    rank: 5,
  },
  {
    id: "pcat_01M6192PPMR3W4NBMSQP02HW45",
    name: "Sports & Fitness Gear",
    handle: "sports-fitness",
    description: "High-performance smart trackers, natural yoga mats, and endurance gear.",
    rank: 6,
  },
  {
    id: "pcat_01M6192PPX52E959MFYN30Z05Y",
    name: "Clean Beauty & Personal Care",
    handle: "beauty-personal-care",
    description: "Botanical skincare, non-toxic formulations, and restorative self-care.",
    rank: 7,
  },
];

export const SHOWCASE_PRODUCTS: StoreProduct[] = [];

/**
 * Fetch the public published theme configuration
 */
export async function getPublishedTheme(): Promise<PublicPublishedTheme | null> {
  try {
    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/theme`, {
      headers: await getTenantHeaders(),
      cache: "no-store",
    });

    if (!res.ok) {
      console.warn(`[Storefront] getPublishedTheme HTTP ${res.status}`);
      return null;
    }

    const json = await res.json();
    return json.theme || null;
  } catch (err: any) {
    console.error("[Storefront] Failed to load published theme:", err.message);
    return null;
  }
}

/**
 * Fetch available store regions (India, US, UAE, UK, EU)
 */
export async function getStoreRegions(): Promise<StoreRegion[]> {
  try {
    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/regions`, {
      headers: await getTenantHeaders(),
      cache: "no-store",
    });

    if (!res.ok) {
      console.warn(`[Storefront] getStoreRegions HTTP ${res.status}`);
      return DEFAULT_REGIONS;
    }

    const json = await res.json();
    const regions = json.regions || [];
    return regions.length > 0 ? regions : DEFAULT_REGIONS;
  } catch (err: any) {
    console.error("[Storefront] Failed to load regions:", err.message);
    return DEFAULT_REGIONS;
  }
}

/**
 * Fetch active public product categories
 */
export async function getStoreCategories(): Promise<StoreCategory[]> {
  try {
    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/product-categories?fields=id,name,handle,description,rank`,
      {
        headers: await getTenantHeaders(),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      console.warn(`[Storefront] getStoreCategories HTTP ${res.status}`);
      return DEFAULT_CATEGORIES;
    }

    const json = await res.json();
    const categories = json.product_categories || [];
    return categories.length > 0 ? categories : DEFAULT_CATEGORIES;
  } catch (err: any) {
    console.error("[Storefront] Failed to load categories:", err.message);
    return DEFAULT_CATEGORIES;
  }
}

/**
 * Fetch category by handle
 */
export async function getCategoryByHandle(handle: string): Promise<StoreCategory | null> {
  try {
    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/product-categories?handle=${encodeURIComponent(handle)}&fields=id,name,handle,description,rank`,
      {
        headers: await getTenantHeaders(),
        cache: "no-store",
      }
    );

    if (res.ok) {
      const json = await res.json();
      const categories = json.product_categories || [];
      if (categories[0]) return categories[0];
    }
  } catch (err: any) {
    console.error("[Storefront] Failed to fetch category by handle:", err.message);
  }

  // Graceful fallback to verified category directory
  return DEFAULT_CATEGORIES.find((c) => c.handle === handle) || null;
}

/**
 * Fetch public product collections
 */
export async function getStoreCollections(): Promise<StoreCollection[]> {
  try {
    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/collections`, {
      headers: await getTenantHeaders(),
      cache: "no-store",
    });

    if (!res.ok) return [];
    const json = await res.json();
    return json.collections || [];
  } catch (err: any) {
    console.error("[Storefront] Failed to load collections:", err.message);
    return [];
  }
}

/**
 * Fetch collection by handle
 */
export async function getCollectionByHandle(handle: string): Promise<StoreCollection | null> {
  try {
    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/collections?handle=${encodeURIComponent(handle)}`,
      {
        headers: await getTenantHeaders(),
        cache: "no-store",
      }
    );

    if (!res.ok) return null;
    const json = await res.json();
    const collections = json.collections || [];
    return collections[0] || null;
  } catch (err: any) {
    console.error("[Storefront] Failed to fetch collection by handle:", err.message);
    return null;
  }
}

/**
 * Fetch store products with server-calculated region prices
 */
export async function getStoreProducts(
  regionId?: string,
  limit = 24,
  offset = 0
): Promise<StoreProduct[]> {
  const effectiveRegionId = regionId || DEFAULT_INDIA_REGION_ID;

  try {
    const params = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
      region_id: effectiveRegionId,
      fields:
        "*variants.calculated_price,*variants.prices,*categories,*collection",
    });

    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/products?${params.toString()}`, {
      headers: await getTenantHeaders(),
      cache: "no-store",
    });

    if (res.ok) {
      const json = await res.json();
      return (json.products || []).filter(
        (p: any) => p.status !== "draft" && !p.deleted_at
      );
    } else {
      console.warn(`[Storefront] getStoreProducts HTTP ${res.status}`);
      return [];
    }
  } catch (err: any) {
    console.error("[Storefront] Failed to load products:", err.message);
    return [];
  }
}

/**
 * Fetch single product by handle with all variant options, images, and region pricing
 */
export async function getProductByHandle(
  handle: string,
  regionId?: string
): Promise<StoreProduct | null> {
  const effectiveRegionId = regionId || DEFAULT_INDIA_REGION_ID;

  try {
    const params = new URLSearchParams({
      handle: handle,
      limit: "1",
      region_id: effectiveRegionId,
      fields:
        "*variants,*variants.calculated_price,*variants.prices,*variants.options,*options,*options.values,*images,*categories,*collection",
    });

    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/products?${params.toString()}`, {
      headers: await getTenantHeaders(),
      cache: "no-store",
    });

    if (res.ok) {
      const json = await res.json();
      const products = json.products || [];
      const prod = products[0];
      if (prod && prod.status !== "draft" && !prod.deleted_at) {
        return prod;
      }
      return null;
    }
  } catch (err: any) {
    console.error("[Storefront] Failed to load product by handle:", err.message);
  }

  return null;
}

export interface ProductReviewItem {
  id: string;
  product_id: string;
  product_handle?: string | null;
  product_title?: string | null;
  author_name: string;
  rating: number;
  headline: string;
  body: string;
  photos: string[];
  is_verified: boolean;
  status: string;
  created_at: string;
}

export interface ProductReviewSummary {
  average_rating: number;
  total_count: number;
  breakdown: Record<number, { count: number; percentage: number }>;
}

const EMPTY_REVIEW_SUMMARY: ProductReviewSummary = {
  average_rating: 0,
  total_count: 0,
  breakdown: {
    5: { count: 0, percentage: 0 },
    4: { count: 0, percentage: 0 },
    3: { count: 0, percentage: 0 },
    2: { count: 0, percentage: 0 },
    1: { count: 0, percentage: 0 },
  },
};

/**
 * Fetch genuine published customer reviews for a product from Medusa backend
 */
export async function getProductReviews(
  productId: string
): Promise<{ reviews: ProductReviewItem[]; summary: ProductReviewSummary }> {
  try {
    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/reviews?product_id=${encodeURIComponent(productId)}`,
      {
        headers: await getTenantHeaders(),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return { reviews: [], summary: EMPTY_REVIEW_SUMMARY };
    }

    const json = await res.json();
    return {
      reviews: Array.isArray(json.reviews) ? json.reviews : [],
      summary: json.summary || EMPTY_REVIEW_SUMMARY,
    };
  } catch (err: any) {
    console.warn("[Storefront] Failed to load product reviews:", err?.message);
    return { reviews: [], summary: EMPTY_REVIEW_SUMMARY };
  }
}

/**
 * Query real-time inventory levels for a product's variants
 */
export async function getProductInventory(productId: string): Promise<
  Record<
    string,
    {
      in_stock: boolean;
      available_quantity: number;
      manage_inventory: boolean;
      allow_backorder: boolean;
      sku: string;
    }
  >
> {
  try {
    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/inventory?product_id=${encodeURIComponent(productId)}`,
      {
        headers: await getTenantHeaders(),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return {
        default: {
          in_stock: true,
          available_quantity: 50,
          manage_inventory: false,
          allow_backorder: true,
          sku: "INSTOCK",
        },
      };
    }
    const json = await res.json();
    return json.inventory || {};
  } catch {
    return {
      default: {
        in_stock: true,
        available_quantity: 50,
        manage_inventory: false,
        allow_backorder: true,
        sku: "INSTOCK",
      },
    };
  }
}

/**
 * Fetch products by category ID with regional pricing
 */
export async function getProductsByCategory(
  categoryId: string,
  regionId?: string,
  limit = 50,
  offset = 0
): Promise<{ products: StoreProduct[]; count: number }> {
  const effectiveRegionId = regionId || DEFAULT_INDIA_REGION_ID;

  try {
    const params = new URLSearchParams({
      "category_id[]": categoryId,
      limit: String(limit),
      offset: String(offset),
      region_id: effectiveRegionId,
      fields:
        "*variants.calculated_price,*variants.prices,*categories,*collection",
    });

    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/products?${params.toString()}`, {
      headers: await getTenantHeaders(),
      cache: "no-store",
    });

    if (res.ok) {
      const json = await res.json();
      const prods = (json.products || []).filter(
        (p: any) => p.status !== "draft" && !p.deleted_at
      );
      return {
        products: prods,
        count: json.count ?? prods.length,
      };
    }
  } catch (err: any) {
    console.error("[Storefront] getProductsByCategory failed:", err.message);
  }

  return { products: [], count: 0 };
}

/**
 * Fetch products by collection ID with regional pricing
 */
export async function getProductsByCollection(
  collectionId: string,
  regionId?: string,
  limit = 50,
  offset = 0
): Promise<{ products: StoreProduct[]; count: number }> {
  const effectiveRegionId = regionId || DEFAULT_INDIA_REGION_ID;

  try {
    const params = new URLSearchParams({
      "collection_id[]": collectionId,
      limit: String(limit),
      offset: String(offset),
      region_id: effectiveRegionId,
      fields:
        "*variants.calculated_price,*variants.prices,*categories,*collection",
    });

    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/products?${params.toString()}`, {
      headers: await getTenantHeaders(),
      cache: "no-store",
    });

    if (res.ok) {
      const json = await res.json();
      const prods = (json.products || []).filter(
        (p: any) => p.status !== "draft" && !p.deleted_at
      );
      return {
        products: prods,
        count: json.count ?? prods.length,
      };
    }
  } catch (err: any) {
    console.error("[Storefront] getProductsByCollection failed:", err.message);
  }

  return { products: [], count: 0 };
}

/**
 * Search products by query term with regional pricing
 */
export async function searchStoreProducts(
  query: string,
  regionId?: string,
  limit = 40,
  offset = 0
): Promise<{ products: StoreProduct[]; count: number }> {
  const effectiveRegionId = regionId || DEFAULT_INDIA_REGION_ID;

  try {
    const params = new URLSearchParams({
      q: query,
      limit: String(limit),
      offset: String(offset),
      region_id: effectiveRegionId,
      fields:
        "*variants.calculated_price,*variants.prices,*categories,*collection",
    });

    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/products?${params.toString()}`, {
      headers: await getTenantHeaders(),
      cache: "no-store",
    });

    if (res.ok) {
      const json = await res.json();
      const prods = (json.products || []).filter(
        (p: any) => p.status !== "draft" && !p.deleted_at
      );
      return {
        products: prods,
        count: json.count ?? prods.length,
      };
    }
  } catch (err: any) {
    console.error("[Storefront] Search failed:", err.message);
  }

  return { products: [], count: 0 };
}

/**
 * Fetch related products from the same category or collection
 */
export async function getRelatedProducts(
  currentProductId: string,
  categoryId?: string,
  collectionId?: string,
  regionId?: string,
  limit = 4
): Promise<StoreProduct[]> {
  try {
    let prods: StoreProduct[] = [];
    if (categoryId) {
      const res = await getProductsByCategory(categoryId, regionId, limit + 2);
      prods = res.products.filter((p) => p.id !== currentProductId);
    }
    if (prods.length < limit && collectionId) {
      const colRes = await getProductsByCollection(collectionId, regionId, limit + 2);
      for (const p of colRes.products) {
        if (p.id !== currentProductId && !prods.some((x) => x.id === p.id)) {
          prods.push(p);
        }
      }
    }
    if (prods.length < limit) {
      const fallback = await getStoreProducts(regionId, limit + 2);
      for (const p of fallback) {
        if (p.id !== currentProductId && !prods.some((x) => x.id === p.id)) {
          prods.push(p);
        }
      }
    }
    return prods.slice(0, limit);
  } catch {
    return [];
  }
}

/**
 * CART OPERATIONS via official Medusa Store APIs
 */

export async function createCart(regionId: string): Promise<StoreCart | null> {
  const effectiveRegionId = regionId || DEFAULT_INDIA_REGION_ID;
  try {
    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/carts`, {
      method: "POST",
      headers: await getTenantHeaders(),
      body: JSON.stringify({ region_id: effectiveRegionId }),
    });

    if (!res.ok) return null;
    const json = await res.json();
    return json.cart || null;
  } catch (err: any) {
    console.error("[Storefront] createCart error:", err.message);
    return null;
  }
}

export async function getCart(cartId: string): Promise<StoreCart | null> {
  try {
    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/carts/${encodeURIComponent(cartId)}`, {
      headers: await getTenantHeaders(),
      cache: "no-store",
    });

    if (!res.ok) return null;
    const json = await res.json();
    return json.cart || null;
  } catch (err: any) {
    console.error("[Storefront] getCart error:", err.message);
    return null;
  }
}

export async function addItemToCart(
  cartId: string,
  variantId: string,
  quantity: number
): Promise<{ cart: StoreCart | null; error?: string }> {
  try {
    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/carts/${encodeURIComponent(cartId)}/line-items`,
      {
        method: "POST",
        headers: await getTenantHeaders(),
        body: JSON.stringify({ variant_id: variantId, quantity }),
      }
    );

    const json = await res.json();

    if (!res.ok) {
      return {
        cart: null,
        error: json.message || "Failed to add item to bag",
      };
    }

    return { cart: json.cart || null };
  } catch (err: any) {
    return { cart: null, error: err.message || "Network error adding item" };
  }
}

export async function updateCart(
  cartId: string,
  data: {
    region_id?: string;
    email?: string;
    shipping_address?: any;
    billing_address?: any;
  }
): Promise<{ cart: StoreCart | null; error?: string }> {
  try {
    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/carts/${encodeURIComponent(cartId)}`, {
      method: "POST",
      headers: await getTenantHeaders(),
      body: JSON.stringify(data),
    });

    const json = await res.json();
    if (!res.ok) {
      return { cart: null, error: json.message || "Failed to update cart" };
    }
    return { cart: json.cart || null };
  } catch (err: any) {
    return { cart: null, error: err.message || "Network error updating cart" };
  }
}

export async function updateCartLineItem(
  cartId: string,
  lineId: string,
  quantity: number
): Promise<{ cart: StoreCart | null; error?: string }> {
  try {
    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/carts/${encodeURIComponent(cartId)}/line-items/${encodeURIComponent(lineId)}`,
      {
        method: "POST",
        headers: await getTenantHeaders(),
        body: JSON.stringify({ quantity }),
      }
    );

    const json = await res.json();
    if (!res.ok) {
      return { cart: null, error: json.message || "Failed to update item quantity" };
    }
    return { cart: json.cart || null };
  } catch (err: any) {
    return { cart: null, error: err.message || "Network error updating item" };
  }
}

export async function deleteCartLineItem(
  cartId: string,
  lineId: string
): Promise<{ cart: StoreCart | null; error?: string }> {
  try {
    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/carts/${encodeURIComponent(cartId)}/line-items/${encodeURIComponent(lineId)}`,
      {
        method: "DELETE",
        headers: await getTenantHeaders(),
      }
    );

    const json = await res.json();
    if (!res.ok) {
      return { cart: null, error: json.message || "Failed to remove item" };
    }
    return { cart: json.cart || json.parent || null };
  } catch (err: any) {
    return { cart: null, error: err.message || "Network error removing item" };
  }
}

export async function applyPromotionToCart(
  cartId: string,
  code: string
): Promise<{ cart: StoreCart | null; error?: string }> {
  try {
    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/carts/${encodeURIComponent(cartId)}/promotions`,
      {
        method: "POST",
        headers: await getTenantHeaders(),
        body: JSON.stringify({ promo_codes: [code] }),
      }
    );

    const json = await res.json();
    if (!res.ok) {
      return { cart: null, error: json.message || "Invalid or expired promotion code" };
    }
    return { cart: json.cart || null };
  } catch (err: any) {
    return { cart: null, error: err.message || "Network error applying discount" };
  }
}

export async function removePromotionFromCart(
  cartId: string,
  code: string
): Promise<{ cart: StoreCart | null; error?: string }> {
  try {
    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/carts/${encodeURIComponent(cartId)}/promotions`,
      {
        method: "DELETE",
        headers: await getTenantHeaders(),
        body: JSON.stringify({ promo_codes: [code] }),
      }
    );

    const json = await res.json();
    if (!res.ok) {
      return { cart: null, error: json.message || "Failed to remove promotion" };
    }
    return { cart: json.cart || null };
  } catch (err: any) {
    return { cart: null, error: err.message || "Network error removing discount" };
  }
}

export async function getCartShippingOptions(
  cartId: string
): Promise<{ shipping_options: any[]; error?: string }> {
  try {
    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/shipping-options?cart_id=${encodeURIComponent(cartId)}`,
      {
        headers: await getTenantHeaders(),
        cache: "no-store",
      }
    );

    const json = await res.json();
    if (!res.ok) {
      return { shipping_options: [], error: json.message || "Failed to load shipping options" };
    }
    return { shipping_options: json.shipping_options || [] };
  } catch (err: any) {
    return { shipping_options: [], error: err.message || "Network error loading shipping options" };
  }
}

export async function setCartShippingMethod(
  cartId: string,
  optionId: string
): Promise<{ cart: StoreCart | null; error?: string }> {
  try {
    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/carts/${encodeURIComponent(cartId)}/shipping-methods`,
      {
        method: "POST",
        headers: await getTenantHeaders(),
        body: JSON.stringify({ option_id: optionId }),
      }
    );

    const json = await res.json();
    if (!res.ok) {
      return { cart: null, error: json.message || "Failed to set shipping method" };
    }
    return { cart: json.cart || null };
  } catch (err: any) {
    return { cart: null, error: err.message || "Network error setting shipping method" };
  }
}

export async function createCartPaymentCollection(
  cartId: string
): Promise<{ payment_collection: any | null; error?: string }> {
  try {
    const res = await fetch(`${MEDUSA_BACKEND_URL}/store/payment-collections`, {
      method: "POST",
      headers: await getTenantHeaders(),
      body: JSON.stringify({ cart_id: cartId }),
    });

    const json = await res.json();
    if (!res.ok) {
      return { payment_collection: null, error: json.message || "Failed to initialize payment" };
    }
    return { payment_collection: json.payment_collection || null };
  } catch (err: any) {
    return { payment_collection: null, error: err.message || "Network error initializing payment" };
  }
}

export async function createCartPaymentSession(
  paymentCollectionId: string,
  providerId: string
): Promise<{ payment_collection: any | null; error?: string }> {
  try {
    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/payment-collections/${encodeURIComponent(paymentCollectionId)}/payment-sessions`,
      {
        method: "POST",
        headers: await getTenantHeaders(),
        body: JSON.stringify({ provider_id: providerId }),
      }
    );

    const json = await res.json();
    if (!res.ok) {
      return { payment_collection: null, error: json.message || "Failed to create payment session" };
    }
    return { payment_collection: json.payment_collection || null };
  } catch (err: any) {
    return { payment_collection: null, error: err.message || "Network error creating payment session" };
  }
}

export async function completeCartOrder(
  cartId: string
): Promise<{ order: any | null; type?: string; error?: string }> {
  try {
    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/carts/${encodeURIComponent(cartId)}/complete`,
      {
        method: "POST",
        headers: await getTenantHeaders(),
      }
    );

    const json = await res.json();
    if (!res.ok) {
      return { order: null, error: json.message || "Failed to complete order" };
    }
    return { order: json.order || null, type: json.type };
  } catch (err: any) {
    return { order: null, error: err.message || "Network error completing order" };
  }
}

export async function getStoreOrder(
  orderId: string
): Promise<any | null> {
  try {
    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/store/orders/${encodeURIComponent(orderId)}?fields=*items,*shipping_address,*billing_address,*shipping_methods,*payment_collections,*payment_collections.payments`,
      {
        headers: await getTenantHeaders(),
        cache: "no-store",
      }
    );

    if (!res.ok) return null;
    const json = await res.json();
    return json.order || null;
  } catch {
    return null;
  }
}
