"use client";

import React, { useState, useEffect, useCallback } from "react";
import type { PublicPublishedTheme } from "@the-ecom-buddy/types";
import {
  ThemeRoot,
  Header,
  Footer,
  CheckoutLayout,
  type StoreRegion,
  type StoreShippingOption,
  type StoreCartAddress,
} from "@the-ecom-buddy/ui";
import { CartProvider, useCart } from "../context/CartContext";
import { persistSelectedRegion } from "../lib/region-helper";

interface CheckoutClientProps {
  theme: PublicPublishedTheme;
  regions: StoreRegion[];
  initialRegion?: StoreRegion;
}

const CheckoutClientContent: React.FC<CheckoutClientProps> = ({
  theme,
  regions,
  initialRegion,
}) => {
  const [currentRegion, setCurrentRegion] = useState<StoreRegion | undefined>(
    initialRegion || regions[0]
  );
  const [shippingOptions, setShippingOptions] = useState<StoreShippingOption[]>([]);

  const {
    cart,
    itemCount,
    applyPromotion,
    removePromotion,
    updateCartRegion,
    clearCart,
  } = useCart();

  // Load shipping options whenever cart is available
  const loadShippingOptions = useCallback(async (cartId: string) => {
    if (!cartId) return;
    try {
      const res = await fetch(`/api/cart/shipping-options?cart_id=${encodeURIComponent(cartId)}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.shipping_options)) {
          setShippingOptions(data.shipping_options);
        }
      }
    } catch (err) {
      console.warn("[CheckoutClient] Failed to load shipping options:", err);
    }
  }, []);

  useEffect(() => {
    if (cart?.id) {
      loadShippingOptions(cart.id);
    }
  }, [cart?.id, loadShippingOptions]);

  const handleSelectRegion = async (region: StoreRegion) => {
    setCurrentRegion(region);
    persistSelectedRegion(region);
    await updateCartRegion(region.id);
  };

  const handleUpdateAddress = async (data: {
    email: string;
    shipping_address: StoreCartAddress;
    billing_address: StoreCartAddress;
  }): Promise<boolean> => {
    if (!cart?.id) return false;
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cart_id: cart.id,
          email: data.email,
          shipping_address: data.shipping_address,
          billing_address: data.billing_address,
        }),
      });

      if (!res.ok) return false;
      const json = await res.json();
      if (json.cart) {
        // Non-blocking abandoned checkout capture for WhatsApp/email recovery
        if (data.email || data.shipping_address?.phone) {
          fetch("/api/medusa/store/cart/recover", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              cart_id: cart.id,
              email: data.email,
              phone: data.shipping_address?.phone,
              customer_name: `${data.shipping_address?.first_name || ""} ${data.shipping_address?.last_name || ""}`.trim(),
              currency: currentRegion?.currency_code?.toUpperCase() || "INR",
              cart_total: Number((json.cart.total ?? cart.total ?? 0)),
              checkout_url: typeof window !== "undefined" ? window.location.href : "",
            }),
          }).catch(() => {});
        }
        // Refresh shipping options for newly set address
        await loadShippingOptions(cart.id);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const handleSelectShippingOption = async (optionId: string): Promise<boolean> => {
    if (!cart?.id || !optionId) return false;
    try {
      const res = await fetch("/api/cart/shipping-options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cart_id: cart.id,
          option_id: optionId,
        }),
      });
      return res.ok;
    } catch {
      return false;
    }
  };

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (typeof window === "undefined") return resolve(false);
      if ((window as any).Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleSubmitOrder = async (data: {
    paymentProviderId: string;
    deliveryInstructions?: string;
  }): Promise<{ success: boolean; orderId?: string; displayId?: number; error?: string }> => {
    if (!cart?.id) {
      return { success: false, error: "Shopping bag has expired. Please return to bag." };
    }

    try {
      let razorpayVerified = false;

      // GENUINE LIVE RAZORPAY CHECKOUT POPUP FLOW
      if (data.paymentProviderId === "pp_razorpay_razorpay") {
        // 1. Create authentic Razorpay order via Hostinger VPS backend
        const orderRes = await fetch("/api/medusa/store/razorpay/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cart_id: cart.id }),
        });
        const orderData = await orderRes.json().catch(() => ({}));
        if (!orderRes.ok || !orderData.razorpay_order_id || !orderData.key_id) {
          return {
            success: false,
            error:
              orderData.message ||
              "Razorpay is not configured yet. Please add your Razorpay Key ID & Secret in Merchant Dashboard → Settings.",
          };
        }

        // 2. Load official Razorpay Checkout SDK
        const sdkLoaded = await loadRazorpayScript();
        if (!sdkLoaded || !(window as any).Razorpay) {
          return {
            success: false,
            error: "Unable to load Razorpay Checkout SDK. Please check your internet connection.",
          };
        }

        // 3. Launch official Razorpay Popup & await cryptographic payment callback
        const rzpPaymentResult = await new Promise<{
          ok: boolean;
          payload?: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          };
          error?: string;
        }>((resolve) => {
          const customerName = [
            cart.shipping_address?.first_name,
            cart.shipping_address?.last_name,
          ]
            .filter(Boolean)
            .join(" ");

          const rzp = new (window as any).Razorpay({
            key: orderData.key_id,
            amount: orderData.amount,
            currency: orderData.currency,
            name: theme.identity?.storeName || "The Ecom Buddy",
            description: "Secure Direct Checkout",
            order_id: orderData.razorpay_order_id,
            prefill: {
              name: customerName || undefined,
              email: cart.email || undefined,
              contact: cart.shipping_address?.phone || undefined,
            },
            theme: {
              color: theme.colors?.brandPrimary || "#18181B",
            },
            handler: (response: any) => {
              resolve({
                ok: true,
                payload: {
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_signature: response.razorpay_signature,
                },
              });
            },
            modal: {
              ondismiss: () => {
                resolve({
                  ok: false,
                  error: "Razorpay payment was cancelled before completion.",
                });
              },
            },
          });

          rzp.on("payment.failed", (resp: any) => {
            resolve({
              ok: false,
              error: resp?.error?.description || "Payment declined by bank or card issuer.",
            });
          });

          rzp.open();
        });

        if (!rzpPaymentResult.ok || !rzpPaymentResult.payload) {
          return {
            success: false,
            error: rzpPaymentResult.error || "Razorpay payment was not completed.",
          };
        }

        // 4. Cryptographically verify Razorpay signature & live capture status on Hostinger VPS
        const verifyRes = await fetch("/api/medusa/store/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            cart_id: cart.id,
            ...rzpPaymentResult.payload,
          }),
        });
        const verifyData = await verifyRes.json().catch(() => ({}));
        if (!verifyRes.ok || !verifyData.verified) {
          return {
            success: false,
            error:
              verifyData.message ||
              "Razorpay payment verification failed. Please contact support with your payment ID.",
          };
        }

        razorpayVerified = true;
      }

      // 5. Initialize Medusa payment collection & session
      const sessionProviderId = razorpayVerified
        ? "pp_system_default"
        : data.paymentProviderId;

      const payRes = await fetch("/api/cart/payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cart_id: cart.id,
          provider_id: sessionProviderId,
          razorpay_verified: razorpayVerified,
        }),
      });

      const payData = await payRes.json();
      if (!payRes.ok) {
        return {
          success: false,
          error: payData.error || "Failed to initialize payment gateway.",
        };
      }

      // 6. Complete cart to create real Medusa order
      const compRes = await fetch("/api/cart/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cart_id: cart.id,
        }),
      });

      const compData = await compRes.json();
      if (!compRes.ok || compData.type !== "order" || !compData.order?.id) {
        return {
          success: false,
          error: compData.error || "Order completion could not be finalized.",
        };
      }

      // Order placed successfully! Clear active bag
      clearCart();

      return {
        success: true,
        orderId: compData.order.id,
        displayId: compData.order.display_id,
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || "An unexpected error occurred during order completion.",
      };
    }
  };

  return (
    <ThemeRoot theme={theme}>
      <Header
        theme={theme}
        regions={regions}
        currentRegion={currentRegion}
        cartItemCount={itemCount}
        onSelectRegion={handleSelectRegion}
      />

      <main className="w-full">
        {(!cart || (cart.items || []).length === 0) ? (
          <div className="max-w-xl mx-auto my-16 p-8 rounded-[var(--theme-radius)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-center space-y-4">
            <h2 className="text-xl font-bold text-[var(--text-primary)]">Your Shopping Bag Is Empty</h2>
            <p className="text-xs text-[var(--text-muted)]">
              You must have at least one item in your shopping bag to proceed through checkout.
            </p>
            <div className="pt-2">
              <a
                href="/"
                className="inline-block py-2.5 px-6 rounded-[var(--theme-radius)] bg-[var(--brand-primary)] text-white text-xs font-bold hover:opacity-95"
              >
                Return to Shop
              </a>
            </div>
          </div>
        ) : (
          <CheckoutLayout
            theme={theme}
            cart={cart}
            regions={regions}
            currentRegion={currentRegion}
            shippingOptions={shippingOptions}
            onSelectShippingOption={handleSelectShippingOption}
            onUpdateCartAddress={handleUpdateAddress}
            onApplyPromotion={applyPromotion}
            onRemovePromotion={removePromotion}
            onSubmitOrder={handleSubmitOrder}
          />
        )}
      </main>

      <Footer theme={theme} />
    </ThemeRoot>
  );
};

export const CheckoutClient: React.FC<CheckoutClientProps> = (props) => {
  return (
    <CartProvider currentRegion={props.initialRegion || props.regions[0]}>
      <CheckoutClientContent {...props} />
    </CartProvider>
  );
};

