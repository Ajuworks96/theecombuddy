import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { Pool } from "pg";
import crypto from "crypto";

let pool: Pool | null = null;
let schemaReady = false;

function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString:
        process.env.DATABASE_URL ||
        "postgres://postgres:password@localhost:5432/medusa_ecom_buddy",
      max: 5,
    });
  }
  return pool;
}

async function ensureTable(): Promise<void> {
  if (schemaReady) return;
  const db = getPool();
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
    ALTER TABLE product_reviews ADD COLUMN IF NOT EXISTS tenant_id VARCHAR(64) NOT NULL DEFAULT 'ten_flagship';
    CREATE INDEX IF NOT EXISTS idx_product_reviews_product_id ON product_reviews (product_id);
    CREATE INDEX IF NOT EXISTS idx_product_reviews_handle ON product_reviews (product_handle);
    CREATE INDEX IF NOT EXISTS idx_product_reviews_status ON product_reviews (status);
    CREATE INDEX IF NOT EXISTS idx_product_reviews_created ON product_reviews (created_at DESC);
  `);
  schemaReady = true;
}

function sanitizePhotos(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((u): u is string => typeof u === "string")
    .map((u) => u.trim())
    .filter((u) => /^https?:\/\//i.test(u) || u.startsWith("/"))
    .slice(0, 5);
}

function computeSummary(rows: Array<{ rating: number }>) {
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

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureTable();
    const db = getPool();

    const productId = typeof req.query.product_id === "string" ? req.query.product_id.trim() : "";
    const productHandle =
      typeof req.query.product_handle === "string" ? req.query.product_handle.trim() : "";

    if (!productId && !productHandle) {
      return res.status(400).json({
        message: "product_id or product_handle query parameter is required",
      });
    }

    const tenantId = (req as any).store_tenant_id || "ten_flagship";
    const whereClause = productId
      ? "WHERE product_id = $1 AND status = 'published' AND COALESCE(tenant_id, 'ten_flagship') = $2"
      : "WHERE product_handle = $1 AND status = 'published' AND COALESCE(tenant_id, 'ten_flagship') = $2";
    const param = productId || productHandle;

    const result = await db.query(
      `SELECT id, product_id, product_handle, product_title, author_name, rating, headline, body, photos, is_verified, status, created_at, updated_at
       FROM product_reviews
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT 200`,
      [param, tenantId]
    );

    const reviews = result.rows.map((r: any) => ({
      ...r,
      photos: Array.isArray(r.photos) ? r.photos : [],
    }));
    const summary = computeSummary(reviews);

    return res.status(200).json({ reviews, summary });
  } catch (err: any) {
    console.error("[store/reviews] GET error:", err?.message || err);
    return res.status(500).json({ message: "Failed to load product reviews" });
  }
};

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureTable();
    const db = getPool();
    const payload = (req.body || {}) as Record<string, any>;

    const product_id = String(payload.product_id || "").trim();
    const product_handle = payload.product_handle ? String(payload.product_handle).trim() : null;
    const product_title = payload.product_title ? String(payload.product_title).trim() : null;
    const author_name = String(payload.author_name || "").trim();
    const author_email = payload.author_email ? String(payload.author_email).trim() : null;
    const rating = Math.max(1, Math.min(5, Math.round(Number(payload.rating) || 0)));
    const headline = String(payload.headline || "").trim();
    const body = String(payload.body || "").trim();
    const photos = sanitizePhotos(payload.photos);

    if (!product_id || !author_name || !headline || !body || rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "product_id, author_name, rating (1-5), headline, and body are required",
      });
    }

    const id = `rev_${crypto.randomBytes(10).toString("hex")}`;
    const tenantId = (req as any).store_tenant_id || "ten_flagship";
    const inserted = await db.query(
      `INSERT INTO product_reviews
        (id, tenant_id, product_id, product_handle, product_title, author_name, author_email, rating, headline, body, photos, is_verified, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12, 'published', NOW(), NOW())
       RETURNING id, product_id, product_handle, product_title, author_name, rating, headline, body, photos, is_verified, status, created_at, updated_at`,
      [
        id,
        tenantId,
        product_id,
        product_handle,
        product_title,
        author_name,
        author_email,
        rating,
        headline,
        body,
        JSON.stringify(photos),
        false,
      ]
    );

    return res.status(201).json({ review: inserted.rows[0] });
  } catch (err: any) {
    console.error("[store/reviews] POST error:", err?.message || err);
    return res.status(500).json({ message: "Failed to submit review" });
  }
};
