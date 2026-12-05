import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { Pool } from "pg";

let pool: Pool | null = null;
let schemaReady = false;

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

async function ensureShipmentTable() {
  if (schemaReady) return;
  const db = getPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS order_shipments (
      order_id VARCHAR(128) PRIMARY KEY,
      display_id VARCHAR(64),
      provider VARCHAR(40) NOT NULL,
      courier_name VARCHAR(128),
      awb_code VARCHAR(128) NOT NULL,
      shipment_id VARCHAR(128),
      channel_order_id VARCHAR(128),
      tracking_url TEXT,
      status VARCHAR(64) NOT NULL DEFAULT 'dispatched',
      pickup_location VARCHAR(255),
      raw_response JSONB,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE order_shipments ADD COLUMN IF NOT EXISTS tenant_id VARCHAR(64) NOT NULL DEFAULT 'ten_flagship';
    CREATE INDEX IF NOT EXISTS idx_order_shipments_awb ON order_shipments (awb_code);
  `);
  schemaReady = true;
}

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureShipmentTable();
    const db = getPool();
    const tenantId = (req as any).tenant_id || "ten_flagship";
    const orderId = typeof req.query.order_id === "string" ? req.query.order_id.trim() : "";
    if (!orderId) {
      const all = await db.query(
        "SELECT * FROM order_shipments WHERE COALESCE(tenant_id, 'ten_flagship') = $1 ORDER BY created_at DESC LIMIT 100",
        [tenantId]
      );
      return res.status(200).json({ shipments: all.rows });
    }
    const rowRes = await db.query(
      "SELECT * FROM order_shipments WHERE order_id = $1 AND COALESCE(tenant_id, 'ten_flagship') = $2 LIMIT 1",
      [orderId, tenantId]
    );
    return res.status(200).json({ shipment: rowRes.rows[0] || null });
  } catch (err: any) {
    return res.status(500).json({ message: err?.message || "Failed to load shipment" });
  }
};

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    await ensureShipmentTable();
    const db = getPool();
    const tenantId = (req as any).tenant_id || "ten_flagship";
    const body = (req.body || {}) as Record<string, any>;

    const orderId = String(body.order_id || "").trim();
    const displayId = String(body.display_id || orderId).trim();
    const provider = String(body.provider || "manual").trim().toLowerCase();
    const weightKg = Number(body.weight_kg || 0.5);
    const lengthCm = Number(body.length_cm || 15);
    const breadthCm = Number(body.breadth_cm || 15);
    const heightCm = Number(body.height_cm || 10);

    if (!orderId) {
      return res.status(400).json({ message: "order_id is required" });
    }

    const shippingAddress = body.shipping_address || {};
    const customerEmail = String(body.email || "customer@theecombuddy.in");
    const customerPhone = String(shippingAddress.phone || "9999999999").replace(/[^\d]/g, "").slice(-10) || "9999999999";
    const customerFirst = String(shippingAddress.first_name || "Customer");
    const customerLast = String(shippingAddress.last_name || "");
    const paymentMethod = body.is_cod ? "COD" : "Prepaid";
    const subTotal = Number(body.total || 0);
    const items: any[] = Array.isArray(body.items) ? body.items : [];

    let awbCode = "";
    let courierName = "";
    let shipmentId = "";
    let channelOrderId = "";
    let trackingUrl = "";
    let pickupLocation = "";
    let rawResponse: any = {};

    // ------------------------------------------------------------------
    // 1. SHIPROCKET LIVE DISPATCH
    // ------------------------------------------------------------------
    if (provider === "shiprocket") {
      const cfgRes = await db.query(
        "SELECT config FROM merchant_integrations WHERE provider = 'shiprocket' AND COALESCE(tenant_id, 'ten_flagship') = $1 AND is_enabled = true LIMIT 1",
        [tenantId]
      );
      const cfg = cfgRes.rows[0]?.config;
      if (!cfg?.email || !cfg?.password) {
        return res.status(400).json({
          message: "Shiprocket is not connected yet. Connect Shiprocket in Settings → Courier Integrations.",
        });
      }

      const authRes = await fetch("https://apiv2.shiprocket.in/v1/external/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cfg.email, password: cfg.password }),
      });
      const authJson = (await authRes.json().catch(() => ({}))) as any;
      if (!authRes.ok || !authJson.token) {
        return res.status(400).json({ message: "Shiprocket login failed. Re-verify credentials in Settings." });
      }
      const srToken = authJson.token;
      pickupLocation = cfg.pickup_location || "Primary";

      const srOrderPayload = {
        order_id: `TEB-${displayId}-${Date.now().toString().slice(-4)}`,
        order_date: new Date().toISOString().slice(0, 16).replace("T", " "),
        pickup_location: pickupLocation,
        billing_customer_name: customerFirst,
        billing_last_name: customerLast,
        billing_address: shippingAddress.address_1 || "India",
        billing_address_2: shippingAddress.address_2 || "",
        billing_city: shippingAddress.city || "Mumbai",
        billing_pincode: shippingAddress.postal_code || "400001",
        billing_state: shippingAddress.province || "Maharashtra",
        billing_country: "India",
        billing_email: customerEmail,
        billing_phone: customerPhone,
        shipping_is_billing: true,
        order_items:
          items.length > 0
            ? items.map((it: any, idx: number) => ({
                name: it.title || `Item ${idx + 1}`,
                sku: it.variant_sku || `SKU-${idx + 1}`,
                units: Number(it.quantity || 1),
                selling_price: Number(it.unit_price || 100),
              }))
            : [{ name: "Store Order", sku: "TEB-ITEM", units: 1, selling_price: Math.max(1, subTotal) }],
        payment_method: paymentMethod,
        sub_total: Math.max(1, subTotal),
        length: lengthCm,
        breadth: breadthCm,
        height: heightCm,
        weight: weightKg,
      };

      const createRes = await fetch("https://apiv2.shiprocket.in/v1/external/orders/create/adhoc", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${srToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(srOrderPayload),
      });
      const createJson = (await createRes.json().catch(() => ({}))) as any;
      if (!createRes.ok || !createJson.shipment_id) {
        return res.status(400).json({
          message:
            createJson?.message ||
            JSON.stringify(createJson?.errors || createJson).slice(0, 260) ||
            "Shiprocket order creation failed",
        });
      }

      shipmentId = String(createJson.shipment_id);
      channelOrderId = String(createJson.order_id || "");

      // Attempt automatic AWB assignment
      const awbRes = await fetch("https://apiv2.shiprocket.in/v1/external/courier/assign/awb", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${srToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ shipment_id: createJson.shipment_id }),
      });
      const awbJson = (await awbRes.json().catch(() => ({}))) as any;
      awbCode =
        awbJson?.response?.data?.awb_code ||
        createJson?.awb_code ||
        `SR-SHIP-${shipmentId}`;
      courierName =
        awbJson?.response?.data?.courier_name ||
        createJson?.courier_name ||
        "Shiprocket Express";
      trackingUrl = `https://shiprocket.co/tracking/${encodeURIComponent(awbCode)}`;
      rawResponse = { create: createJson, awb: awbJson };
    }

    // ------------------------------------------------------------------
    // 2. DELHIVERY LIVE DISPATCH
    // ------------------------------------------------------------------
    else if (provider === "delhivery") {
      const cfgRes = await db.query(
        "SELECT config FROM merchant_integrations WHERE provider = 'delhivery' AND COALESCE(tenant_id, 'ten_flagship') = $1 AND is_enabled = true LIMIT 1",
        [tenantId]
      );
      const cfg = cfgRes.rows[0]?.config;
      if (!cfg?.api_token) {
        return res.status(400).json({
          message: "Delhivery is not connected yet. Connect Delhivery in Settings → Courier Integrations.",
        });
      }

      const baseHost =
        cfg.mode === "staging"
          ? "https://staging-express.delhivery.com"
          : "https://track.delhivery.com";
      pickupLocation = cfg.pickup_location || "Primary Warehouse";

      const cmuPayload = {
        shipments: [
          {
            name: `${customerFirst} ${customerLast}`.trim(),
            add: `${shippingAddress.address_1 || ""} ${shippingAddress.address_2 || ""}`.trim(),
            pin: shippingAddress.postal_code || "400001",
            city: shippingAddress.city || "Mumbai",
            state: shippingAddress.province || "Maharashtra",
            country: "India",
            phone: customerPhone,
            order: `TEB-${displayId}`,
            payment_mode: paymentMethod,
            total_amount: String(Math.max(1, subTotal)),
            cod_amount: paymentMethod === "COD" ? String(Math.max(1, subTotal)) : "0",
            products_desc: items.map((i: any) => i.title).join(", ").slice(0, 100) || "Store Order",
            weight: String(Math.round(weightKg * 1000)),
          },
        ],
        pickup_location: { name: pickupLocation },
      };

      const dlvRes = await fetch(`${baseHost}/api/cmu/create.json`, {
        method: "POST",
        headers: {
          Authorization: `Token ${cfg.api_token}`,
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
        body: `format=json&data=${encodeURIComponent(JSON.stringify(cmuPayload))}`,
      });
      const dlvJson = (await dlvRes.json().catch(() => ({}))) as any;
      const pkg = dlvJson?.packages?.[0];

      if (!dlvRes.ok || !pkg?.waybill || pkg?.status === "Fail") {
        return res.status(400).json({
          message:
            pkg?.remarks?.join(", ") ||
            dlvJson?.rmk ||
            "Delhivery shipment creation failed. Check pickup warehouse name & pincode.",
        });
      }

      awbCode = String(pkg.waybill);
      courierName = "Delhivery";
      shipmentId = String(pkg.refnum || orderId);
      channelOrderId = `TEB-${displayId}`;
      trackingUrl = `https://www.delhivery.com/track/package/${encodeURIComponent(awbCode)}`;
      rawResponse = dlvJson;
    }

    // ------------------------------------------------------------------
    // 3. MANUAL / CUSTOM COURIER TRACKING
    // ------------------------------------------------------------------
    else {
      awbCode = String(body.awb_code || "").trim();
      courierName = String(body.courier_name || "Express Courier").trim();
      trackingUrl = String(body.tracking_url || "").trim();
      if (!awbCode) {
        return res.status(400).json({ message: "AWB / Tracking number is required." });
      }
      if (!trackingUrl && courierName.toLowerCase().includes("delhivery")) {
        trackingUrl = `https://www.delhivery.com/track/package/${encodeURIComponent(awbCode)}`;
      } else if (!trackingUrl && courierName.toLowerCase().includes("shiprocket")) {
        trackingUrl = `https://shiprocket.co/tracking/${encodeURIComponent(awbCode)}`;
      }
    }

    // Save durable shipment record in PostgreSQL
    const saved = await db.query(
      `INSERT INTO order_shipments
        (tenant_id, order_id, display_id, provider, courier_name, awb_code, shipment_id, channel_order_id, tracking_url, status, pickup_location, raw_response, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'dispatched', $10, $11::jsonb, NOW(), NOW())
       ON CONFLICT (order_id) DO UPDATE SET
         tenant_id = EXCLUDED.tenant_id,
         provider = EXCLUDED.provider,
         courier_name = EXCLUDED.courier_name,
         awb_code = EXCLUDED.awb_code,
         shipment_id = EXCLUDED.shipment_id,
         channel_order_id = EXCLUDED.channel_order_id,
         tracking_url = EXCLUDED.tracking_url,
         status = 'dispatched',
         pickup_location = EXCLUDED.pickup_location,
         raw_response = EXCLUDED.raw_response,
         updated_at = NOW()
       RETURNING *`,
      [
        tenantId,
        orderId,
        displayId,
        provider,
        courierName,
        awbCode,
        shipmentId || null,
        channelOrderId || null,
        trackingUrl || null,
        pickupLocation || null,
        JSON.stringify(rawResponse),
      ]
    );

    // Fire automatic Dispatch Email & WhatsApp notification asynchronously
    const port = process.env.PORT || "9000";
    fetch(`http://127.0.0.1:${port}/store/notifications/order-confirmed`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": tenantId,
      },
      body: JSON.stringify({
        order_id: orderId,
        display_id: displayId,
        email: customerEmail,
        phone: customerPhone,
        customer_name: `${customerFirst} ${customerLast}`.trim(),
        total: subTotal,
        currency: body.currency || "INR",
        event_type: "order_dispatched",
        awb_code: awbCode,
        courier_name: courierName,
        tracking_url: trackingUrl,
      }),
    }).catch(() => {});

    return res.status(200).json({
      success: true,
      shipment: saved.rows[0],
      message: `Dispatched via ${courierName}! AWB: ${awbCode}`,
    });
  } catch (err: any) {
    console.error("[admin/shipping/create-shipment] error:", err?.message || err);
    return res.status(500).json({ message: err?.message || "Failed to dispatch shipment" });
  }
};

