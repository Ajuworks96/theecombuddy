import React from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { StoreSwitchGuard } from "@/components/StoreSwitchGuard";

export const dynamic = "force-dynamic";

export default async function StoreScopedAdminEntry({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ name?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const cleanSlug = String(slug || "").toLowerCase();
  const displayRequestedName =
    sp?.name ||
    cleanSlug
      .split("-")
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
      .join(" ");

  const session = await getSession();
  if (!session) {
    redirect(
      `/login?store=${encodeURIComponent(cleanSlug)}&name=${encodeURIComponent(
        displayRequestedName
      )}`
    );
  }

  const backendUrl = (
    process.env.MEDUSA_BACKEND_URL ||
    process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
    "http://localhost:9000"
  ).replace(/\/$/, "");

  let activeTenant: { slug?: string; store_name?: string } | null = null;
  try {
    const res = await fetch(`${backendUrl}/admin/saas/tenant`, {
      headers: { Authorization: `Bearer ${session.token}` },
      cache: "no-store",
    });
    if (res.ok) {
      const json: any = await res.json().catch(() => null);
      activeTenant = json?.tenant || null;
    }
  } catch {
    // Non-fatal fallback
  }

  if (activeTenant?.slug && activeTenant.slug.toLowerCase() === cleanSlug) {
    redirect("/");
  }

  return (
    <StoreSwitchGuard
      currentStoreName={activeTenant?.store_name || "Current Store"}
      currentSlug={activeTenant?.slug || "active"}
      requestedSlug={cleanSlug}
      requestedStoreName={displayRequestedName}
    />
  );
}
