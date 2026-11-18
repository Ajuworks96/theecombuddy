import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import {
  getReviewsPool,
  ensureReviewsTable,
  generateReviewId,
  sanitizePhotos,
} from "../../../lib/reviews-db";

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureReviewsTable();
    const db = getReviewsPool();

    const productId = typeof req.query.product_id === "string" ? req.query.product_id.trim() : "";
    const status = typeof req.query.status === "string" ? req.query.status.trim() : "";

    const conditions: string[] = [];
    const params: any[] = [];

    if (productId) {
      params.push(productId);
      conditions.push(`product_id = $${params.length}`);
    }
    if (status && ["published", "pending", "hidden"].includes(status)) {
      params.push(status);
      conditions.push(`status = $${params.length}`);
    }

    const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const result = await db.query(
      `SELECT id, product_id, product_handle, product_title, author_name, author_email, rating, headline, body, photos, is_verified, status, created_at, updated_at
       FROM product_reviews
       ${whereSql}
       ORDER BY created_at DESC
       LIMIT 500`,
      params
    );

    const reviews = result.rows.map((r: any) => ({
      ...r,
      photos: Array.isArray(r.photos) ? r.photos : [],
    }));

    return res.status(200).json({ reviews, count: reviews.length });
  } catch (err: any) {
    console.error("[admin/reviews] GET error:", err?.message || err);
    return res.status(500).json({ message: "Failed to load admin reviews" });
  }
};

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureReviewsTable();
    const db = getReviewsPool();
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
    const is_verified = payload.is_verified !== false;
    const status = ["published", "pending", "hidden"].includes(payload.status)
      ? payload.status
      : "published";

    if (!product_id || !author_name || !headline || !body || rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "product_id, author_name, rating (1-5), headline, and body are required",
      });
    }

    const id = generateReviewId();
    const inserted = await db.query(
      `INSERT INTO product_reviews
        (id, product_id, product_handle, product_title, author_name, author_email, rating, headline, body, photos, is_verified, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12, NOW(), NOW())
       RETURNING id, product_id, product_handle, product_title, author_name, author_email, rating, headline, body, photos, is_verified, status, created_at, updated_at`,
      [
        id,
        product_id,
        product_handle,
        product_title,
        author_name,
        author_email,
        rating,
        headline,
        body,
        JSON.stringify(photos),
        is_verified,
        status,
      ]
    );

    return res.status(201).json({ review: inserted.rows[0] });
  } catch (err: any) {
    console.error("[admin/reviews] POST error:", err?.message || err);
    return res.status(500).json({ message: "Failed to create review" });
  }
};

