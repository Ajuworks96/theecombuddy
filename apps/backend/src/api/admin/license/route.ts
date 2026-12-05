import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { Pool } from "pg";

const VENDOR_PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAkbH2PoAQGSBuKtOxu/8L
qCpv5cD1AwTZbVALeRVWTSff0vLAX/1vFbfOC2Mm0YpV4mLyQrLFhWcv/F2fbvpy
bOa1lSxQ+g5c6ddGA1xh1twXw9nzwakr+mSdI2T2D7CgkQWdoSJH34FahEudniNC
QpudEp1fHfWbO4Qy+BdLXMEV/sMtBbKa8gr545CUMEyd5Q/Ud8rfqFCvKAl00I/S
BIRHyFBn9Ouc4h8BDT/VlOBZqYsgnbjDWM5Y74ok8nd2z2oCiuHzW+ZCcEW0MZU4
ah8p4C4TFFJHuJ5flAdP+ipw9r23GEWcbvaLhWVQk29hpfGz8jYxbscG1yVDZgZH
MwIDAQAB
-----END PUBLIC KEY-----`;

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

async function ensureLicenseTable(): Promise<void> {
  if (schemaReady) return;
  const db = getPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS system_licenses (
      id VARCHAR(32) PRIMARY KEY DEFAULT 'primary',
      manifest_raw TEXT,
      manifest JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE system_licenses ADD COLUMN IF NOT EXISTS manifest_raw TEXT;
  `);
  schemaReady = true;
}

function canonicalizePayload(payload: any): string {
  const clone = { ...payload };
  delete clone.signature;
  const sortedKeys = Object.keys(clone).sort();
  const sortedObj: Record<string, any> = {};
  for (const key of sortedKeys) {
    sortedObj[key] = clone[key];
  }
  return JSON.stringify(sortedObj);
}

function verifyManifest(manifest: any, activeDomain?: string) {
  if (!manifest) {
    return {
      valid: false,
      status: "unlicensed",
      message: "No perpetual license file detected. System running in evaluation mode.",
    };
  }
  if (!manifest.signature) {
    return {
      valid: false,
      status: "invalid_signature",
      message: "License signature missing. System running in evaluation mode.",
    };
  }
  try {
    const canonicalData = canonicalizePayload(manifest);
    const verifier = crypto.createVerify("SHA256");
    verifier.update(canonicalData);
    verifier.end();
    const signatureValid = verifier.verify(VENDOR_PUBLIC_KEY, manifest.signature, "base64");
    if (!signatureValid) {
      return {
        valid: false,
        status: "invalid_signature",
        message: "Cryptographic signature mismatch. License manifest has been altered or forged.",
      };
    }
    if (activeDomain) {
      const permitted: string[] = manifest.permitted_domains || [];
      const domainMatches = permitted.some((p) => {
        if (p === "*") return true;
        if (p.startsWith("*.")) {
          const suffix = p.slice(2);
          return activeDomain === suffix || activeDomain.endsWith(`.${suffix}`);
        }
        return activeDomain.toLowerCase() === p.toLowerCase();
      });
      if (!domainMatches) {
        return {
          valid: true,
          status: "domain_mismatch",
          message: `Active domain '${activeDomain}' is outside permitted domains (${permitted.join(", ")}).`,
          license: manifest,
          licensee: manifest.licensee_name,
          permitted_domains: manifest.permitted_domains,
          issue_date: manifest.issue_date,
          license_type: manifest.license_type,
        };
      }
    }
    return {
      valid: true,
      status: "valid",
      message: `Licensed to ${manifest.licensee_name} (Perpetual License)`,
      license: manifest,
      licensee: manifest.licensee_name,
      permitted_domains: manifest.permitted_domains,
      issue_date: manifest.issue_date,
      license_type: manifest.license_type,
    };
  } catch (err: any) {
    return {
      valid: false,
      status: "invalid_signature",
      message: `License validation error: ${err?.message}`,
    };
  }
}

function readLocalLicenseRaw(): { raw: string; parsed: any } | null {
  const candidates = [
    process.env.LICENSE_FILE_PATH || "",
    "/app/deploy/license.json",
    path.resolve(process.cwd(), "deploy/license.json"),
    path.resolve(process.cwd(), "../../deploy/license.json"),
  ].filter(Boolean);
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) {
        const raw = fs.readFileSync(p, "utf-8");
        return { raw, parsed: JSON.parse(raw) };
      }
    } catch {}
  }
  return null;
}

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureLicenseTable();
    const db = getPool();
    const host = String((req.query as any)?.host || req.headers["host"] || "localhost").split(":")[0];

    let manifest: any = null;
    const rowRes = await db.query(
      "SELECT manifest_raw, manifest FROM system_licenses WHERE id = 'primary' LIMIT 1"
    );
    if (rowRes.rows.length > 0 && rowRes.rows[0].manifest_raw) {
      manifest = JSON.parse(rowRes.rows[0].manifest_raw);
    } else {
      const local = readLocalLicenseRaw();
      if (local) {
        manifest = local.parsed;
        await db.query(
          `INSERT INTO system_licenses (id, manifest_raw, manifest, updated_at)
           VALUES ('primary', $1, $2::jsonb, NOW())
           ON CONFLICT (id) DO UPDATE SET manifest_raw = EXCLUDED.manifest_raw, manifest = EXCLUDED.manifest, updated_at = NOW()`,
          [local.raw, JSON.stringify(local.parsed)]
        );
      }
    }

    const verification = verifyManifest(manifest, host);
    return res.status(200).json({
      verification,
      installed: Boolean(manifest),
      licensePath: "/app/deploy/license.json",
    });
  } catch (err: any) {
    console.error("[admin/license] GET error:", err?.message || err);
    return res.status(500).json({ message: err?.message || "Failed to read license" });
  }
};

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureLicenseTable();
    const db = getPool();
    const body = req.body as any;
    const host = String(req.headers["host"] || "localhost").split(":")[0];
    const raw = typeof body === "string" ? body : JSON.stringify(body);
    const manifest = typeof body === "string" ? JSON.parse(body) : body;

    const verification = verifyManifest(manifest, host);
    if (!verification.valid) {
      return res.status(400).json({ message: verification.message, verification });
    }

    await db.query(
      `INSERT INTO system_licenses (id, manifest_raw, manifest, updated_at)
       VALUES ('primary', $1, $2::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE SET manifest_raw = EXCLUDED.manifest_raw, manifest = EXCLUDED.manifest, updated_at = NOW()`,
      [raw, JSON.stringify(manifest)]
    );

    return res.status(200).json({
      success: true,
      message: "License installed successfully and cryptographically verified offline.",
      verification,
    });
  } catch (err: any) {
    return res.status(400).json({ message: `Invalid license format: ${err?.message}` });
  }
};
