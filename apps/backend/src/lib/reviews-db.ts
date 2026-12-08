import { Pool } from "pg";
import crypto from "crypto";

export interface ProductReviewRow {
  id: string;
  product_id: string;
  product_handle: string | null;
  product_title: string | null;
  author_name: string;
  author_email: string | null;
  rating: number;
  headline: string;
  body: string;
  photos: string[];
  is_verified: boolean;
  status: "published" | "pending" | "hidden";
  created_at: string;
  updated_at: string;
}

export interface ReviewSummary {
  average_rating: number;
  total_count: number;
  breakdown: Record<number, { count: number; percentage: number }>;
}

let schemaReady = false;

export function getReviewsPool(): Pool {
  const g = globalThis as any;
  if (!g.__tebPgPool) {
    g.__tebPgPool = new Pool({
      connectionString:
        process.env.DATABASE_URL ||
        "postgres://postgres:password@localhost:5432/medusa_ecom_buddy",
      max: 20,
      idleTimeoutMillis: 30000,
    });
  }
  return g.__tebPgPool;
}

export async function ensureReviewsTable(): Promise<void> {
  if (schemaReady) return;
  const db = getReviewsPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS product_reviews (
      id VARCHAR(64) PRIMARY KEY,
      product_id VARCHAR(128) NOT NULL,
      product_handle VARCHAR(255),
      product_title VARCHAR(255),
      author_name VARCHAR(255) NOT NULL,
      author_email VARCHAR(255),
      rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
      headline VARCHAR(255) NOT NULL,
      body TEXT NOT NULL,
      photos JSONB NOT NULL DEFAULT '[]'::jsonb,
      is_verified BOOLEAN NOT NULL DEFAULT true,
      status VARCHAR(20) NOT NULL DEFAULT 'published',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_product_reviews_product_id ON product_reviews (product_id);
    CREATE INDEX IF NOT EXISTS idx_product_reviews_handle ON product_reviews (product_handle);
    CREATE INDEX IF NOT EXISTS idx_product_reviews_status ON product_reviews (status);
    CREATE INDEX IF NOT EXISTS idx_product_reviews_created ON product_reviews (created_at DESC);
  `);
  schemaReady = true;
}

export function generateReviewId(): string {
  return `rev_${crypto.randomBytes(10).toString("hex")}`;
}

export function sanitizePhotos(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((u): u is string => typeof u === "string")
    .map((u) => u.trim())
    .filter((u) => /^https?:\/\//i.test(u) || u.startsWith("/"))
    .slice(0, 5);
}

export function computeReviewSummary(rows: Array<{ rating: number }>): ReviewSummary {
  const total = rows.length;
  const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;

  for (const r of rows) {
    const val = Math.max(1, Math.min(5, Math.round(Number(r.rating) || 5)));
    counts[val] = (counts[val] || 0) + 1;
    sum += val;
  }

  const breakdown: Record<number, { count: number; percentage: number }> = {
    5: { count: counts[5], percentage: total > 0 ? Math.round((counts[5] / total) * 100) : 0 },
    4: { count: counts[4], percentage: total > 0 ? Math.round((counts[4] / total) * 100) : 0 },
    3: { count: counts[3], percentage: total > 0 ? Math.round((counts[3] / total) * 100) : 0 },
    2: { count: counts[2], percentage: total > 0 ? Math.round((counts[2] / total) * 100) : 0 },
    1: { count: counts[1], percentage: total > 0 ? Math.round((counts[1] / total) * 100) : 0 },
  };

  return {
    average_rating: total > 0 ? Number((sum / total).toFixed(1)) : 0,
    total_count: total,
    breakdown,
  };
}

