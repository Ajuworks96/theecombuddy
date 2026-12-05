import React from "react";
import { SaasPortalClient, type SaasPlanItem } from "@/components/SaasPortalClient";
import { MEDUSA_BACKEND_URL } from "@/lib/tenant-context";

export const dynamic = "force-dynamic";

async function loadPlans(): Promise<SaasPlanItem[]> {
  try {
    const res = await fetch(`${MEDUSA_BACKEND_URL}/saas/plans`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.plans) ? data.plans : [];
  } catch {
    return [];
  }
}

export default async function PricingPage() {
  const plans = await loadPlans();
  return <SaasPortalClient initialPlans={plans} initialSection="pricing" />;
}
