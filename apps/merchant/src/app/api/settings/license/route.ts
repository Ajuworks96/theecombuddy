import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { readInstalledLicense, verifyLicense, getLicenseFilePath } from "@/lib/license";
import type { LicenseManifest } from "@the-ecom-buddy/types";

export const dynamic = "force-dynamic";

const MEDUSA_BACKEND_URL = (
  process.env.MEDUSA_BACKEND_URL ||
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
  "http://localhost:9000"
).replace(/\/$/, "");

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session?.token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const host = req.headers.get("host")?.split(":")[0] || "localhost";

  try {
    const res = await fetch(
      `${MEDUSA_BACKEND_URL}/admin/license?host=${encodeURIComponent(host)}`,
      {
        headers: { Authorization: `Bearer ${session.token}` },
        cache: "no-store",
      }
    );
    if (res.ok) {
      const data = await res.json();
      return NextResponse.json(data);
    }
  } catch {}

  const manifest = readInstalledLicense();
  const verification = verifyLicense(manifest, host);
  return NextResponse.json({
    verification,
    installed: Boolean(manifest),
    licensePath: getLicenseFilePath(),
  });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const manifest: LicenseManifest = typeof body === "string" ? JSON.parse(body) : body;
    const host = req.headers.get("host")?.split(":")[0] || "localhost";

    const res = await fetch(`${MEDUSA_BACKEND_URL}/admin/license`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.token}`,
        "Content-Type": "application/json",
        Host: host,
      },
      body: JSON.stringify(manifest),
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    return NextResponse.json(
      { message: `Invalid license format: ${err.message}` },
      { status: 400 }
    );
  }
}
