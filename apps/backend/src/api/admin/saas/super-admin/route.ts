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

function maskSecret(val?: string | null): string | null {
  if (!val) return null;
  const s = String(val).trim();
  if (s.length <= 8) return "••••••••";
  return `${s.slice(0, 6)}••••${s.slice(-4)}`;
}

async function assertSuperAdmin(req: MedusaRequest, db: Pool): Promise<{ ok: boolean; userId?: string }> {
  const userId = (req as any).auth_context?.actor_id;
  if (!userId) return { ok: false };

  const middlewareRole = (req as any).tenant_role;
  if (middlewareRole === "super_admin") {
    return { ok: true, userId };
  }

  const res = await db.query("SELECT role FROM saas_tenant_users WHERE user_id = $1 LIMIT 1", [userId]);
  if (res.rows.length > 0) {
    return { ok: res.rows[0].role === "super_admin", userId };
  }

  // Flagship unmapped Medusa owner fallback is super_admin
  return { ok: true, userId };
}

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const db = getPool();
    const auth = await assertSuperAdmin(req, db);
    if (!auth.ok) {
      return res.status(403).json({ message: "Forbidden: Super Admin privileges required." });
    }

    const [tenantsRes, productCountsRes, orderCountsRes, invoicesRes, plansRes, settingsRes] =
      await Promise.all([
        db.query(
          `SELECT t.*, p.name AS plan_name
           FROM saas_tenants t
           LEFT JOIN saas_plans p ON p.id = t.plan_id
           ORDER BY t.created_at DESC`
        ),
        db.query(
          `SELECT psc.sales_channel_id, COUNT(DISTINCT psc.product_id)::int AS cnt
           FROM product_sales_channel psc
           JOIN product p ON p.id = psc.product_id
           WHERE p.deleted_at IS NULL
           GROUP BY psc.sales_channel_id`
        ),
        db.query(
          `SELECT sales_channel_id, COUNT(*)::int AS cnt
           FROM public."order"
           WHERE deleted_at IS NULL AND sales_channel_id IS NOT NULL
           GROUP BY sales_channel_id`
        ),
        db.query(
          `SELECT i.*, t.store_name, t.slug
           FROM saas_platform_invoices i
           LEFT JOIN saas_tenants t ON t.id = i.tenant_id
           ORDER BY i.created_at DESC
           LIMIT 50`
        ),
        db.query("SELECT * FROM saas_plans ORDER BY sort_order ASC"),
        db.query("SELECT config, updated_at FROM saas_platform_settings WHERE id = 'primary' LIMIT 1"),
      ]);

    const pMap = new Map<string, number>();
    for (const r of productCountsRes.rows) {
      pMap.set(r.sales_channel_id, Number(r.cnt || 0));
    }
    const oMap = new Map<string, number>();
    for (const r of orderCountsRes.rows) {
      oMap.set(r.sales_channel_id, Number(r.cnt || 0));
    }

    let activeTenants = 0;
    let trialingTenants = 0;
    let suspendedTenants = 0;
    let mrrInr = 0;
    let totalProducts = 0;
    let totalOrders = 0;

    const tenants = tenantsRes.rows.map((t: any) => {
      const productsCount = pMap.get(t.sales_channel_id) || 0;
      const ordersCount = oMap.get(t.sales_channel_id) || 0;
      totalProducts += productsCount;
      totalOrders += ordersCount;

      if (t.subscription_status === "active") {
        activeTenants++;
        mrrInr += Number(t.monthly_price_inr || 0);
      } else if (t.subscription_status === "trialing") {
        trialingTenants++;
      } else if (t.subscription_status === "suspended") {
        suspendedTenants++;
      }

      return {
        ...t,
        products_count: productsCount,
        orders_count: ordersCount,
      };
    });

    const totalRevenueInr = invoicesRes.rows
      .filter((i: any) => i.status === "paid")
      .reduce((acc: number, i: any) => acc + Number(i.amount_inr || 0), 0);

    const cfg = settingsRes.rows[0]?.config || {};
    const dbKeyId = cfg.razorpay_key_id ? String(cfg.razorpay_key_id) : null;
    const dbKeySecret = cfg.razorpay_key_secret ? String(cfg.razorpay_key_secret) : null;
    const envKeyId = (process.env.PLATFORM_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || "").trim() || null;
    const effectiveKeyId = dbKeyId || envKeyId;

    return res.status(200).json({
      kpis: {
        total_tenants: tenants.length,
        active_tenants: activeTenants,
        trialing_tenants: trialingTenants,
        suspended_tenants: suspendedTenants,
        mrr_inr: mrrInr,
        total_revenue_inr: totalRevenueInr,
        total_platform_orders: totalOrders,
        total_platform_products: totalProducts,
      },
      tenants,
      invoices: invoicesRes.rows,
      plans: plansRes.rows,
      platform_razorpay: {
        configured: Boolean(effectiveKeyId),
        source: dbKeyId ? "platform_settings" : envKeyId ? "environment" : "none",
        mode: effectiveKeyId?.startsWith("rzp_live_") ? "live" : effectiveKeyId ? "test" : "unconfigured",
        key_id_masked: maskSecret(effectiveKeyId),
        key_secret_masked: maskSecret(dbKeySecret || process.env.PLATFORM_RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_SECRET || null),
        updated_at: settingsRes.rows[0]?.updated_at || null,
      },
    });
  } catch (err: any) {
    console.error("[admin/saas/super-admin] GET error:", err?.message || err);
    return res.status(500).json({ message: "Failed to load Super Admin dashboard" });
  }
};

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  try {
    const db = getPool();
    const auth = await assertSuperAdmin(req, db);
    if (!auth.ok) {
      return res.status(403).json({ message: "Forbidden: Super Admin privileges required." });
    }

    const body = (req.body || {}) as Record<string, any>;
    const action = String(body.action || "").trim();

    if (action === "update_tenant") {
      const tenantId = String(body.tenant_id || "").trim();
      if (!tenantId) {
        return res.status(400).json({ message: "Missing tenant_id." });
      }

      const nextStatus = body.subscription_status ? String(body.subscription_status).trim() : null;
      const nextPlanId = body.plan_id ? String(body.plan_id).trim().toLowerCase() : null;

      if (tenantId === "ten_flagship" && nextStatus === "suspended") {
        return res.status(400).json({ message: "Cannot suspend the primary flagship tenant." });
      }

      if (nextStatus && !["active", "trialing", "suspended", "past_due"].includes(nextStatus)) {
        return res.status(400).json({ message: "Invalid subscription_status value." });
      }

      let planOverride: { product_limit?: number; monthly_price_inr?: number } = {};
      if (nextPlanId) {
        const pRes = await db.query("SELECT * FROM saas_plans WHERE id = $1 LIMIT 1", [nextPlanId]);
        if (pRes.rows.length === 0) {
          return res.status(400).json({ message: "Invalid plan_id specified." });
        }
        planOverride = {
          product_limit: Number(pRes.rows[0].product_limit),
          monthly_price_inr: Number(pRes.rows[0].monthly_price_inr),
        };
      }

      const updates: string[] = [];
      const values: any[] = [];

      if (nextStatus) {
        values.push(nextStatus);
        updates.push(`subscription_status = $${values.length}`);
      }
      if (nextPlanId) {
        values.push(nextPlanId);
        updates.push(`plan_id = $${values.length}`);
        values.push(planOverride.product_limit);
        updates.push(`product_limit = $${values.length}`);
        values.push(planOverride.monthly_price_inr);
        updates.push(`monthly_price_inr = $${values.length}`);
      }

      if (updates.length === 0) {
        return res.status(400).json({ message: "No fields provided to update." });
      }

      updates.push("updated_at = NOW()");
      values.push(tenantId);

      const updated = await db.query(
        `UPDATE saas_tenants SET ${updates.join(", ")} WHERE id = $${values.length} RETURNING *`,
        values
      );
      if (updated.rows.length === 0) {
        return res.status(404).json({ message: "Tenant not found." });
      }

      return res.status(200).json({
        success: true,
        message: `Updated ${updated.rows[0].store_name}`,
        tenant: updated.rows[0],
      });
    }

    if (action === "save_platform_razorpay") {
      const keyId = String(body.key_id || "").trim();
      const keySecret = String(body.key_secret || "").trim();

      if (!keyId.startsWith("rzp_") || !keySecret) {
        return res.status(400).json({
          message: "Provide a valid Razorpay Key ID (starting with rzp_) and Key Secret.",
        });
      }

      // Live ping check against Razorpay API
      const authHeader = "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const verifyResp = await fetch("https://api.razorpay.com/v1/orders?count=1", {
        method: "GET",
        headers: { Authorization: authHeader },
      });

      if (!verifyResp.ok) {
        return res.status(400).json({
          message: `Razorpay credential verification failed (HTTP ${verifyResp.status}). Double-check Key ID and Key Secret.`,
        });
      }

      const config = {
        razorpay_key_id: keyId,
        razorpay_key_secret: keySecret,
        verified_at: new Date().toISOString(),
      };

      await db.query(
        `INSERT INTO saas_platform_settings (id, config, updated_at)
         VALUES ('primary', $1::jsonb, NOW())
         ON CONFLICT (id) DO UPDATE SET config = $1::jsonb, updated_at = NOW()`,
        [JSON.stringify(config)]
      );

      return res.status(200).json({
        success: true,
        message: "Platform Razorpay billing credentials verified & saved.",
        platform_razorpay: {
          configured: true,
          source: "platform_settings",
          mode: keyId.startsWith("rzp_live_") ? "live" : "test",
          key_id_masked: maskSecret(keyId),
          key_secret_masked: maskSecret(keySecret),
        },
      });
    }

    if (action === "delete_tenant") {
      const tenantId = String(body.tenant_id || "").trim();
      const confirmSlug = body.confirm_slug !== undefined ? String(body.confirm_slug).trim().toLowerCase() : null;

      if (!tenantId) {
        return res.status(400).json({ message: "Missing tenant_id." });
      }
      if (tenantId === "ten_flagship") {
        return res.status(400).json({ message: "Cannot permanently delete the primary flagship store." });
      }

      const client = await db.connect();
      try {
        await client.query("BEGIN");

        const tRes = await client.query(
          `SELECT id, slug, store_name, sales_channel_id, publishable_api_key_id, publishable_api_key, owner_user_id, owner_email
           FROM saas_tenants
           WHERE id = $1
           LIMIT 1`,
          [tenantId]
        );
        if (tRes.rows.length === 0) {
          await client.query("ROLLBACK");
          return res.status(404).json({ message: "Tenant store not found." });
        }

        const tenant = tRes.rows[0];
        if (confirmSlug !== null && confirmSlug !== String(tenant.slug || "").toLowerCase()) {
          await client.query("ROLLBACK");
          return res.status(400).json({
            message: `Confirmation slug mismatch. Type "${tenant.slug}" exactly to permanently delete this store.`,
          });
        }

        const scId: string | null = tenant.sales_channel_id || null;

        // 1. Gather scoped orders, carts, and payment collections for this tenant's sales channel
        const orderRes = scId
          ? await client.query(
              `SELECT id, shipping_address_id, billing_address_id FROM public."order" WHERE sales_channel_id = $1`,
              [scId]
            )
          : { rows: [] as any[] };
        const orderIds: string[] = orderRes.rows.map((r: any) => r.id).filter(Boolean);
        const orderAddressIds: string[] = orderRes.rows
          .flatMap((r: any) => [r.shipping_address_id, r.billing_address_id])
          .filter(Boolean);

        const cartRes = scId
          ? await client.query(
              `SELECT id, shipping_address_id, billing_address_id FROM cart WHERE sales_channel_id = $1`,
              [scId]
            )
          : { rows: [] as any[] };
        const cartIds: string[] = cartRes.rows.map((r: any) => r.id).filter(Boolean);
        const cartAddressIds: string[] = cartRes.rows
          .flatMap((r: any) => [r.shipping_address_id, r.billing_address_id])
          .filter(Boolean);

        const pcSet = new Set<string>();
        if (orderIds.length > 0) {
          const opc = await client.query(
            `SELECT payment_collection_id FROM order_payment_collection WHERE order_id = ANY($1::text[])`,
            [orderIds]
          );
          opc.rows.forEach((r: any) => r.payment_collection_id && pcSet.add(r.payment_collection_id));
        }
        if (cartIds.length > 0) {
          const cpc = await client.query(
            `SELECT payment_collection_id FROM cart_payment_collection WHERE cart_id = ANY($1::text[])`,
            [cartIds]
          );
          cpc.rows.forEach((r: any) => r.payment_collection_id && pcSet.add(r.payment_collection_id));
        }
        const paymentCollectionIds = Array.from(pcSet);

        // 2. Purge payment collections & payments tied strictly to tenant orders/carts
        if (paymentCollectionIds.length > 0) {
          const payRes = await client.query(
            `SELECT id FROM payment WHERE payment_collection_id = ANY($1::text[])`,
            [paymentCollectionIds]
          );
          const payIds: string[] = payRes.rows.map((r: any) => r.id).filter(Boolean);
          if (payIds.length > 0) {
            await client.query(`DELETE FROM capture WHERE payment_id = ANY($1::text[])`, [payIds]);
            await client.query(`DELETE FROM refund WHERE payment_id = ANY($1::text[])`, [payIds]);
            await client.query(`DELETE FROM payment WHERE id = ANY($1::text[])`, [payIds]);
          }
          await client.query(
            `DELETE FROM payment_session WHERE payment_collection_id = ANY($1::text[])`,
            [paymentCollectionIds]
          );
          await client.query(
            `DELETE FROM payment_collection_payment_providers WHERE payment_collection_id = ANY($1::text[])`,
            [paymentCollectionIds]
          );
          await client.query(
            `DELETE FROM order_payment_collection WHERE payment_collection_id = ANY($1::text[])`,
            [paymentCollectionIds]
          );
          await client.query(
            `DELETE FROM cart_payment_collection WHERE payment_collection_id = ANY($1::text[])`,
            [paymentCollectionIds]
          );
          await client.query(
            `DELETE FROM payment_collection WHERE id = ANY($1::text[])`,
            [paymentCollectionIds]
          );
        }

        // 3. Purge orders & children
        if (orderIds.length > 0) {
          await client.query(`DELETE FROM order_change_action WHERE order_id = ANY($1::text[])`, [orderIds]);
          await client.query(`DELETE FROM order_change WHERE order_id = ANY($1::text[])`, [orderIds]);
          const oliRes = await client.query(
            `SELECT item_id FROM order_item WHERE order_id = ANY($1::text[])`,
            [orderIds]
          );
          const oliIds: string[] = oliRes.rows.map((r: any) => r.item_id).filter(Boolean);
          await client.query(`DELETE FROM order_item WHERE order_id = ANY($1::text[])`, [orderIds]);
          if (oliIds.length > 0) {
            await client.query(`DELETE FROM order_line_item_adjustment WHERE item_id = ANY($1::text[])`, [oliIds]);
            await client.query(`DELETE FROM order_line_item_tax_line WHERE item_id = ANY($1::text[])`, [oliIds]);
            await client.query(`DELETE FROM order_line_item WHERE id = ANY($1::text[])`, [oliIds]);
          }
          const osmRes = await client.query(
            `SELECT shipping_method_id FROM order_shipping WHERE order_id = ANY($1::text[])`,
            [orderIds]
          );
          const osmIds: string[] = osmRes.rows.map((r: any) => r.shipping_method_id).filter(Boolean);
          if (osmIds.length > 0) {
            await client.query(`DELETE FROM order_shipping_method_adjustment WHERE shipping_method_id = ANY($1::text[])`, [osmIds]);
            await client.query(`DELETE FROM order_shipping_method_tax_line WHERE shipping_method_id = ANY($1::text[])`, [osmIds]);
            await client.query(`DELETE FROM order_shipping WHERE order_id = ANY($1::text[])`, [orderIds]);
            await client.query(`DELETE FROM order_shipping_method WHERE id = ANY($1::text[])`, [osmIds]);
          }
          await client.query(`DELETE FROM order_transaction WHERE order_id = ANY($1::text[])`, [orderIds]);
          await client.query(`DELETE FROM order_summary WHERE order_id = ANY($1::text[])`, [orderIds]);
          await client.query(`DELETE FROM order_credit_line WHERE order_id = ANY($1::text[])`, [orderIds]);
          await client.query(`DELETE FROM order_promotion WHERE order_id = ANY($1::text[])`, [orderIds]);
          await client.query(`DELETE FROM order_cart WHERE order_id = ANY($1::text[])`, [orderIds]);
          await client.query(`DELETE FROM order_fulfillment WHERE order_id = ANY($1::text[])`, [orderIds]);
          await client.query(`DELETE FROM public."order" WHERE id = ANY($1::text[])`, [orderIds]);
        }
        if (orderAddressIds.length > 0) {
          await client.query(`DELETE FROM order_address WHERE id = ANY($1::text[])`, [orderAddressIds]);
        }

        // 4. Purge carts & children
        if (cartIds.length > 0) {
          const cliRes = await client.query(
            `SELECT id FROM cart_line_item WHERE cart_id = ANY($1::text[])`,
            [cartIds]
          );
          const cliIds: string[] = cliRes.rows.map((r: any) => r.id).filter(Boolean);
          if (cliIds.length > 0) {
            await client.query(`DELETE FROM cart_line_item_adjustment WHERE item_id = ANY($1::text[])`, [cliIds]);
            await client.query(`DELETE FROM cart_line_item_tax_line WHERE item_id = ANY($1::text[])`, [cliIds]);
          }
          await client.query(`DELETE FROM cart_line_item WHERE cart_id = ANY($1::text[])`, [cartIds]);

          const csmRes = await client.query(
            `SELECT id FROM cart_shipping_method WHERE cart_id = ANY($1::text[])`,
            [cartIds]
          );
          const csmIds: string[] = csmRes.rows.map((r: any) => r.id).filter(Boolean);
          if (csmIds.length > 0) {
            await client.query(`DELETE FROM cart_shipping_method_adjustment WHERE shipping_method_id = ANY($1::text[])`, [csmIds]);
            await client.query(`DELETE FROM cart_shipping_method_tax_line WHERE shipping_method_id = ANY($1::text[])`, [csmIds]);
          }
          await client.query(`DELETE FROM cart_shipping_method WHERE cart_id = ANY($1::text[])`, [cartIds]);
          await client.query(`DELETE FROM credit_line WHERE cart_id = ANY($1::text[])`, [cartIds]);
          await client.query(`DELETE FROM cart WHERE id = ANY($1::text[])`, [cartIds]);
        }
        if (cartAddressIds.length > 0) {
          await client.query(`DELETE FROM cart_address WHERE id = ANY($1::text[])`, [cartAddressIds]);
        }

        // 5. Purge exclusive products, variants, and inventory items belonging ONLY to this tenant
        let exclusiveProductIds: string[] = [];
        if (scId) {
          const pRes = await client.query(
            `SELECT psc.product_id
             FROM product_sales_channel psc
             WHERE psc.sales_channel_id = $1
               AND NOT EXISTS (
                 SELECT 1 FROM product_sales_channel other
                 WHERE other.product_id = psc.product_id
                   AND other.sales_channel_id <> $1
               )`,
            [scId]
          );
          exclusiveProductIds = pRes.rows.map((r: any) => r.product_id).filter(Boolean);
          await client.query(`DELETE FROM product_sales_channel WHERE sales_channel_id = $1`, [scId]);
        }

        if (exclusiveProductIds.length > 0) {
          const pvRes = await client.query(
            `SELECT id FROM product_variant WHERE product_id = ANY($1::text[])`,
            [exclusiveProductIds]
          );
          const pvIds: string[] = pvRes.rows.map((r: any) => r.id).filter(Boolean);

          let exclusiveInvIds: string[] = [];
          if (pvIds.length > 0) {
            const invRes = await client.query(
              `SELECT pvii.inventory_item_id
               FROM product_variant_inventory_item pvii
               WHERE pvii.variant_id = ANY($1::text[])
                 AND NOT EXISTS (
                   SELECT 1 FROM product_variant_inventory_item other
                   WHERE other.inventory_item_id = pvii.inventory_item_id
                     AND NOT (other.variant_id = ANY($1::text[]))
                 )`,
              [pvIds]
            );
            exclusiveInvIds = Array.from(new Set(invRes.rows.map((r: any) => r.inventory_item_id).filter(Boolean)));
            await client.query(`DELETE FROM product_variant_price_set WHERE variant_id = ANY($1::text[])`, [pvIds]);
            await client.query(`DELETE FROM product_variant_inventory_item WHERE variant_id = ANY($1::text[])`, [pvIds]);
            await client.query(`DELETE FROM product_variant_option WHERE variant_id = ANY($1::text[])`, [pvIds]);
            await client.query(`DELETE FROM product_variant WHERE id = ANY($1::text[])`, [pvIds]);
          }

          if (exclusiveInvIds.length > 0) {
            await client.query(`DELETE FROM reservation_item WHERE inventory_item_id = ANY($1::text[])`, [exclusiveInvIds]);
            await client.query(`DELETE FROM inventory_level WHERE inventory_item_id = ANY($1::text[])`, [exclusiveInvIds]);
            await client.query(`DELETE FROM inventory_item WHERE id = ANY($1::text[])`, [exclusiveInvIds]);
          }

          await client.query(`DELETE FROM product_category_product WHERE product_id = ANY($1::text[])`, [exclusiveProductIds]);
          await client.query(`DELETE FROM product_tags WHERE product_id = ANY($1::text[])`, [exclusiveProductIds]);
          await client.query(`DELETE FROM image WHERE product_id = ANY($1::text[])`, [exclusiveProductIds]);
          await client.query(`DELETE FROM product_product_option WHERE product_id = ANY($1::text[])`, [exclusiveProductIds]);
          await client.query(`DELETE FROM product WHERE id = ANY($1::text[])`, [exclusiveProductIds]);
        }

        // 6. Gather exclusive tenant users (never delete super_admin or users belonging to other tenants)
        const tuRes = await client.query(
          `SELECT user_id, LOWER(email) AS email
           FROM saas_tenant_users
           WHERE tenant_id = $1
             AND role <> 'super_admin'`,
          [tenantId]
        );
        const candidateUserIds = new Set<string>();
        const candidateEmails = new Set<string>();
        for (const r of tuRes.rows) {
          if (r.user_id) candidateUserIds.add(String(r.user_id));
          if (r.email) candidateEmails.add(String(r.email));
        }
        if (tenant.owner_user_id) candidateUserIds.add(String(tenant.owner_user_id));
        if (tenant.owner_email) candidateEmails.add(String(tenant.owner_email).toLowerCase());

        const protectedRes = await client.query(
          `SELECT user_id, LOWER(email) AS email
           FROM saas_tenant_users
           WHERE tenant_id <> $1 OR role = 'super_admin'`,
          [tenantId]
        );
        for (const r of protectedRes.rows) {
          if (r.user_id) candidateUserIds.delete(String(r.user_id));
          if (r.email) candidateEmails.delete(String(r.email));
        }
        const delUserIds = Array.from(candidateUserIds);
        const delEmails = Array.from(candidateEmails);

        // 7. Purge all tenant-owned custom SaaS / CMS / media / integration tables
        const tenantTables = [
          "order_shipments",
          "notification_logs",
          "merchant_integrations",
          "payment_event_inbox",
          "payment_gateway_credentials",
          "cart_recovery_events",
          "contact_submissions",
          "newsletter_subscribers",
          "product_reviews",
          "media_assets",
          "store_policies",
          "theme_configurations",
          "saas_platform_invoices",
        ];
        for (const tbl of tenantTables) {
          await client.query(`DELETE FROM ${tbl} WHERE tenant_id = $1`, [tenantId]);
        }

        // 8. Remove tenant mappings, tenant row, API key, and sales channel
        await client.query(`DELETE FROM saas_tenant_users WHERE tenant_id = $1`, [tenantId]);
        await client.query(`DELETE FROM saas_tenants WHERE id = $1`, [tenantId]);

        if (scId) {
          await client.query(`DELETE FROM sales_channel_stock_location WHERE sales_channel_id = $1`, [scId]);
          await client.query(`DELETE FROM publishable_api_key_sales_channel WHERE sales_channel_id = $1`, [scId]);
        }
        if (tenant.publishable_api_key_id) {
          await client.query(`DELETE FROM publishable_api_key_sales_channel WHERE publishable_key_id = $1`, [tenant.publishable_api_key_id]);
          await client.query(`DELETE FROM api_key WHERE id = $1`, [tenant.publishable_api_key_id]);
        }
        if (tenant.publishable_api_key) {
          await client.query(`DELETE FROM api_key WHERE token = $1`, [tenant.publishable_api_key]);
        }
        if (scId) {
          await client.query(`DELETE FROM sales_channel WHERE id = $1`, [scId]);
        }

        // 9. Remove exclusive merchant auth identities & user rows
        if (delUserIds.length > 0 || delEmails.length > 0) {
          const authIdSet = new Set<string>();
          if (delEmails.length > 0) {
            const piRes = await client.query(
              `SELECT auth_identity_id FROM provider_identity WHERE LOWER(entity_id) = ANY($1::text[])`,
              [delEmails]
            );
            piRes.rows.forEach((r: any) => r.auth_identity_id && authIdSet.add(r.auth_identity_id));
          }
          if (delUserIds.length > 0) {
            const aiRes = await client.query(
              `SELECT id FROM auth_identity WHERE app_metadata->>'user_id' = ANY($1::text[])`,
              [delUserIds]
            );
            aiRes.rows.forEach((r: any) => r.id && authIdSet.add(r.id));
          }
          const delAuthIds = Array.from(authIdSet);
          if (delAuthIds.length > 0) {
            await client.query(`DELETE FROM auth_mfa_factor WHERE auth_identity_id = ANY($1::text[])`, [delAuthIds]);
            await client.query(`DELETE FROM auth_mfa_recovery_code WHERE auth_identity_id = ANY($1::text[])`, [delAuthIds]);
            await client.query(`DELETE FROM auth_password_reset_token WHERE auth_identity_id = ANY($1::text[])`, [delAuthIds]);
            await client.query(`DELETE FROM auth_verification WHERE auth_identity_id = ANY($1::text[])`, [delAuthIds]);
            await client.query(`DELETE FROM provider_identity WHERE auth_identity_id = ANY($1::text[])`, [delAuthIds]);
            await client.query(`DELETE FROM auth_identity WHERE id = ANY($1::text[])`, [delAuthIds]);
          }
          if (delEmails.length > 0) {
            await client.query(`DELETE FROM provider_identity WHERE LOWER(entity_id) = ANY($1::text[])`, [delEmails]);
          }
          if (delUserIds.length > 0) {
            await client.query(`DELETE FROM public."user" WHERE id = ANY($1::text[])`, [delUserIds]);
          }
          if (delEmails.length > 0) {
            await client.query(`DELETE FROM public."user" WHERE LOWER(email) = ANY($1::text[])`, [delEmails]);
          }
        }

        await client.query("COMMIT");

        return res.status(200).json({
          success: true,
          message: `Permanently deleted "${tenant.store_name}" (${tenant.slug}) and all store data.`,
          deleted: {
            tenant_id: tenant.id,
            slug: tenant.slug,
            products_deleted: exclusiveProductIds.length,
            orders_deleted: orderIds.length,
            carts_deleted: cartIds.length,
            users_deleted: delUserIds.length,
          },
        });
      } catch (txErr: any) {
        await client.query("ROLLBACK").catch(() => {});
        console.error("[admin/saas/super-admin] delete_tenant error:", txErr?.message || txErr);
        return res.status(500).json({
          message: txErr?.message || "Failed to permanently delete store.",
        });
      } finally {
        client.release();
      }
    }

    return res.status(400).json({ message: "Unsupported action." });
  } catch (err: any) {
    console.error("[admin/saas/super-admin] POST error:", err?.message || err);
    return res.status(500).json({ message: "Failed to process Super Admin operation" });
  }
};
