/**
 * The Ecom Buddy — Foreign Exchange (FX) & Multi-Currency Engine
 *
 * Persists FX settings inside Hostinger PostgreSQL via `/admin/fx-settings`.
 */

const MEDUSA_BACKEND_URL = (
  process.env.MEDUSA_BACKEND_URL ||
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
  "http://localhost:9000"
).replace(/\/$/, "");

export type FxProvider =
  | "open_er_api"
  | "manual_rates"
  | "ecb"
  | "exchangerate_api"
  | "open_exchange_rates";

export type RoundingRule = "none" | "point_99" | "point_95" | "integer";

export interface FxSettings {
  provider: FxProvider;
  apiKey?: string;
  baseCurrency: string;
  refreshPolicy: "daily" | "hourly" | "manual";
  markupPercent: number;
  roundingRules: Record<string, RoundingRule>;
  manualRates: Record<string, number>;
  rates: Record<string, number>;
  lastFetchedAt?: string;
  lastVerifiedAt?: string;
  isAutomaticAvailable: boolean;
  outageStatus: "healthy" | "cached_fallback" | "unavailable";
}

const DEFAULT_INR_BENCHMARK_RATES: Record<string, number> = {
  INR: 1,
  USD: 0.0105,
  AED: 0.0385,
  EUR: 0.0094,
  GBP: 0.0079,
};

const DEFAULT_ROUNDING_RULES: Record<string, RoundingRule> = {
  USD: "point_99",
  EUR: "point_95",
  GBP: "point_99",
  AED: "integer",
  INR: "integer",
};

function defaultSettings(): FxSettings {
  const now = new Date().toISOString();
  return {
    provider: "open_er_api",
    apiKey: "",
    baseCurrency: "INR",
    refreshPolicy: "daily",
    markupPercent: 2.5,
    roundingRules: DEFAULT_ROUNDING_RULES,
    manualRates: DEFAULT_INR_BENCHMARK_RATES,
    rates: DEFAULT_INR_BENCHMARK_RATES,
    lastFetchedAt: now,
    lastVerifiedAt: now,
    isAutomaticAvailable: true,
    outageStatus: "healthy",
  };
}

export class FxService {
  private buildHeaders(token?: string): Record<string, string> {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return headers;
  }

  async getSettings(token?: string): Promise<FxSettings> {
    try {
      const res = await fetch(`${MEDUSA_BACKEND_URL}/admin/fx-settings`, {
        headers: this.buildHeaders(token),
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.settings) return data.settings as FxSettings;
      }
    } catch (err: any) {
      console.warn("[fx-service] Failed to load remote FX settings:", err?.message);
    }
    return defaultSettings();
  }

  async saveSettings(settings: Partial<FxSettings>, token?: string): Promise<FxSettings> {
    try {
      const res = await fetch(`${MEDUSA_BACKEND_URL}/admin/fx-settings`, {
        method: "POST",
        headers: this.buildHeaders(token),
        body: JSON.stringify(settings),
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.settings) return data.settings as FxSettings;
      }
    } catch (err: any) {
      console.warn("[fx-service] Failed to save remote FX settings:", err?.message);
    }
    return { ...defaultSettings(), ...settings };
  }

  async fetchLiveRates(
    settings?: FxSettings,
    token?: string
  ): Promise<{
    rates: Record<string, number>;
    timestamp: string;
    outageStatus: "healthy" | "cached_fallback" | "unavailable";
  }> {
    const config = settings || (await this.getSettings(token));

    if (config.provider === "manual_rates") {
      return {
        rates: config.manualRates,
        timestamp: new Date().toISOString(),
        outageStatus: "healthy",
      };
    }

    try {
      let fetchedRates: Record<string, number> = {};
      if (config.provider === "open_er_api" || config.provider === "ecb") {
        const res = await fetch("https://open.er-api.com/v6/latest/INR", {
          cache: "no-store",
          headers: { Accept: "application/json" },
        });
        if (!res.ok) throw new Error(`Exchange rate provider returned HTTP ${res.status}`);
        const data = await res.json();
        if (!data.rates || typeof data.rates !== "object") {
          throw new Error("Invalid exchange rate payload format");
        }
        fetchedRates = {
          INR: 1,
          USD: Number(data.rates.USD) || DEFAULT_INR_BENCHMARK_RATES.USD,
          AED: Number(data.rates.AED) || DEFAULT_INR_BENCHMARK_RATES.AED,
          EUR: Number(data.rates.EUR) || DEFAULT_INR_BENCHMARK_RATES.EUR,
          GBP: Number(data.rates.GBP) || DEFAULT_INR_BENCHMARK_RATES.GBP,
        };
      } else {
        fetchedRates = config.manualRates;
      }

      const now = new Date().toISOString();
      await this.saveSettings(
        {
          rates: fetchedRates,
          lastFetchedAt: now,
          lastVerifiedAt: now,
          outageStatus: "healthy",
          isAutomaticAvailable: true,
        },
        token
      );

      return { rates: fetchedRates, timestamp: now, outageStatus: "healthy" };
    } catch (err: any) {
      console.warn("[fx-service] Live FX provider error, activating safe fallback:", err.message);
      const fallbackRates = config.rates || config.manualRates || DEFAULT_INR_BENCHMARK_RATES;
      await this.saveSettings({ outageStatus: "cached_fallback" }, token);
      return {
        rates: fallbackRates,
        timestamp: config.lastFetchedAt || new Date().toISOString(),
        outageStatus: "cached_fallback",
      };
    }
  }

  calculateTargetPrice(
    baseInrAmount: number,
    targetCurrency: string,
    settings: FxSettings,
    manualPrice?: number | null
  ): {
    amount: number;
    currency: string;
    isManual: boolean;
    rateUsed: number;
    rawConverted: number;
  } {
    const currency = targetCurrency.toUpperCase();

    if (currency === "INR") {
      return {
        amount: Math.round(baseInrAmount),
        currency: "INR",
        isManual: true,
        rateUsed: 1,
        rawConverted: baseInrAmount,
      };
    }

    if (manualPrice !== undefined && manualPrice !== null && !isNaN(manualPrice) && manualPrice > 0) {
      return {
        amount: Number(manualPrice),
        currency,
        isManual: true,
        rateUsed: settings.rates[currency] || 0,
        rawConverted: manualPrice,
      };
    }

    const rate = settings.rates[currency] || settings.manualRates[currency] || 0;
    if (rate <= 0) {
      return { amount: 0, currency, isManual: false, rateUsed: 0, rawConverted: 0 };
    }

    const markupMultiplier = 1 + (Number(settings.markupPercent) || 0) / 100;
    const rawConverted = baseInrAmount * rate * markupMultiplier;
    const rule = settings.roundingRules[currency] || "none";
    let finalAmount = rawConverted;

    switch (rule) {
      case "point_99":
        finalAmount = Math.max(1, Math.floor(rawConverted) + 0.99);
        break;
      case "point_95":
        finalAmount = Math.max(1, Math.floor(rawConverted) + 0.95);
        break;
      case "integer":
        finalAmount = Math.max(1, Math.round(rawConverted));
        break;
      case "none":
      default:
        finalAmount = Number(rawConverted.toFixed(2));
        break;
    }

    return { amount: finalAmount, currency, isManual: false, rateUsed: rate, rawConverted };
  }
}

export const fxService = new FxService();
