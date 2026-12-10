import { NextRequest, NextResponse } from "next/server";
import { medusaAdmin, MedusaApiError } from "@/lib/medusa-admin-client";
import { setSession } from "@/lib/session";

export const dynamic = "force-dynamic";

function sanitizeRedirectPath(raw?: string | null): string {
  const val = String(raw || "/").trim();
  if (!val.startsWith("/") || val.startsWith("//")) return "/";
  return val;
}

/**
 * Cryptographically verifies a Medusa Admin JWT issued during store creation
 * against the backend `/admin/users/me`, sets the HTTP-only session cookie,
 * and drops the merchant straight into their Store Admin Panel without re-entering credentials.
 */
export async function POST(req: NextRequest) {
  const contentType = req.headers.get("content-type") || "";
  let ssoToken = "";
  let redirectTo = "/";
  let isJson = false;

  try {
    if (contentType.includes("application/json")) {
      isJson = true;
      const body: any = await req.json().catch(() => ({}));
      ssoToken = String(body.sso_token || body.token || "").trim();
      redirectTo = sanitizeRedirectPath(body.redirect_to);
    } else {
      const formData = await req.formData();
      ssoToken = String(formData.get("sso_token") || formData.get("token") || "").trim();
      redirectTo = sanitizeRedirectPath(String(formData.get("redirect_to") || "/"));
    }

    if (!ssoToken || ssoToken.length < 20) {
      if (isJson) {
        return NextResponse.json({ error: "Missing or invalid SSO token" }, { status: 400 });
      }
      return NextResponse.redirect(new URL("/login", req.url), 303);
    }

    const user = await medusaAdmin.getMe(ssoToken);
    if (!user?.id || !user?.email) {
      throw new MedusaApiError("Unverified SSO token", 401);
    }

    await setSession(ssoToken, {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
    });

    if (isJson) {
      return NextResponse.json({ success: true, user });
    }
    return NextResponse.redirect(new URL(redirectTo, req.url), 303);
  } catch (err: any) {
    if (isJson) {
      return NextResponse.json(
        { error: err?.message || "Invalid SSO session" },
        { status: err instanceof MedusaApiError ? err.status : 401 }
      );
    }
    return NextResponse.redirect(new URL("/login?expired=true", req.url), 303);
  }
}
