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

const DEFAULT_FX_SETTINGS = {
  provider: "open_er_api",
  apiKey: "",
  baseCurrency: "INR",
  refreshPolicy: "daily",
  markupPercent: 2.5,
  roundingRules: {
    USD: "point_99",
    EUR: "point_95",
    GBP: "point_99",
    AED: "integer",
    INR: "integer",
  },
  manualRates: {
    INR: 1,
    USD: 0.0105,
    AED: 0.0385,
    EUR: 0.0094,
    GBP: 0.0079,
  },
  rates: {
    INR: 1,
    USD: 0.0105,
    AED: 0.0385,
    EUR: 0.0094,
    GBP: 0.0079,
  },
  isAutomaticAvailable: true,
  outageStatus: "healthy",
};

async function ensureFxTable(): Promise<void> {
  if (schemaReady) return;
  const db = getPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS merchant_fx_settings (
      id VARCHAR(64) PRIMARY KEY DEFAULT 'default',
      config JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE merchant_fx_settings ALTER COLUMN id TYPE VARCHAR(64);
  `);
  schemaReady = true;
}

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureFxTable();
    const db = getPool();
    const tenantId = (req as any).tenant_id || "ten_flagship";
    const fxId = tenantId === "ten_flagship" ? "default" : tenantId;
    const rowRes = await db.query("SELECT config FROM merchant_fx_settings WHERE id = $1 LIMIT 1", [fxId]);
    if (rowRes.rows.length > 0 && rowRes.rows[0].config) {
      return res.status(200).json({ settings: rowRes.rows[0].config });
    }

    const now = new Date().toISOString();
    const initial = { ...DEFAULT_FX_SETTINGS, lastFetchedAt: now, lastVerifiedAt: now };
    await db.query(
      `INSERT INTO merchant_fx_settings (id, config, updated_at) VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (id) DO NOTHING`,
      [fxId, JSON.stringify(initial)]
    );
    return res.status(200).json({ settings: initial });
  } catch (err: any) {
    console.error("[admin/fx-settings] GET error:", err?.message || err);
    return res.status(500).json({ error: err?.message || "Failed to load FX settings" });
  }
};

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureFxTable();
    const db = getPool();
    const tenantId = (req as any).tenant_id || "ten_flagship";
    const fxId = tenantId === "ten_flagship" ? "default" : tenantId;
    const body = (req.body || {}) as Record<string, any>;

    const curRes = await db.query("SELECT config FROM merchant_fx_settings WHERE id = $1 LIMIT 1", [fxId]);
    const current = curRes.rows[0]?.config || DEFAULT_FX_SETTINGS;

    const merged = {
      ...DEFAULT_FX_SETTINGS,
      ...current,
      ...body,
      baseCurrency: String(body.baseCurrency || current.baseCurrency || "INR").toUpperCase(),
      roundingRules: {
        ...DEFAULT_FX_SETTINGS.roundingRules,
        ...(current.roundingRules || {}),
        ...(body.roundingRules || {}),
      },
      manualRates: {
        ...DEFAULT_FX_SETTINGS.manualRates,
        ...(current.manualRates || {}),
        ...(body.manualRates || {}),
      },
      rates: {
        ...DEFAULT_FX_SETTINGS.rates,
        ...(current.rates || {}),
        ...(body.rates || {}),
      },
    };

    await db.query(
      `INSERT INTO merchant_fx_settings (id, config, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE SET config = EXCLUDED.config, updated_at = NOW()`,
      [fxId, JSON.stringify(merged)]
    );

    return res.status(200).json({ settings: merged });
  } catch (err: any) {
    console.error("[admin/fx-settings] POST error:", err?.message || err);
    return res.status(500).json({ error: err?.message || "Failed to save FX settings" });
  }
};
