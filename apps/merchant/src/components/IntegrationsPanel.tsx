"use client";

import React, { useState, useEffect, useCallback } from "react";

export function IntegrationsPanel() {
  const [data, setData] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"email" | "whatsapp" | "shiprocket" | "delhivery">("email");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Email (Resend) form
  const [resendKey, setResendKey] = useState("");
  const [fromEmail, setFromEmail] = useState("orders@theecombuddy.com");
  const [fromName, setFromName] = useState("The Ecom Buddy");
  const [testEmailTo, setTestEmailTo] = useState("");

  // WhatsApp Cloud API form
  const [waPhoneId, setWaPhoneId] = useState("");
  const [waToken, setWaToken] = useState("");
  const [waBusinessPhone, setWaBusinessPhone] = useState("");
  const [waTemplateName, setWaTemplateName] = useState("");

  // Shiprocket form
  const [srEmail, setSrEmail] = useState("");
  const [srPassword, setSrPassword] = useState("");
  const [srPickup, setSrPickup] = useState("Primary");

  // Delhivery form
  const [dlvToken, setDlvToken] = useState("");
  const [dlvMode, setDlvMode] = useState<"live" | "staging">("live");
  const [dlvPickup, setDlvPickup] = useState("Primary Warehouse");

  const loadIntegrations = useCallback(async () => {
    try {
      const res = await fetch("/api/settings/integrations", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setData(json.integrations || {});
        setLogs(Array.isArray(json.notification_logs) ? json.notification_logs : []);
        if (json.integrations?.email_resend?.from_email) {
          setFromEmail(json.integrations.email_resend.from_email);
        }
        if (json.integrations?.email_resend?.from_name) {
          setFromName(json.integrations.email_resend.from_name);
        }
        if (json.integrations?.whatsapp_cloud?.phone_number_id) {
          setWaPhoneId(json.integrations.whatsapp_cloud.phone_number_id);
        }
        if (json.integrations?.whatsapp_cloud?.business_phone) {
          setWaBusinessPhone(json.integrations.whatsapp_cloud.business_phone);
        }
        if (json.integrations?.shiprocket?.email) {
          setSrEmail(json.integrations.shiprocket.email);
        }
        if (json.integrations?.shiprocket?.pickup_location) {
          setSrPickup(json.integrations.shiprocket.pickup_location);
        }
        if (json.integrations?.delhivery?.pickup_location) {
          setDlvPickup(json.integrations.delhivery.pickup_location);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    loadIntegrations();
  }, [loadIntegrations]);

  const submitIntegration = async (payload: Record<string, any>) => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/settings/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice({ type: "error", text: json.message || json.error || "Verification failed." });
      } else {
        setNotice({ type: "success", text: json.message || "Saved and verified!" });
        setResendKey("");
        setWaToken("");
        setSrPassword("");
        setDlvToken("");
        await loadIntegrations();
      }
    } catch (err: any) {
      setNotice({ type: "error", text: err?.message || "Network error" });
    } finally {
      setSaving(false);
    }
  };

  const renderBadge = (status?: string) => {
    if (status === "live_verified" || status === "sandbox_verified") {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
          Connected &amp; Live
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
        Not Connected
      </span>
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-5">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-sm font-bold text-slate-900">
          Order Notifications (Email &amp; WhatsApp) &amp; Courier Auto-Tracking
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Zero-code integrations: paste your credentials once to send automatic Order Confirmation emails, WhatsApp alerts, and Shiprocket / Delhivery auto-AWB tracking.
        </p>
      </div>

      {/* 4 Integration Status Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { id: "email" as const, title: "Order Emails", sub: "Resend API", status: data?.email_resend?.status },
          { id: "whatsapp" as const, title: "WhatsApp Alerts", sub: "Meta Cloud API", status: data?.whatsapp_cloud?.status },
          { id: "shiprocket" as const, title: "Shiprocket", sub: "Auto AWB & Track", status: data?.shiprocket?.status },
          { id: "delhivery" as const, title: "Delhivery", sub: "Waybill & Track", status: data?.delhivery?.status },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setNotice(null);
            }}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              activeTab === tab.id
                ? "border-blue-600 bg-blue-50/50 ring-1 ring-blue-600"
                : "border-slate-200 bg-slate-50/50 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-xs font-bold text-slate-900">{tab.title}</span>
            </div>
            <div className="text-[11px] text-slate-500 mb-2">{tab.sub}</div>
            {renderBadge(tab.status)}
          </button>
        ))}
      </div>

      {notice && (
        <div
          className={`p-3 rounded-xl text-xs font-medium border ${
            notice.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-700"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* TAB 1: RESEND EMAIL */}
      {activeTab === "email" && (
        <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
          <div className="text-xs text-slate-600">
            <strong>Resend Email (Free 3,000 emails/mo):</strong> Get your API key from{" "}
            <span className="font-mono text-slate-800">resend.com/api-keys</span>. Automatically emails customers on every order confirmation &amp; shipment dispatch.
            {data?.email_resend?.api_key_masked && (
              <span className="ml-2 font-mono text-emerald-700">
                Active Key: {data.email_resend.api_key_masked}
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="password"
              value={resendKey}
              onChange={(e) => setResendKey(e.target.value)}
              placeholder="Resend API Key (re_...)"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
            />
            <input
              type="email"
              value={fromEmail}
              onChange={(e) => setFromEmail(e.target.value)}
              placeholder="Sender Email (orders@yourdomain.com)"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={fromName}
              onChange={(e) => setFromName(e.target.value)}
              placeholder="Sender Store Name"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <input
                type="email"
                value={testEmailTo}
                onChange={(e) => setTestEmailTo(e.target.value)}
                placeholder="Test email recipient..."
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                disabled={saving || !testEmailTo.trim()}
                onClick={() =>
                  submitIntegration({
                    provider: "email_resend",
                    action: "test_email",
                    test_email: testEmailTo.trim(),
                  })
                }
                className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 disabled:opacity-50 cursor-pointer"
              >
                Send Test Email
              </button>
            </div>
            <button
              type="button"
              disabled={saving || !resendKey.trim()}
              onClick={() =>
                submitIntegration({
                  provider: "email_resend",
                  api_key: resendKey.trim(),
                  from_email: fromEmail.trim(),
                  from_name: fromName.trim(),
                })
              }
              className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {saving ? "Verifying..." : "Verify & Activate Emails"}
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: WHATSAPP CLOUD API */}
      {activeTab === "whatsapp" && (
        <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
          <div className="text-xs text-slate-600">
            <strong>Official Meta WhatsApp Cloud API:</strong> Get your Phone Number ID &amp; Access Token from{" "}
            <span className="font-mono text-slate-800">developers.facebook.com → WhatsApp → API Setup</span>. Automatically sends WhatsApp Order Confirmation &amp; Courier Tracking alerts to buyers!
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              value={waPhoneId}
              onChange={(e) => setWaPhoneId(e.target.value)}
              placeholder="WhatsApp Phone Number ID *"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
            />
            <input
              type="password"
              value={waToken}
              onChange={(e) => setWaToken(e.target.value)}
              placeholder="Permanent Access Token (EAA...) *"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
            />
            <input
              type="text"
              value={waBusinessPhone}
              onChange={(e) => setWaBusinessPhone(e.target.value)}
              placeholder="Business WhatsApp Number (e.g. +919876543210)"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={waTemplateName}
              onChange={(e) => setWaTemplateName(e.target.value)}
              placeholder="Approved Template Name (optional, blank = text)"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              disabled={saving || !waPhoneId.trim() || !waToken.trim()}
              onClick={() =>
                submitIntegration({
                  provider: "whatsapp_cloud",
                  phone_number_id: waPhoneId.trim(),
                  access_token: waToken.trim(),
                  business_phone: waBusinessPhone.trim(),
                  template_name: waTemplateName.trim(),
                })
              }
              className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {saving ? "Verifying with Meta..." : "Verify & Activate WhatsApp"}
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: SHIPROCKET */}
      {activeTab === "shiprocket" && (
        <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
          <div className="text-xs text-slate-600">
            <strong>Shiprocket Courier Integration:</strong> Create an API user inside{" "}
            <span className="font-mono text-slate-800">app.shiprocket.in → Settings → API → Configure</span>. Once connected, dispatch orders with 1 click directly from any Order page!
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="email"
              value={srEmail}
              onChange={(e) => setSrEmail(e.target.value)}
              placeholder="Shiprocket API Email *"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
            <input
              type="password"
              value={srPassword}
              onChange={(e) => setSrPassword(e.target.value)}
              placeholder="Shiprocket API Password *"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={srPickup}
              onChange={(e) => setSrPickup(e.target.value)}
              placeholder="Pickup Location Name (e.g. Primary)"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              disabled={saving || !srEmail.trim() || !srPassword.trim()}
              onClick={() =>
                submitIntegration({
                  provider: "shiprocket",
                  email: srEmail.trim(),
                  password: srPassword.trim(),
                  pickup_location: srPickup.trim(),
                })
              }
              className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {saving ? "Verifying Shiprocket..." : "Verify & Connect Shiprocket"}
            </button>
          </div>
        </div>
      )}

      {/* TAB 4: DELHIVERY */}
      {activeTab === "delhivery" && (
        <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
          <div className="text-xs text-slate-600">
            <strong>Delhivery One Courier Integration:</strong> Copy your API Token from{" "}
            <span className="font-mono text-slate-800">one.delhivery.com → Settings → API Setup</span>. Enables 1-click Waybill generation &amp; real-time scan tracking!
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="password"
              value={dlvToken}
              onChange={(e) => setDlvToken(e.target.value)}
              placeholder="Delhivery API Token *"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
            />
            <select
              value={dlvMode}
              onChange={(e) => setDlvMode(e.target.value as "live" | "staging")}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              <option value="live">Live Production</option>
              <option value="staging">Staging / Sandbox</option>
            </select>
            <input
              type="text"
              value={dlvPickup}
              onChange={(e) => setDlvPickup(e.target.value)}
              placeholder="Registered Warehouse Name *"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              disabled={saving || !dlvToken.trim()}
              onClick={() =>
                submitIntegration({
                  provider: "delhivery",
                  api_token: dlvToken.trim(),
                  mode: dlvMode,
                  pickup_location: dlvPickup.trim(),
                })
              }
              className="px-5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {saving ? "Verifying Delhivery..." : "Verify & Connect Delhivery"}
            </button>
          </div>
        </div>
      )}

      {/* Recent Notification Delivery Logs */}
      {logs.length > 0 && (
        <div className="pt-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Recent Email &amp; WhatsApp Delivery Logs
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[10px] uppercase text-slate-500">
                <tr>
                  <th className="p-2.5">Channel</th>
                  <th className="p-2.5">Recipient</th>
                  <th className="p-2.5">Event</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.slice(0, 8).map((l) => (
                  <tr key={l.id}>
                    <td className="p-2.5 font-semibold uppercase text-[11px]">{l.channel}</td>
                    <td className="p-2.5 font-mono text-[11px] text-slate-600">{l.recipient}</td>
                    <td className="p-2.5 text-slate-600">{l.event_type}</td>
                    <td className="p-2.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          l.status === "sent"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {l.status}
                      </span>
                    </td>
                    <td className="p-2.5 text-slate-400 text-[11px]">
                      {new Date(l.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

