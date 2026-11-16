import React from "react";
import { redirect } from "next/navigation";
import { getSession, clearSession } from "@/lib/session";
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

  // Validate session token with Medusa Admin backend; if expired (401), cleanly redirect to login
  try {
    await medusaAdmin.getMe(session.token);
  } catch (err: any) {
    if (err?.status === 401 || err?.message?.toLowerCase().includes("unauthorized")) {
      await clearSession();
      redirect("/login?expired=true");
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Backoffice Sidebar */}
      <Sidebar userEmail={session.user.email} />

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto bg-slate-50/60 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

