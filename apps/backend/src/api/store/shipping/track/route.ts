import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { Pool } from "pg";

let pool: Pool | null = null;
function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString:
        process.env.DATABASE_URL ||
        "postgres://postgres:password@localhost:5432/medusa_ecom_buddy",
      max: 5,
    });
  }
  return pool;
}

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const db = getPool();
    const tenantId = (req as any).store_tenant_id || "ten_flagship";
    const orderId = typeof req.query.order_id === "string" ? req.query.order_id.trim() : "";
    const awbParam = typeof req.query.awb === "string" ? req.query.awb.trim() : "";

    if (!orderId && !awbParam) {
      return res.status(400).json({ message: "order_id or awb query parameter is required" });
    }

    let shipment: any = null;
    try {
      const q = orderId
        ? await db.query(
            "SELECT * FROM order_shipments WHERE order_id = $1 AND COALESCE(tenant_id, 'ten_flagship') = $2 LIMIT 1",
            [orderId, tenantId]
          )
        : await db.query(
            "SELECT * FROM order_shipments WHERE awb_code = $1 AND COALESCE(tenant_id, 'ten_flagship') = $2 LIMIT 1",
            [awbParam, tenantId]
          );
      shipment = q.rows[0] || null;
    } catch {
      return res.status(200).json({
        shipment: null,
        live_status: "Order Confirmed — Preparing for Dispatch",
        checkpoints: [],
      });
    }

    if (!shipment) {
      return res.status(200).json({
        shipment: null,
        live_status: "Order Confirmed — Preparing for Dispatch",
        checkpoints: [],
      });
    }

    let liveStatus = shipment.status || "Dispatched";
    let currentLocation = shipment.pickup_location || "Fulfillment Center";
    let etd: string | null = null;
    let checkpoints: Array<{ time: string; location: string; status: string; activity: string }> = [
      {
        time: shipment.created_at,
        location: shipment.pickup_location || "Fulfillment Hub",
        status: "Dispatched",
        activity: `Shipment booked with ${shipment.courier_name || shipment.provider} (AWB: ${shipment.awb_code})`,
      },
    ];

    // Live real-time tracking fetch from Shiprocket
    if (shipment.provider === "shiprocket" && shipment.awb_code && !shipment.awb_code.startsWith("SR-SHIP-")) {
      try {
        const cfgRes = await db.query(
          "SELECT config FROM merchant_integrations WHERE provider = 'shiprocket' AND COALESCE(tenant_id, 'ten_flagship') = $1 AND is_enabled = true LIMIT 1",
          [shipment.tenant_id || tenantId]
        );
        const cfg = cfgRes.rows[0]?.config;
        if (cfg?.email && cfg?.password) {
          const authRes = await fetch("https://apiv2.shiprocket.in/v1/external/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: cfg.email, password: cfg.password }),
          });
          const authJson = (await authRes.json().catch(() => ({}))) as any;
          if (authJson.token) {
            const trkRes = await fetch(
              `https://apiv2.shiprocket.in/v1/external/courier/track/awb/${encodeURIComponent(shipment.awb_code)}`,
              { headers: { Authorization: `Bearer ${authJson.token}` } }
            );
            const trkJson = (await trkRes.json().catch(() => ({}))) as any;
            const td = trkJson?.tracking_data;
            if (td?.shipment_track?.[0]) {
              const t0 = td.shipment_track[0];
              liveStatus = t0.current_status || liveStatus;
              currentLocation = t0.destination || currentLocation;
              etd = t0.edd || null;
            }
            if (Array.isArray(td?.shipment_track_activities) && td.shipment_track_activities.length > 0) {
              checkpoints = td.shipment_track_activities.map((a: any) => ({
                time: a.date || "",
                location: a.location || "",
                status: a["sr-status-label"] || a.status || "",
                activity: a.activity || "",
              }));
            }
          }
        }
      } catch {}
    }

    // Live real-time tracking fetch from Delhivery
    if (shipment.provider === "delhivery" && shipment.awb_code) {
      try {
        const cfgRes = await db.query(
          "SELECT config FROM merchant_integrations WHERE provider = 'delhivery' AND COALESCE(tenant_id, 'ten_flagship') = $1 AND is_enabled = true LIMIT 1",
          [shipment.tenant_id || tenantId]
        );
        const cfg = cfgRes.rows[0]?.config;
        if (cfg?.api_token) {
          const baseHost =
            cfg.mode === "staging"
              ? "https://staging-express.delhivery.com"
              : "https://track.delhivery.com";
          const trkRes = await fetch(
            `${baseHost}/api/v1/packages/json/?waybill=${encodeURIComponent(shipment.awb_code)}`,
            { headers: { Authorization: `Token ${cfg.api_token}` } }
          );
          const trkJson = (await trkRes.json().catch(() => ({}))) as any;
          const s = trkJson?.ShipmentData?.[0]?.Shipment;
          if (s) {
            liveStatus = s.Status?.Status || liveStatus;
            currentLocation = s.Status?.StatusLocation || currentLocation;
            etd = s.ExpectedDeliveryDate || null;
            if (Array.isArray(s.Scans) && s.Scans.length > 0) {
              checkpoints = s.Scans.map((sc: any) => ({
                time: sc.ScanDetail?.ScanDateTime || "",
                location: sc.ScanDetail?.ScannedLocation || "",
                status: sc.ScanDetail?.Scan || "",
                activity: sc.ScanDetail?.Instructions || sc.ScanDetail?.Scan || "",
              })).reverse();
            }
          }
        }
      } catch {}
    }

    return res.status(200).json({
      shipment: {
        order_id: shipment.order_id,
        provider: shipment.provider,
        courier_name: shipment.courier_name,
        awb_code: shipment.awb_code,
        tracking_url: shipment.tracking_url,
        status: liveStatus,
      },
      live_status: liveStatus,
      current_location: currentLocation,
      etd,
      checkpoints,
    });
  } catch (err: any) {
    console.error("[store/shipping/track] error:", err?.message || err);
    return res.status(500).json({ message: "Failed to load tracking details" });
  }
};

