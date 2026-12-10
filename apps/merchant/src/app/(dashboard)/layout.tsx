import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { medusaAdmin } from "@/lib/medusa-admin-client";
import { Sidebar } from "@/components/sidebar";
import { Header } from "@/components/header";

async function fetchActiveTenant(token: string) {
  try {
    const backendUrl = (
      process.env.MEDUSA_BACKEND_URL ||
      process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
      "http://localhost:9000"
    ).replace(/\/$/, "");
    const tRes = await fetch(`${backendUrl}/admin/saas/tenant`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (tRes.ok) {
      const tJson = await tRes.json().catch(() => null);
      return tJson?.tenant || null;
    }
  } catch {
    // Non-fatal fallback
  }
  return null;
}

export async function generateMetadata(): Promise<Metadata> {
  const session = await getSession();
  if (!session?.token) return { title: "Store Admin" };
  const tenantInfo = await fetchActiveTenant(session.token);
  if (tenantInfo?.store_name) {
    return {
      title: {
        absolute:
          tenantInfo.role === "super_admin"
            ? `${tenantInfo.store_name} — Platform & Store Admin`
            : `${tenantInfo.store_name} — Store Admin`,
      },
    };
  }
  return { title: { absolute: "Store Admin" } };
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const tenantInfo = await fetchActiveTenant(session.token);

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

