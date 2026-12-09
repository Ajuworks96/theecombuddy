"use client";

import React, { useState, useEffect } from "react";
import type { PublicPublishedTheme } from "@the-ecom-buddy/types";
import {
  ThemeRoot,
  Header,
  Footer,
  OrderConfirmationLayout,
  type StoreOrder,
  type StoreRegion,
} from "@the-ecom-buddy/ui";

interface OrderConfirmationClientProps {
  theme: PublicPublishedTheme;
  orderId: string;
  regions: StoreRegion[];
  initialOrder?: StoreOrder | null;
}

export const OrderConfirmationClient: React.FC<OrderConfirmationClientProps> = ({
  theme,
  orderId,
  regions,
  initialOrder,
}) => {
  const [order, setOrder] = useState<StoreOrder | null>(initialOrder || null);
  const [isLoading, setIsLoading] = useState(!initialOrder);
  const [error, setError] = useState<string | null>(null);
  const [trackingData, setTrackingData] = useState<any>(null);

  // OTP Verification state
  const [step, setStep] = useState<"request" | "verify">("request");
  const [emailInput, setEmailInput] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Attempt to load order via cookie on mount if initialOrder was not preloaded
  useEffect(() => {
    if (initialOrder) {
      setIsLoading(false);
      return;
    }

    const tryCookieAuth = async () => {
      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.order) {
            setOrder(data.order);
            setIsLoading(false);
            return;
          }
        }
      } catch (err) {
        console.warn("[OrderConfirmation] Cookie auth check error:", err);
      }
      setIsLoading(false);
    };

    tryCookieAuth();
  }, [initialOrder, orderId]);

  // Fetch live courier tracking (Shiprocket / Delhivery / Manual AWB)
  useEffect(() => {
    if (!order?.id) return;
    fetch(`/api/medusa/store/shipping/track?order_id=${encodeURIComponent(order.id)}`, {
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setTrackingData(data);
      })
      .catch(() => {});
  }, [order?.id]);

  // Request 6-digit OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !emailInput.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setInfoMessage(null);

    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "request_otp",
          email: emailInput.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to send verification code.");
      }

      setStep("verify");
      setInfoMessage(data.message || `Verification code sent to ${emailInput}.`);
    } catch (err: any) {
      setError(err.message || "Failed to request verification code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Verify 6-digit OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpInput.trim() || otpInput.trim().length !== 6) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_otp",
          email: emailInput.trim(),
          code: otpInput.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Verification failed. Please check the code.");
      }

      // Fresh cookie issued, fetch order details
      const orderRes = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
        headers: data.token ? { "x-guest-order-token": data.token } : {},
      });

      if (!orderRes.ok) {
        throw new Error("Verification successful but could not load order record.");
      }

      const orderData = await orderRes.json();
      if (orderData.order) {
        setOrder(orderData.order);
      } else {
        throw new Error("Order record was not returned.");
      }
    } catch (err: any) {
      setError(err.message || "Invalid verification code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ThemeRoot theme={theme}>
      <Header theme={theme} regions={regions} cartItemCount={0} />

      <main className="w-full">
        {isLoading ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-10 h-10 border-4 border-[var(--brand-primary)] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-semibold text-[var(--text-muted)]">Retrieving verified order details...</p>
          </div>
        ) : order ? (
          <>
            <OrderConfirmationLayout theme={theme} order={order} />

            {/* Live Courier Auto-Tracking Panel (Shiprocket / Delhivery / AWB) */}
            <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-16 -mt-4">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] shadow-sm p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                      Live Courier Tracking
                    </span>
                    <h3 className="text-base font-bold text-[var(--text-primary)] mt-0.5">
                      {trackingData?.live_status || "Order Confirmed — Preparing for Dispatch"}
                    </h3>
                  </div>
                  {trackingData?.shipment?.awb_code ? (
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[var(--surface-subtle)] text-[var(--brand-primary)] border border-[var(--border-subtle)] text-xs font-mono font-semibold">
                        AWB: {trackingData.shipment.awb_code}
                      </span>
                      {trackingData.shipment.tracking_url && (
                        <a
                          href={trackingData.shipment.tracking_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-1.5 rounded-full bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] [color:var(--brand-on-primary)] text-xs font-semibold transition-colors"
                          style={{ color: "var(--brand-on-primary)" }}
                        >
                          Track Live →
                        </a>
                      )}
                    </div>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-[var(--surface-subtle)] text-[var(--text-secondary)] text-xs font-medium">
                      Awaiting Courier Pickup
                    </span>
                  )}
                </div>

                {trackingData?.shipment && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-[var(--surface-subtle)] rounded-xl p-3.5">
                    <div>
                      <span className="text-[var(--text-muted)] block">Courier Partner</span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {trackingData.shipment.courier_name || trackingData.shipment.provider}
                      </span>
                    </div>
                    <div>
                      <span className="text-[var(--text-muted)] block">Current Location</span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {trackingData.current_location || "Fulfillment Hub"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[var(--text-muted)] block">Estimated Delivery</span>
                      <span className="font-semibold text-[var(--text-primary)]">
                        {trackingData.etd || "3–5 Business Days"}
                      </span>
                    </div>
                  </div>
                )}

                {Array.isArray(trackingData?.checkpoints) && trackingData.checkpoints.length > 0 && (
                  <ol className="relative border-l-2 border-[var(--brand-primary)]/30 ml-2 space-y-4 pt-1">
                    {trackingData.checkpoints.map((cp: any, idx: number) => (
                      <li key={idx} className="ml-5">
                        <span className="absolute -left-[7px] w-3 h-3 rounded-full bg-[var(--brand-primary)] ring-4 ring-[var(--surface-raised)]" />
                        <div className="text-xs font-bold text-[var(--text-primary)]">
                          {cp.status || cp.activity}
                        </div>
                        {cp.activity && cp.activity !== cp.status && (
                          <div className="text-xs text-[var(--text-secondary)] mt-0.5">{cp.activity}</div>
                        )}
                        <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                          {cp.location} {cp.time ? `• ${new Date(cp.time).toLocaleString()}` : ""}
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </section>
          </>
        ) : (
          /* Cryptographically Secure Guest Order Verification Gate */
          <div className="max-w-md mx-auto my-16 p-8 rounded-[var(--theme-radius)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] shadow-sm space-y-5">
            <div className="w-12 h-12 rounded-full bg-[var(--surface-muted)] flex items-center justify-center mx-auto text-[var(--brand-primary)]">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>

            <div className="text-center">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Verified Guest Order Access</h2>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                To protect customer privacy and proof of ownership, please verify your email address to view this order.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-[var(--theme-radius)] bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-medium">
                {error}
              </div>
            )}

            {infoMessage && (
              <div className="p-3 rounded-[var(--theme-radius)] bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
                {infoMessage}
              </div>
            )}

            {step === "request" ? (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Checkout Recipient Email
                  </label>
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="e.g. you@example.com"
                    required
                    className="w-full px-3 py-2 text-xs rounded-[var(--theme-radius)] bg-[var(--surface-base)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 text-xs font-bold rounded-[var(--theme-radius)] bg-[var(--brand-primary)] text-white hover:opacity-95 transition-opacity disabled:opacity-50"
                >
                  {isSubmitting ? "Sending Verification Code..." : "Send Verification Code"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    required
                    autoFocus
                    className="w-full px-3 py-2 text-center tracking-widest text-base font-mono rounded-[var(--theme-radius)] bg-[var(--surface-base)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                  />
                  <p className="text-[11px] text-[var(--text-muted)] mt-1">
                    Enter the 6-digit code sent to <span className="font-semibold">{emailInput}</span>.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || otpInput.length !== 6}
                  className="w-full py-2.5 text-xs font-bold rounded-[var(--theme-radius)] bg-[var(--brand-primary)] text-white hover:opacity-95 transition-opacity disabled:opacity-50"
                >
                  {isSubmitting ? "Verifying..." : "Verify & View Order"}
                </button>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("request");
                      setOtpInput("");
                      setError(null);
                    }}
                    className="text-xs text-[var(--brand-primary)] hover:underline"
                  >
                    Change email or resend code
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </main>

      <Footer theme={theme} />
    </ThemeRoot>
  );
};
