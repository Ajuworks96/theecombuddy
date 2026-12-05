import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { Pool } from "pg";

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

export const PATCH = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureTable();
    const db = getPool();
    const { id } = req.params;
    const payload = (req.body || {}) as Record<string, any>;

    const updates: string[] = [];
    const values: any[] = [];

    if (typeof payload.author_name === "string" && payload.author_name.trim()) {
      values.push(payload.author_name.trim());
      updates.push(`author_name = $${values.length}`);
    }
    if (typeof payload.headline === "string" && payload.headline.trim()) {
      values.push(payload.headline.trim());
      updates.push(`headline = $${values.length}`);
    }
    if (typeof payload.body === "string" && payload.body.trim()) {
      values.push(payload.body.trim());
      updates.push(`body = $${values.length}`);
    }
    if (payload.rating !== undefined) {
      const rating = Math.max(1, Math.min(5, Math.round(Number(payload.rating) || 5)));
      values.push(rating);
      updates.push(`rating = $${values.length}`);
    }
    if (typeof payload.is_verified === "boolean") {
      values.push(payload.is_verified);
      updates.push(`is_verified = $${values.length}`);
    }
    if (
      typeof payload.status === "string" &&
      ["published", "pending", "hidden"].includes(payload.status)
    ) {
      values.push(payload.status);
      updates.push(`status = $${values.length}`);
    }
    if (Array.isArray(payload.photos)) {
      values.push(JSON.stringify(sanitizePhotos(payload.photos)));
      updates.push(`photos = $${values.length}::jsonb`);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: "No valid fields provided for update" });
    }

    updates.push("updated_at = NOW()");
    const tenantId = (req as any).tenant_id || "ten_flagship";
    values.push(id);
    const idParam = `$${values.length}`;
    values.push(tenantId);
    const tenantParam = `$${values.length}`;

    const updated = await db.query(
      `UPDATE product_reviews
       SET ${updates.join(", ")}
       WHERE id = ${idParam} AND tenant_id = ${tenantParam}
       RETURNING id, tenant_id, product_id, product_handle, product_title, author_name, author_email, rating, headline, body, photos, is_verified, status, created_at, updated_at`,
      values
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ message: "Review not found" });
    }

    return res.status(200).json({ review: updated.rows[0] });
  } catch (err: any) {
    console.error("[admin/reviews/:id] PATCH error:", err?.message || err);
    return res.status(500).json({ message: "Failed to update review" });
  }
};

export const DELETE = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureTable();
    const db = getPool();
    const { id } = req.params;
    const tenantId = (req as any).tenant_id || "ten_flagship";

    const deleted = await db.query(
      "DELETE FROM product_reviews WHERE id = $1 AND tenant_id = $2 RETURNING id",
      [id, tenantId]
    );

    if (deleted.rows.length === 0) {
      return res.status(404).json({ message: "Review not found" });
    }

    return res.status(200).json({ id, deleted: true });
  } catch (err: any) {
    console.error("[admin/reviews/:id] DELETE error:", err?.message || err);
    return res.status(500).json({ message: "Failed to delete review" });
  }
};
