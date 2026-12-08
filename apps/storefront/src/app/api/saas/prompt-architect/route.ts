import { NextRequest, NextResponse } from "next/server";
import { THEME_PRESET_SPECS } from "@the-ecom-buddy/ui";
import type { ThemePresetId } from "@the-ecom-buddy/types";

export const dynamic = "force-dynamic";

interface NicheBlueprint {
  niche: string;
  presetId: ThemePresetId;
  defaultStorePrefix: string;
  tagline: string;
  heroHeading: string;
  heroSubheading: string;
  heroDescription: string;
  heroImage: string;
  storyHeadline: string;
  storyParagraph: string;
  products: Array<{
    title: string;
    subtitle: string;
    description: string;
    thumbnail: string;
    optionTitle: string;
    optionValues: string[];
    baseInr: number;
  }>;
}

const NICHE_CATALOG: Record<string, NicheBlueprint> = {
  jewellery: {
    niche: "Fine Jewellery & Heritage Ornaments",
    presetId: "luxe_jewel",
    defaultStorePrefix: "Aurelia Silver & Gold",
    tagline: "Handcrafted heirloom jewellery direct from artisans.",
    heroHeading: "Handcrafted Heirlooms, Ready to Wear",
    heroSubheading: "Artisan Jewellery Studio",
    heroDescription:
      "Hallmarked silver, kundan bridal sets, and modern minimal pieces crafted in small batches—shipped insured nationwide & worldwide.",
    heroImage: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=85",
    storyHeadline: "Small-batch artistry crafted for milestones.",
    storyParagraph:
      "Each piece is hand-finished by master karigars, individually quality-checked, and dispatched in protective velvet boxes.",
    products: [
      {
        title: "Handcrafted Sterling Silver Jhumka",
        subtitle: "925 Hallmarked Heirloom",
        description: "Lightweight hand-chased 925 sterling silver earrings suited for festive & daily wear.",
        thumbnail: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Finish",
        optionValues: ["Oxidised Silver", "Gold Vermeil"],
        baseInr: 2499,
      },
      {
        title: "Artisan Layered Pearl Necklace",
        subtitle: "Limited Studio Edition",
        description: "Delicate pearl and gold-washed clasp necklace crafted for modern minimalist layering.",
        thumbnail: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Length",
        optionValues: ["16 Inch", "18 Inch"],
        baseInr: 3899,
      },
    ],
  },
  bakery: {
    niche: "Artisan Bakery, Spices & Gourmet Foods",
    presetId: "harvest_market",
    defaultStorePrefix: "Hearth & Crumble Studio",
    tagline: "Small-batch gourmet bakes & artisan pantry jars.",
    heroHeading: "Fresh Small-Batch Gourmet Delights",
    heroSubheading: "Craft Kitchen & Gifting",
    heroDescription:
      "Hand-tempered dark chocolate brownies, celebration hampers, and single-origin pantry craft baked to order with express dispatch.",
    heroImage: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=85",
    storyHeadline: "Made fresh in small batches without preservatives.",
    storyParagraph:
      "Using pure couverture butter, single-estate spices, and protective insulated gift boxes delivered straight to doorsteps.",
    products: [
      {
        title: "Assorted Belgian Couverture Brownie Box",
        subtitle: "Box of 8 Artisan Squares",
        description: "Rich dark-chocolate fudge brownies packed fresh daily in recyclable gift tins.",
        thumbnail: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Box Size",
        optionValues: ["Box of 6", "Box of 12"],
        baseInr: 899,
      },
      {
        title: "Signature Artisan Gift Hamper",
        subtitle: "Seasonal Celebration Edit",
        description: "Curated tasting assortment of toasted sourdough crackers, roasted nuts, and spiced honey.",
        thumbnail: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Edition",
        optionValues: ["Classic Hamper", "Deluxe Ribbon Box"],
        baseInr: 1799,
      },
    ],
  },
  skincare: {
    niche: "Botanical Skincare & Clean Beauty",
    presetId: "pure_botanica",
    defaultStorePrefix: "Veda Botanics",
    tagline: "Cold-pressed botanical skincare & pure elixirs.",
    heroHeading: "Pure Botanical Formulations for Calm Skin",
    heroSubheading: "Clean Skincare Lab",
    heroDescription:
      "Cold-pressed plant actives, saffron radiance serums, and nourishing body elixirs bottled in small verified runs.",
    heroImage: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1200&q=85",
    storyHeadline: "Transparent ingredients bottled at peak potency.",
    storyParagraph:
      "Zero parabens, zero mineral oils—crafted for humid & arid climates alike with direct customer support.",
    products: [
      {
        title: "Kumkumadi Saffron Radiance Serum",
        subtitle: "Cold-Pressed 30ml Elixir",
        description: "Concentrated saffron & botanical oil blend restoring natural barrier luminosity.",
        thumbnail: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Volume",
        optionValues: ["30ml", "50ml"],
        baseInr: 1499,
      },
      {
        title: "Botanical Glow Body Lotion",
        subtitle: "Daily Hydration",
        description: "Featherlight plant-ceramide body lotion absorbing instantly without residue.",
        thumbnail: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Size",
        optionValues: ["200ml", "400ml"],
        baseInr: 1199,
      },
    ],
  },
  fashion: {
    niche: "Boutique Fashion & Handloom Apparel",
    presetId: "atelier_fashion",
    defaultStorePrefix: "Maison Loom Atelier",
    tagline: "Modern silhouettes & breathable artisanal weaves.",
    heroHeading: "Effortless Silhouettes From Studio to Street",
    heroSubheading: "Apparel & Handloom",
    heroDescription:
      "Small-run organic cotton, linen shirts, festive drapes, and boutique tailoring shipped directly with easy exchanges.",
    heroImage: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1200&q=85",
    storyHeadline: "Tailored textiles engineered for enduring drape.",
    storyParagraph:
      "Every garment is cut in limited studio capsules and packed plastic-free with worldwide tracked delivery.",
    products: [
      {
        title: "Organic Linen Resort Overshirt",
        subtitle: "Pre-Washed European Flax",
        description: "Breathable relaxed-fit linen shirt finished with natural mother-of-pearl buttons.",
        thumbnail: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Size",
        optionValues: ["S", "M", "L", "XL"],
        baseInr: 2899,
      },
      {
        title: "Woven Heritage Studio Tote",
        subtitle: "Everyday Carryall",
        description: "Heavyweight brushed cotton canvas carryall with reinforced bridle handles.",
        thumbnail: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Color",
        optionValues: ["Oatmeal", "Espresso"],
        baseInr: 1699,
      },
    ],
  },
  electronics: {
    niche: "Consumer Tech & Acoustic Gear",
    presetId: "volt_tech",
    defaultStorePrefix: "Volt Studio Gear",
    tagline: "Precision acoustic gear & everyday desk tech.",
    heroHeading: "Precision Sound & Minimal Desk Hardware",
    heroSubheading: "Acoustic Engineering",
    heroDescription:
      "Matte anodized wireless headphones, desk chargers, and modular accessories engineered with verified 1-year warranty.",
    heroImage: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=85",
    storyHeadline: "Clean industrial hardware free of bloat.",
    storyParagraph:
      "Tested individually prior to dispatch and backed by nationwide courier replacement guarantees.",
    products: [
      {
        title: "Studio Reference Over-Ear ANC",
        subtitle: "42-Hour Acoustic Battery",
        description: "Hybrid active noise cancellation headphones with custom dynamic clarity.",
        thumbnail: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Finish",
        optionValues: ["Graphite", "Silver"],
        baseInr: 8999,
      },
      {
        title: "Minimal Chronograph Field Watch",
        subtitle: "Sapphire Glass",
        description: "Slim bead-blasted steel timepiece designed for daily studio durability.",
        thumbnail: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Strap",
        optionValues: ["Matte Black", "Natural Tan"],
        baseInr: 4499,
      },
    ],
  },
  sneakers: {
    niche: "Sneakers, Activewear & Limited Drops",
    presetId: "aero_step",
    defaultStorePrefix: "Kinetix Drop Lab",
    tagline: "Limited footwear capsules & heavyweight streetwear.",
    heroHeading: "Engineered Footwear & Urban Drops",
    heroSubheading: "Streetwear Capsule",
    heroDescription:
      "Small-batch sneakers, heavyweight French terry hoodies, and performance street essentials built to sell out fast.",
    heroImage: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85",
    storyHeadline: "Drop culture with direct authenticity.",
    storyParagraph:
      "Verified sizing, crisp packaging, and rapid COD & multi-currency drop checkout.",
    products: [
      {
        title: "Aero Runner Knit Sneakers",
        subtitle: "Cloud-Foam Outsole",
        description: "Breathable knit upper paired with responsive shock-absorbing midsole.",
        thumbnail: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Size (UK)",
        optionValues: ["7", "8", "9", "10"],
        baseInr: 4999,
      },
      {
        title: "Studio Boxy Track Jacket",
        subtitle: "420 GSM Heavy Cotton",
        description: "Dropped-shoulder heavyweight zip hoodie built for structured layering.",
        thumbnail: "https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Size",
        optionValues: ["M", "L", "XL"],
        baseInr: 2699,
      },
    ],
  },
  home: {
    niche: "Homeware, Ceramics & Artisan Living",
    presetId: "obsidian_bento",
    defaultStorePrefix: "Kashi Home Studio",
    tagline: "Sculptural stoneware, pure copper & quiet objects.",
    heroHeading: "Tactile Objects For Slow Living Spaces",
    heroSubheading: "Home & Artisanal Living",
    heroDescription:
      "Hand-hammered copperware, matte ceramic vessels, and handcrafted tableware shipped safely in custom molded packaging.",
    heroImage: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=85",
    storyHeadline: "Objects made by hand, meant for decades.",
    storyParagraph:
      "Working directly with pottery & metalsmith clusters to ship durable home pieces worldwide.",
    products: [
      {
        title: "Hand-Hammered Pure Copper Carafe",
        subtitle: "Artisan Tableware",
        description: "Heavy-gauge pure copper carafe & tumbler sculpted traditionally by hand.",
        thumbnail: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Edition",
        optionValues: ["Carafe Only", "Carafe + 2 Tumblers"],
        baseInr: 2499,
      },
      {
        title: "Matte Stoneware Ceramic Vase",
        subtitle: "Kiln Fired Finish",
        description: "Wheel-thrown minimalist stoneware vessel in warm mineral glaze.",
        thumbnail: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Size",
        optionValues: ["Medium", "Tall"],
        baseInr: 1899,
      },
    ],
  },
  fragrance: {
    niche: "Artisan Fragrances, Attar & Essential Oils",
    presetId: "luxe_jewel",
    defaultStorePrefix: "Al-Noor Atelier",
    tagline: "Small-batch fine perfumes, pure attar & oil blends.",
    heroHeading: "Signature Scents Crafted in Pure Oils",
    heroSubheading: "Fine Fragrance House",
    heroDescription:
      "Long-wearing extrait de parfum, artisanal oud oils, and alcohol-free botanical rollers bottled fresh and shipped securely.",
    heroImage: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1200&q=85",
    storyHeadline: "Aged slowly using natural resins and absolutes.",
    storyParagraph:
      "Every flacon is hand-poured in small batches and cushioned in rigid export-grade boxes.",
    products: [
      {
        title: "Noir Sandalwood Extrait 50ml",
        subtitle: "Extrait De Parfum (30% Oil)",
        description: "Deep Mysorean sandalwood, spiced cardamom, and warm amber resin blend.",
        thumbnail: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Size",
        optionValues: ["30ml", "50ml", "100ml"],
        baseInr: 2699,
      },
      {
        title: "Travel Discovery Scent Set",
        subtitle: "4 x 10ml Roll-On",
        description: "Signature daytime citrus, oud, rose, and vetiver collection ready for travel.",
        thumbnail: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Edition",
        optionValues: ["Discovery Kit", "Gift Sleeve"],
        baseInr: 1499,
      },
    ],
  },
  lifestyle_goods: {
    niche: "Everyday Carry, Totes, Bottles & Gifting",
    presetId: "atelier_fashion",
    defaultStorePrefix: "Nomad Craft Goods",
    tagline: "Durable everyday essentials designed for daily carry.",
    heroHeading: "Minimal Carry & Everyday Utility Goods",
    heroSubheading: "Daily Utility Studio",
    heroDescription:
      "Insulated flasks, heavy organic canvas bags, archival stationery, and thoughtful corporate or personal gifts.",
    heroImage: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=85",
    storyHeadline: "Built for repeat daily use without waste.",
    storyParagraph:
      "Focused materials, custom colorways, and multi-currency international shipping out of the box.",
    products: [
      {
        title: "Studio Heavy Canvas Carryall",
        subtitle: "16oz Organic Cotton",
        description: "Reinforced stitchwork everyday tote sized cleanly for 16-inch laptops and travel.",
        thumbnail: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Color",
        optionValues: ["Sand", "Charcoal"],
        baseInr: 1599,
      },
      {
        title: "Vacuum Insulated Steel Flask",
        subtitle: "24-Hour Temp Lock",
        description: "Matte powder-coated stainless bottle built for daily commute and studio desks.",
        thumbnail: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Capacity",
        optionValues: ["600ml", "1000ml"],
        baseInr: 1299,
      },
    ],
  },
};

function detectNicheKey(text: string): keyof typeof NICHE_CATALOG {
  const t = text.toLowerCase();
  if (/perfume|attar|oud|scent|fragrance|cologne|deodorant|incense|agarbatti/.test(t)) {
    return "fragrance";
  }
  if (/jewel|gold|silver|jhumka|necklace|earring|ring|bangle|bracelet|kundan|diamond|watch|aabharan/.test(t)) {
    return "jewellery";
  }
  if (/bak|cake|brownie|cookie|chocolat|food|spice|coffee|tea|honey|pickle|achar|snack|sweet|hamper|palahar|mithai|chips/.test(t)) {
    return "bakery";
  }
  if (/skin|serum|lotion|cream|soap|hair|oil|beauty|cosmetic|ayurved|botanic|lip/.test(t)) {
    return "skincare";
  }
  if (/sneaker|shoe|footwear|gym|active|sport|hoodie|street|drop/.test(t)) {
    return "sneakers";
  }
  if (/tech|headphone|earbud|audio|electronic|gadget|speaker|keyboard|phone|laptop|charger/.test(t)) {
    return "electronics";
  }
  if (/fashion|cloth|apparel|saree|kurti|churidar|mundu|dress|linen|shirt|boutique|thrift|abaya|wear|textile|thuni/.test(t)) {
    return "fashion";
  }
  if (/bag|tote|wallet|leather|bottle|flask|gift|stationery|notebook|journal|toy|pet/.test(t)) {
    return "lifestyle_goods";
  }
  if (/ceramic|copper|vase|mug|home|decor|furniture|candle|craft|table|plant|pot/.test(t)) {
    return "home";
  }
  return "lifestyle_goods";
}

function detectCityOrOrigin(text: string): string | null {
  const cities = [
    "Kochi",
    "Calicut",
    "Kozhikode",
    "Trivandrum",
    "Thrissur",
    "Mumbai",
    "Delhi",
    "Bengaluru",
    "Bangalore",
    "Jaipur",
    "Chennai",
    "Hyderabad",
    "Pune",
    "Ahmedabad",
    "Surat",
    "Dubai",
    "London",
  ];
  const lower = text.toLowerCase();
  for (const c of cities) {
    if (lower.includes(c.toLowerCase())) return c;
  }
  return null;
}

function deriveBrandName(prompt: string, igHandle: string, fallback: string, city: string | null): string {
  const namedMatch = prompt.match(/(?:called|named|brand|store)\s+["']?([A-Za-z0-9][A-Za-z0-9 &'-]{1,30})["']?/i);
  if (namedMatch && namedMatch[1]) {
    const clean = namedMatch[1].replace(/\b(in|from|selling|for|on|with)\b.*$/i, "").trim();
    if (clean.length >= 3) return clean;
  }
  if (igHandle.trim()) {
    const cleaned = igHandle
      .replace(/^@/, "")
      .replace(/[._-]+/g, " ")
      .trim()
      .replace(/\b\w/g, (c) => c.toUpperCase());
    if (cleaned.length >= 2) return cleaned;
  }
  if (city) {
    const words = fallback.split(" ");
    return `${city} ${words.slice(1).join(" ") || words[0]}`.trim();
  }
  return fallback;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawPrompt = String(body.prompt || "").trim();
    const inlineAtMatch = rawPrompt.match(/(?:^|\s)@([a-z0-9._]{2,30})/i);
    const igHandle = String(body.instagramHandle || (inlineAtMatch ? inlineAtMatch[1] : "")).trim();
    const exportBufferPct = Math.min(100, Math.max(0, Number(body.internationalBufferPct ?? 20)));

    if (!rawPrompt || rawPrompt.length < 6) {
      return NextResponse.json(
        { error: "Describe what you sell (for example: handmade jewellery sold on Instagram)." },
        { status: 400 }
      );
    }

    const nicheKey = detectNicheKey(rawPrompt);
    const baseBlueprint = NICHE_CATALOG[nicheKey];
    const city = detectCityOrOrigin(rawPrompt);
    const storeName = deriveBrandName(rawPrompt, igHandle, baseBlueprint.defaultStorePrefix, city);
    const slug = storeName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 34);

    // Mood or explicit design family override if prompt/UI specifies dark/minimal/preferred preset
    let chosenPresetId: ThemePresetId = baseBlueprint.presetId;
    const requestedPreset = String(body.presetId || "").trim() as ThemePresetId;
    if (requestedPreset && THEME_PRESET_SPECS[requestedPreset]) {
      chosenPresetId = requestedPreset;
    } else {
      const lower = rawPrompt.toLowerCase();
      if (/dark|black|obsidian|noir/.test(lower) && chosenPresetId !== "luxe_jewel") {
        chosenPresetId = nicheKey === "electronics" ? "crescendo" : "luxe_jewel";
      } else if (/bento|minimal|clean white/.test(lower)) {
        chosenPresetId = "obsidian_bento";
      }
    }
    const lower = rawPrompt.toLowerCase();

    const spec = THEME_PRESET_SPECS[chosenPresetId] || THEME_PRESET_SPECS.velora;

    // Detect target export countries mentioned in prompt
    const targetsForeign = /dubai|uae|gulf|us|usa|america|uk|london|europe|global|worldwide|international|overseas|export/.test(lower);
    const multiplier = 1 + exportBufferPct / 100;

    // Build explicit per-country pricing for the niche products
    const customProducts = baseBlueprint.products.map((prod) => {
      const inr = prod.baseInr;
      const usd = Math.max(12, Number((inr * 0.012 * multiplier).toFixed(2)));
      const aed = Math.max(39, Math.round(inr * 0.044 * multiplier));
      const gbp = Math.max(10, Number((inr * 0.0095 * multiplier).toFixed(2)));
      const eur = Math.max(11, Number((inr * 0.011 * multiplier).toFixed(2)));

      return {
        title: prod.title,
        subtitle: prod.subtitle,
        description: prod.description,
        thumbnail: prod.thumbnail,
        optionTitle: prod.optionTitle,
        optionValues: prod.optionValues,
        prices: { inr, usd, aed, gbp, eur },
      };
    });

    const igClean = igHandle
      ? (igHandle.startsWith("http") ? igHandle : `https://instagram.com/${igHandle.replace(/^@/, "")}`)
      : undefined;

    const blueprint = {
      storeName,
      slug,
      niche: baseBlueprint.niche,
      presetId: chosenPresetId,
      presetName: spec.name,
      heroStyle: spec.heroStyle,
      exportBufferPct,
      targetsForeign,
      instagramHandle: igHandle ? `@${igHandle.replace(/^@/, "")}` : undefined,
      instagramUrl: igClean,
      tagline: city ? `${baseBlueprint.tagline} (${city})` : baseBlueprint.tagline,
      announcementText: `WELCOME TO ${storeName.toUpperCase()} • ${
        targetsForeign ? "WORLDWIDE SHIPPING • INDIA UPI & COD + MULTI-CURRENCY CHECKOUT" : "EXPRESS INDIA SHIPPING • UPI & COD AVAILABLE"
      }`,
      heroSlide: {
        heading: baseBlueprint.heroHeading,
        subheading: city ? `${city} • ${baseBlueprint.heroSubheading}` : baseBlueprint.heroSubheading,
        description: baseBlueprint.heroDescription,
        ctaLabel: "Shop Collection",
        ctaDestination: "/products",
        desktopImageUrl: baseBlueprint.heroImage,
        mobileImageUrl: baseBlueprint.heroImage,
        badge: igHandle ? `Shop @${igHandle.replace(/^@/, "")}` : "Direct Storefront",
      },
      editorialStory: {
        headline: baseBlueprint.storyHeadline,
        paragraph: baseBlueprint.storyParagraph,
      },
      colors: spec.defaultColors,
      typography: {
        displayFont: spec.displayFont,
        bodyFont: spec.bodyFont,
      },
      styling: {
        borderRadius: spec.borderRadius,
        buttonStyle: spec.buttonStyle,
        cardStyle: spec.cardStyle,
        headerStyle: spec.headerStyle,
        heroStyle: spec.heroStyle,
        productAspect: spec.productAspect,
        gridColumns: spec.gridColumns,
      },
      customProducts,
    };

    return NextResponse.json({ blueprint });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to generate storefront blueprint" },
      { status: 500 }
    );
  }
}
