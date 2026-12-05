"use client";

import React, { useState, useEffect, useCallback } from "react";

interface CourierDispatchCardProps {
  order: any;
  isCod: boolean;
}

export function CourierDispatchCard({ order, isCod }: CourierDispatchCardProps) {
  const [shipment, setShipment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dispatching, setDispatching] = useState(false);
  const [provider, setProvider] = useState<"shiprocket" | "delhivery" | "manual">("shiprocket");
  const [weightKg, setWeightKg] = useState("0.5");
  const [manualCourier, setManualCourier] = useState("");
  const [manualAwb, setManualAwb] = useState("");
  const [manualUrl, setManualUrl] = useState("");
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadShipment = useCallback(async () => {
    if (!order?.id) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/shipping/create-shipment?order_id=${encodeURIComponent(order.id)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = await res.json();
        setShipment(data.shipment || null);
      }
    } catch {}
    setLoading(false);
  }, [order?.id]);

  useEffect(() => {
    loadShipment();
  }, [loadShipment]);

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setDispatching(true);
    setNotice(null);
    try {
      const res = await fetch("/api/shipping/create-shipment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id: order.id,
          display_id: order.display_id,
          provider,
          weight_kg: Number(weightKg) || 0.5,
          is_cod: isCod,
          email: order.email,
          currency: order.currency_code || "inr",
          total: order.total ?? 0,
          shipping_address: order.shipping_address || {},
          items: order.items || [],
          courier_name: manualCourier.trim() || undefined,
          awb_code: manualAwb.trim() || undefined,
          tracking_url: manualUrl.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice({
          type: "error",
          text: data.message || data.error || "Dispatch failed. Check courier credentials in Settings.",
        });
      } else {
        setShipment(data.shipment);
        setNotice({
          type: "success",
          text: data.message || "Shipment dispatched & tracking alert sent to customer!",
        });
      }
    } catch (err: any) {
      setNotice({ type: "error", text: err?.message || "Network error during dispatch." });
    } finally {
      setDispatching(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Courier Auto-Dispatch &amp; Live Tracking (Shiprocket / Delhivery)
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Book AWB in 1 click &amp; automatically notify buyer via Email &amp; WhatsApp.
          </p>
        </div>
        {shipment && (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase">
            {shipment.status || "Dispatched"}
          </span>
        )}
      </div>

      <div className="p-5 space-y-4">
        {notice && (
          <div
            className={`p-3 rounded-lg text-xs font-medium border ${
              notice.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-700"
            }`}
          >
            {notice.text}
          </div>
        )}

        {loading ? (
          <div className="text-xs text-slate-400 py-4 text-center">Loading courier status...</div>
        ) : shipment ? (
          <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-slate-500">Courier Partner: </span>
                <strong className="text-slate-900">{shipment.courier_name || shipment.provider}</strong>
              </div>
              <div className="font-mono font-bold text-emerald-800">
                AWB: {shipment.awb_code}
              </div>
            </div>
            {shipment.tracking_url && (
              <div className="pt-1 flex items-center justify-between gap-2">
                <a
                  href={shipment.tracking_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-700 hover:underline font-semibold"
                >
                  Open Live Courier Tracking →
                </a>
                <button
                  type="button"
                  onClick={() => setShipment(null)}
                  className="text-[11px] text-slate-500 hover:text-slate-800 underline cursor-pointer"
                >
                  Update AWB
                </button>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleDispatch} className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "shiprocket" as const, label: "Shiprocket" },
                { id: "delhivery" as const, label: "Delhivery" },
                { id: "manual" as const, label: "Manual AWB" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setProvider(opt.id)}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    provider === opt.id
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {provider === "manual" ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={manualCourier}
                  onChange={(e) => setManualCourier(e.target.value)}
                  placeholder="Courier (e.g. BlueDart, DTDC)"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  value={manualAwb}
                  onChange={(e) => setManualAwb(e.target.value)}
                  placeholder="Tracking / AWB Number *"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
                />
                <input
                  type="url"
                  value={manualUrl}
                  onChange={(e) => setManualUrl(e.target.value)}
                  placeholder="Tracking URL (optional)"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            ) : (
              <div className="flex items-center gap-3 text-xs">
                <label className="font-semibold text-slate-600">Package Weight (kg):</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-24 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-mono"
                />
                <span className="text-[11px] text-slate-400">
                  Mode: <strong>{isCod ? "COD" : "Prepaid"}</strong>
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={dispatching}
              className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs transition-colors disabled:opacity-50 cursor-pointer"
            >
              {dispatching
                ? "Booking Shipment & Generating AWB..."
                : provider === "shiprocket"
                ? "Create Shiprocket Shipment & Auto-Assign AWB"
                : provider === "delhivery"
                ? "Create Delhivery Waybill & Dispatch"
                : "Save Tracking & Notify Customer"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

