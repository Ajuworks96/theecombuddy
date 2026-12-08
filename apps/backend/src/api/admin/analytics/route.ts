import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { Pool } from "pg";

function getPool(): Pool {
  const g = globalThis as any;
  if (!g.__tebPgPool) {
    g.__tebPgPool = new Pool({
      connectionString:
        process.env.DATABASE_URL ||
        "postgres://postgres:password@localhost:5432/medusa_ecom_buddy",
      max: 20,
      idleTimeoutMillis: 30000,
    });
  }
  return g.__tebPgPool;
}

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const days = Math.min(Math.max(7, Number((req.query as any)?.days || 30)), 90);
    const tenantId = (req as any).tenant_id || "ten_flagship";
    const salesChannelId = (req as any).tenant_sales_channel_id || null;
    const db = getPool();

    // Fetch orders from Medusa Core scoped by tenant's sales_channel_id when present
    const port = process.env.PORT || 9000;
    const authHeader = String(req.headers["authorization"] || "");
    const scParam = salesChannelId ? `&sales_channel_id[]=${encodeURIComponent(salesChannelId)}` : "";
    const ordersRes = await fetch(
      `http://127.0.0.1:${port}/admin/orders?limit=250${scParam}&fields=id,display_id,status,payment_status,fulfillment_status,currency_code,total,subtotal,discount_total,shipping_total,tax_total,created_at,email,*items`,
      {
        headers: {
          "Content-Type": "application/json",
          ...(authHeader ? { Authorization: authHeader } : {}),
        },
      }
    );

    const ordersJson = ordersRes.ok ? ((await ordersRes.json()) as any) : { orders: [] };
    const orders: any[] = Array.isArray(ordersJson.orders) ? ordersJson.orders : [];

    // Aggregate currency-segregated totals strictly from real order records
    const revenueByCurrency: Record<string, { gross: number; orders: number; aov: number }> = {};
    const statusBreakdown: Record<string, number> = {
      pending: 0,
      completed: 0,
      canceled: 0,
      other: 0,
    };
    const dailyMap = new Map<string, { date: string; orders: number; revenueInr: number; otherOrders: number }>();
    const topProductsMap = new Map<string, { title: string; units: number; revenues: Record<string, number> }>();

    const cutoffMs = Date.now() - days * 86400000;

    for (const ord of orders) {
      const st = String(ord.status || "pending").toLowerCase();
      if (st === "canceled" || st === "cancelled") {
        statusBreakdown.canceled++;
      } else if (st === "completed") {
        statusBreakdown.completed++;
      } else if (st === "pending" || st === "requires_action") {
        statusBreakdown.pending++;
      } else {
        statusBreakdown.other++;
      }

      const createdAtMs = new Date(ord.created_at).getTime();
      const dateKey = new Date(ord.created_at).toISOString().slice(0, 10);
      const curr = String(ord.currency_code || "INR").toUpperCase();
      const total = Number(ord.total || 0);

      if (st !== "canceled" && st !== "cancelled") {
        if (!revenueByCurrency[curr]) {
          revenueByCurrency[curr] = { gross: 0, orders: 0, aov: 0 };
        }
        revenueByCurrency[curr].gross += total;
        revenueByCurrency[curr].orders += 1;

        if (!Number.isNaN(createdAtMs) && createdAtMs >= cutoffMs) {
          const dayEntry = dailyMap.get(dateKey) || { date: dateKey, orders: 0, revenueInr: 0, otherOrders: 0 };
          dayEntry.orders += 1;
          if (curr === "INR") dayEntry.revenueInr += total;
          else dayEntry.otherOrders += 1;
          dailyMap.set(dateKey, dayEntry);
        }

        for (const item of ord.items || []) {
          const key = item.product_id || item.title || "Product";
          const entry = topProductsMap.get(key) || {
            title: item.title || "Item",
            units: 0,
            revenues: {} as Record<string, number>,
          };
          const qty = Number(item.quantity || 1);
          const lineTotal = Number(item.unit_price || 0) * qty;
          entry.units += qty;
          entry.revenues[curr] = (entry.revenues[curr] || 0) + lineTotal;
          topProductsMap.set(key, entry);
        }
      }
    }

    for (const curr of Object.keys(revenueByCurrency)) {
      const bucket = revenueByCurrency[curr];
      bucket.aov = bucket.orders > 0 ? Number((bucket.gross / bucket.orders).toFixed(2)) : 0;
      bucket.gross = Number(bucket.gross.toFixed(2));
    }

    const dailySeries = Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date));
    const topProducts = Array.from(topProductsMap.values())
      .sort((a, b) => b.units - a.units)
      .slice(0, 8);

    // Query customer, reviews, newsletter subscribers & contact inquiries directly
    let customersCount = 0;
    let reviewsStats = { total: 0, approved: 0, average_rating: 0 };
    let newsletterCount = 0;
    let inquiriesCount = 0;

    try {
      if (salesChannelId) {
        const cRes = await db.query(
          `SELECT COUNT(DISTINCT LOWER(email))::int as cnt FROM public."order" WHERE sales_channel_id = $1 AND deleted_at IS NULL AND email IS NOT NULL`,
          [salesChannelId]
        );
        customersCount = Number(cRes.rows[0]?.cnt || 0);
      } else {
        const cRes = await db.query("SELECT COUNT(*)::int as cnt FROM customer WHERE deleted_at IS NULL");
        customersCount = Number(cRes.rows[0]?.cnt || 0);
      }
    } catch {}
    try {
      const rRes = await db.query(
        "SELECT COUNT(*)::int as total, COUNT(*) FILTER (WHERE status IN ('approved', 'published'))::int as approved, COALESCE(AVG(rating) FILTER (WHERE status IN ('approved', 'published')), 0)::float as avg FROM product_reviews WHERE COALESCE(tenant_id, 'ten_flagship') = $1",
        [tenantId]
      );
      if (rRes.rows[0]) {
        reviewsStats = {
          total: Number(rRes.rows[0].total || 0),
          approved: Number(rRes.rows[0].approved || 0),
          average_rating: Number(Number(rRes.rows[0].avg || 0).toFixed(1)),
        };
      }
    } catch {}
    try {
      const nRes = await db.query(
        "SELECT COUNT(*)::int as cnt FROM newsletter_subscribers WHERE status = 'subscribed' AND COALESCE(tenant_id, 'ten_flagship') = $1",
        [tenantId]
      );
      newsletterCount = Number(nRes.rows[0]?.cnt || 0);
    } catch {}
    try {
      const iRes = await db.query(
        "SELECT COUNT(*)::int as cnt FROM contact_submissions WHERE COALESCE(tenant_id, 'ten_flagship') = $1",
        [tenantId]
      );
      inquiriesCount = Number(iRes.rows[0]?.cnt || 0);
    } catch {}

    return res.status(200).json({
      period_days: days,
      total_orders: orders.length,
      active_orders: orders.length - statusBreakdown.canceled,
      status_breakdown: statusBreakdown,
      revenue_by_currency: revenueByCurrency,
      daily_series: dailySeries,
      top_products: topProducts,
      customers_count: customersCount,
      reviews: reviewsStats,
      newsletter_subscribers: newsletterCount,
      contact_inquiries: inquiriesCount,
      generated_at: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error("[admin/analytics] GET error:", err?.message || err);
    return res.status(500).json({ error: err?.message || "Failed to aggregate analytics" });
  }
};
