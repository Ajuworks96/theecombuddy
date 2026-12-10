import React from "react";
import { merchantConfig } from "@/config/merchant.config";
import { SettingsClient } from "@/components/SettingsClient";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await getSession();
  let tenantInfo: any = null;

  if (session?.token) {
    try {
      const backendUrl = (
        process.env.MEDUSA_BACKEND_URL ||
        process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
        "http://localhost:9000"
      ).replace(/\/$/, "");
      const res = await fetch(`${backendUrl}/admin/saas/tenant`, {
        headers: { Authorization: `Bearer ${session.token}` },
        cache: "no-store",
      });
      if (res.ok) {
        const json: any = await res.json().catch(() => null);
        tenantInfo = json?.tenant || null;
      }
    } catch {
      // Non-fatal fallback
    }
  }

  const isSuperAdmin = tenantInfo?.role === "super_admin";
  return (
    <SettingsClient
      initialConfig={merchantConfig}
      tenantInfo={tenantInfo}
      isSuperAdmin={isSuperAdmin}
    />
  );
}
