import { NextRequest, NextResponse } from "next/server";
import { MEDUSA_BACKEND_URL } from "@/lib/tenant-context";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const res = await fetch(`${MEDUSA_BACKEND_URL}/saas/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));

    const ownerPass = String(body?.password || body?.owner_password || "");
    let ssoToken: string | null = null;
    if (res.ok && data?.tenant?.slug && body?.owner_email && ownerPass) {
      try {
        const authRes = await fetch(`${MEDUSA_BACKEND_URL}/auth/user/emailpass`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: String(body.owner_email).trim().toLowerCase(),
            password: ownerPass,
          }),
          signal: AbortSignal.timeout(5000),
          cache: "no-store",
        });
        if (authRes.ok) {
          const authJson: any = await authRes.json().catch(() => null);
          if (authJson?.token) ssoToken = String(authJson.token);
        }
      } catch {
        // Non-fatal; merchant can still sign in manually at /s/<slug>/admin
      }
    }

    return NextResponse.json(
      {
        ...data,
        ...(ssoToken ? { sso_token: ssoToken } : {}),
        ...(data?.tenant?.slug ? { admin_path: `/s/${data.tenant.slug}/admin` } : {}),
      },
      { status: res.status }
    );
  } catch (err: any) {
    return NextResponse.json(
      { message: err?.message || "Failed to provision store" },
      { status: 500 }
    );
  }
}
