import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { Pool } from "pg";

let pool: Pool | null = null;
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

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const id = String((req.params as any)?.id || "").trim();
    if (!id) {
      return res.status(404).send("Not found");
    }

    const db = getPool();
    const rowRes = await db.query(
      "SELECT mime_type, data_base64, filename FROM media_assets WHERE id = $1 OR filename = $1 LIMIT 1",
      [id]
    );

    if (rowRes.rows.length === 0) {
      return res.status(404).send("Media not found");
    }

    const asset = rowRes.rows[0];
    const buffer = Buffer.from(asset.data_base64, "base64");

    res.setHeader("Content-Type", asset.mime_type || "application/octet-stream");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.setHeader("Content-Length", String(buffer.length));
    return res.status(200).send(buffer);
  } catch (err: any) {
    console.error("[media] GET error:", err?.message || err);
    return res.status(404).send("Media not found");
  }
};
