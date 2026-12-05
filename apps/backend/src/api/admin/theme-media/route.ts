import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { Pool } from "pg";
import path from "path";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
  "image/x-icon",
  "image/vnd.microsoft.icon",
]);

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

async function ensureMediaTable(): Promise<void> {
  if (schemaReady) return;
  const db = getPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS media_assets (
      id VARCHAR(128) PRIMARY KEY,
      filename VARCHAR(255) NOT NULL,
      mime_type VARCHAR(100) NOT NULL,
      asset_type VARCHAR(50) NOT NULL DEFAULT 'general',
      size_bytes INT NOT NULL,
      data_base64 TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE media_assets ADD COLUMN IF NOT EXISTS tenant_id VARCHAR(64) NOT NULL DEFAULT 'ten_flagship';
  `);
  schemaReady = true;
}

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureMediaTable();
    const tenantId = (req as any).tenant_id || "ten_flagship";
    const db = getPool();
    const body = (req.body || {}) as Record<string, any>;

    const filename = String(body.filename || "asset.png").trim();
    const mimeType = String(body.mimeType || "").trim().toLowerCase();
    const assetType = String(body.assetType || "general").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32) || "general";
    const dataBase64 = String(body.dataBase64 || "").trim();

    if (!dataBase64 || !ALLOWED_MIME_TYPES.has(mimeType)) {
      return res.status(400).json({
        error: `Unsupported or empty upload (${mimeType}). Allowed: JPEG, PNG, WebP, SVG, ICO.`,
      });
    }

    const buffer = Buffer.from(dataBase64, "base64");
    if (buffer.length === 0 || buffer.length > MAX_FILE_SIZE) {
      return res.status(400).json({
        error: `File size exceeds 5 MB limit (${(buffer.length / (1024 * 1024)).toFixed(2)} MB).`,
      });
    }

    if (mimeType === "image/svg+xml") {
      const text = buffer.toString("utf-8");
      if (/<script\b/i.test(text) || /\bon\w+\s*=/i.test(text) || /javascript:/i.test(text)) {
        return res.status(400).json({
          error: "SVG contains unsafe script elements or event handlers",
        });
      }
    }

    const ext = path.extname(filename).toLowerCase() || (mimeType === "image/svg+xml" ? ".svg" : ".png");
    const safeBase = path.basename(filename, ext).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 30) || "asset";
    const id = `theme_${assetType}_${Date.now()}_${safeBase}${ext}`;

    await db.query(
      `INSERT INTO media_assets (id, tenant_id, filename, mime_type, asset_type, size_bytes, data_base64, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
      [id, tenantId, id, mimeType, assetType, buffer.length, dataBase64]
    );

    return res.status(201).json({
      id,
      filename: id,
      path: `/media/${id}`,
      size: buffer.length,
      mimeType,
      assetType,
      uploadedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error("[admin/theme-media] POST error:", err?.message || err);
    return res.status(500).json({ error: err?.message || "Failed to store theme asset" });
  }
};

export const DELETE = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureMediaTable();
    const tenantId = (req as any).tenant_id || "ten_flagship";
    const db = getPool();
    const filename = path.basename(String((req.query as any)?.filename || "").trim());
    if (!filename) {
      return res.status(400).json({ error: "Filename is required" });
    }

    const pubRes = await db.query(
      "SELECT theme_data FROM theme_configurations WHERE status = 'published' AND COALESCE(tenant_id, 'ten_flagship') = $1 ORDER BY version DESC LIMIT 1",
      [tenantId]
    );
    if (pubRes.rows.length > 0 && JSON.stringify(pubRes.rows[0].theme_data).includes(filename)) {
      return res.status(409).json({
        error: "Cannot delete asset: file is currently referenced in the published theme configuration.",
      });
    }

    const del = await db.query(
      "DELETE FROM media_assets WHERE (id = $1 OR filename = $1) AND COALESCE(tenant_id, 'ten_flagship') = $2",
      [filename, tenantId]
    );
    if (del.rowCount === 0) {
      return res.status(404).json({ error: "File not found" });
    }

    return res.status(200).json({ message: `Asset '${filename}' deleted successfully` });
  } catch (err: any) {
    console.error("[admin/theme-media] DELETE error:", err?.message || err);
    return res.status(500).json({ error: err?.message || "Failed to delete asset" });
  }
};
