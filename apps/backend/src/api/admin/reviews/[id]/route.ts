import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { getReviewsPool, ensureReviewsTable, sanitizePhotos } from "../../../../lib/reviews-db";

export const PATCH = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureReviewsTable();
    const db = getReviewsPool();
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
    if (typeof payload.status === "string" && ["published", "pending", "hidden"].includes(payload.status)) {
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
    values.push(id);

    const updated = await db.query(
      `UPDATE product_reviews
       SET ${updates.join(", ")}
       WHERE id = $${values.length}
       RETURNING id, product_id, product_handle, product_title, author_name, author_email, rating, headline, body, photos, is_verified, status, created_at, updated_at`,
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
    await ensureReviewsTable();
    const db = getReviewsPool();
    const { id } = req.params;

    const deleted = await db.query(
      "DELETE FROM product_reviews WHERE id = $1 RETURNING id",
      [id]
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

