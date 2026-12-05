import React from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { medusaAdmin } from "@/lib/medusa-admin-client";
import { Sidebar } from "@/components/sidebar";
import { Header } from "@/components/header";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  let tenantInfo: any = null;
  try {
    const backendUrl = (
      process.env.MEDUSA_BACKEND_URL ||
      process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
      "http://localhost:9000"
    ).replace(/\/$/, "");
    const tRes = await fetch(`${backendUrl}/admin/saas/tenant`, {
      headers: { Authorization: `Bearer ${session.token}` },
      cache: "no-store",
    });
    if (tRes.ok) {
      const tJson = await tRes.json().catch(() => null);
      tenantInfo = tJson?.tenant || null;
    }
  } catch {
    // Non-fatal fallback
  }

  // Validate session token with Medusa Admin backend; if expired (401), cleanly redirect to logout handler
  try {
    await medusaAdmin.getMe(session.token);
  } catch (err: any) {
    if (err?.status === 401 || err?.message?.toLowerCase().includes("unauthorized")) {
      redirect("/api/auth/logout?expired=true");
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Backoffice Sidebar */}
      <Sidebar userEmail={session.user.email} tenant={tenantInfo} />

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          storeName={tenantInfo?.store_name}
          storefrontSlug={tenantInfo?.slug}
          planId={tenantInfo?.plan_id}
        />
        <main className="flex-1 overflow-y-auto bg-slate-50/60 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

