import { NextRequest, NextResponse } from "next/server";
import { THEME_PRESET_SPECS } from "@the-ecom-buddy/ui";
import type { ThemePresetId } from "@the-ecom-buddy/types";

export const dynamic = "force-dynamic";

export type LuxuryMoodId =
  | "noir_gold"
  | "champagne_ivory"
  | "emerald_velvet"
  | "terracotta_loom"
  | "midnight_chrome";

interface LuxuryMoodSpec {
  id: LuxuryMoodId;
  label: string;
  subtitle: string;
  presetId: ThemePresetId;
  displayFont: "Playfair Display" | "Cinzel" | "Instrument Serif" | "Space Grotesk";
  bodyFont: "Plus Jakarta Sans" | "Inter";
  heroStyle: "editorial_fullbleed" | "split_showcase" | "botanical_arch" | "bento_fanned";
  colors: Record<string, string>;
}

const LUXURY_MOODS: Record<LuxuryMoodId, LuxuryMoodSpec> = {
  noir_gold: {
    id: "noir_gold",
    label: "Noir Royale & Gold",
    subtitle: "Jet obsidian canvas with brushed 24K brass accents",
    presetId: "luxe_jewel",
    displayFont: "Cinzel",
    bodyFont: "Plus Jakarta Sans",
    heroStyle: "editorial_fullbleed",
    colors: {
      brandPrimary: "#C5A059",
      brandPrimaryHover: "#B08A42",
      brandAccent: "#E2C385",
      brandAccentHover: "#C5A059",
      surfaceBase: "#0F0F10",
      surfaceSubtle: "#171719",
      surfaceMuted: "#232326",
      surfaceInverted: "#FAF7F2",
      textPrimary: "#FAF7F2",
      textSecondary: "#D4CFC7",
      textMuted: "#8F8B84",
      textInverted: "#111112",
      borderSubtle: "#2A2A2D",
      borderStrong: "#3F3F46",
      headerBg: "#0F0F10",
      headerText: "#FAF7F2",
      footerBg: "#09090A",
      footerText: "#C4BFB8",
    },
  },
  champagne_ivory: {
    id: "champagne_ivory",
    label: "Champagne Ivory",
    subtitle: "Warm gallery linen, cognac trim & Parisian serifs",
    presetId: "velora",
    displayFont: "Playfair Display",
    bodyFont: "Plus Jakarta Sans",
    heroStyle: "editorial_fullbleed",
    colors: {
      brandPrimary: "#9A6B42",
      brandPrimaryHover: "#805734",
      brandAccent: "#1C1917",
      brandAccentHover: "#292524",
      surfaceBase: "#FAF7F2",
      surfaceSubtle: "#F4EFE6",
      surfaceMuted: "#EAE3D5",
      surfaceInverted: "#181512",
      textPrimary: "#181512",
      textSecondary: "#5A5248",
      textMuted: "#6B6258",
      textInverted: "#FAF7F2",
      borderSubtle: "#E6DFD3",
      borderStrong: "#D1C7B7",
      headerBg: "#FAF7F2",
      headerText: "#181512",
      footerBg: "#181512",
      footerText: "#E6DFD3",
    },
  },
  emerald_velvet: {
    id: "emerald_velvet",
    label: "Emerald Velvet",
    subtitle: "Deep botanical forest paired with warm antique gold",
    presetId: "pure_botanica",
    displayFont: "Playfair Display",
    bodyFont: "Plus Jakarta Sans",
    heroStyle: "editorial_fullbleed",
    colors: {
      brandPrimary: "#0F5132",
      brandPrimaryHover: "#0B3B24",
      brandAccent: "#C5A059",
      brandAccentHover: "#A8833E",
      surfaceBase: "#F8FAF8",
      surfaceSubtle: "#EFF4F0",
      surfaceMuted: "#DCE7DF",
      surfaceInverted: "#092618",
      textPrimary: "#0F2418",
      textSecondary: "#455C4D",
      textMuted: "#4E6856",
      textInverted: "#F8FAF8",
      borderSubtle: "#DCE5DE",
      borderStrong: "#BDCEC1",
      headerBg: "#F8FAF8",
      headerText: "#0F2418",
      footerBg: "#092618",
      footerText: "#DCE5DE",
    },
  },
  terracotta_loom: {
    id: "terracotta_loom",
    label: "Terracotta Atelier",
    subtitle: "Earthy sandstone silk & handloom warmth",
    presetId: "atelier_fashion",
    displayFont: "Instrument Serif",
    bodyFont: "Plus Jakarta Sans",
    heroStyle: "editorial_fullbleed",
    colors: {
      brandPrimary: "#9E472A",
      brandPrimaryHover: "#7F361F",
      brandAccent: "#1F1B18",
      brandAccentHover: "#332D28",
      surfaceBase: "#FCF9F5",
      surfaceSubtle: "#F5EEE6",
      surfaceMuted: "#EAE0D5",
      surfaceInverted: "#1F1B18",
      textPrimary: "#1F1B18",
      textSecondary: "#61564D",
      textMuted: "#6B6056",
      textInverted: "#FCF9F5",
      borderSubtle: "#EAE0D5",
      borderStrong: "#D6C7B8",
      headerBg: "#FCF9F5",
      headerText: "#1F1B18",
      footerBg: "#1A1614",
      footerText: "#E6DDD3",
    },
  },
  midnight_chrome: {
    id: "midnight_chrome",
    label: "Midnight Studio",
    subtitle: "Stark architectural minimalism with razor-sharp contrast",
    presetId: "volt_tech",
    displayFont: "Space Grotesk",
    bodyFont: "Inter",
    heroStyle: "split_showcase",
    colors: {
      brandPrimary: "#111112",
      brandPrimaryHover: "#27272A",
      brandAccent: "#0066FF",
      brandAccentHover: "#0052CC",
      surfaceBase: "#FFFFFF",
      surfaceSubtle: "#F6F7F9",
      surfaceMuted: "#EBEDF0",
      surfaceInverted: "#09090B",
      textPrimary: "#09090B",
      textSecondary: "#52525B",
      textMuted: "#5E5E68",
      textInverted: "#FFFFFF",
      borderSubtle: "#E4E4E7",
      borderStrong: "#D4D4D8",
      headerBg: "#FFFFFF",
      headerText: "#09090B",
      footerBg: "#09090B",
      footerText: "#E4E4E7",
    },
  },
};

interface NicheBlueprint {
  niche: string;
  defaultMood: LuxuryMoodId;
  presetId: ThemePresetId;
  defaultStorePrefix: string;
  tagline: string;
  heroHeading: string;
  heroSubheading: string;
  heroDescription: string;
  heroImage: string;
  secondaryImage: string;
  promoHeadline: string;
  promoCode: string;
  storyHeadline: string;
  storyParagraph: string;
  splitLeftTitle: string;
  splitRightTitle: string;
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
    defaultMood: "noir_gold",
    presetId: "luxe_jewel",
    defaultStorePrefix: "Aurelia Fine House",
    tagline: "Heirloom 925 silver & bridal kundan crafted by master karigars.",
    heroHeading: "Sculpted Gold & Silver Heirlooms",
    heroSubheading: "ATELIER FINE JEWELLERY",
    heroDescription:
      "Hallmarked 925 sterling silver, heritage temple drops, and bespoke bridal sets shipped in insured velvet cases worldwide.",
    heroImage: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1400&q=85",
    secondaryImage: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1200&q=85",
    promoHeadline: "The Bridal & Festive Trousseau Edit",
    promoCode: "TROUSSEAU10",
    storyHeadline: "Hand-chased by third-generation master goldsmiths.",
    storyParagraph:
      "Each ornament passes through twelve hand-finishing stages—cast in certified hallmarked metal, cushioned in rigid display boxes, and dispatched insured.",
    splitLeftTitle: "Bridal Kundan & Drops",
    splitRightTitle: "Everyday 925 Silver",
    products: [
      {
        title: "925 Filigree Heirloom Jhumka",
        subtitle: "Hallmarked Hand-Chased Silver",
        description: "Featherlight temple jhumkas set with baroque pearl droplets and antique gold wash.",
        thumbnail: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Finish",
        optionValues: ["Oxidised Silver", "24K Gold Vermeil"],
        baseInr: 2499,
      },
      {
        title: "Noor Layered Baroque Pearl Necklace",
        subtitle: "Reserve Capsule",
        description: "Lustrous freshwater pearls anchored with a hand-engraved clasp for evening wear.",
        thumbnail: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Length",
        optionValues: ["16 Inch", "18 Inch"],
        baseInr: 3899,
      },
      {
        title: "Sovereign Kundan Statement Cuff",
        subtitle: "Hand-Set Polki Glass",
        description: "Openwork adjustable wrist cuff paired with velvet presentation case.",
        thumbnail: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Size",
        optionValues: ["2.4", "2.6", "2.8"],
        baseInr: 4499,
      },
      {
        title: "Celeste Solitaire Stack Rings",
        subtitle: "Set of Two Bands",
        description: "Mirror-polished stacking rings designed for timeless daily elegance.",
        thumbnail: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Ring Size",
        optionValues: ["US 6", "US 7", "US 8"],
        baseInr: 1899,
      },
    ],
  },
  bakery: {
    niche: "Artisan Confectionery & Gourmet Pantry",
    defaultMood: "terracotta_loom",
    presetId: "harvest_market",
    defaultStorePrefix: "Maison Cacao & Crumb",
    tagline: "Small-batch couverture bakes & luxury celebration hampers.",
    heroHeading: "Small-Batch Gourmet Bakes & Hampers",
    heroSubheading: "ARTISAN PASTRY ATELIER",
    heroDescription:
      "70% Belgian dark chocolate fondants, single-origin spice bakes, and rigid satin-ribbon gifting crafted fresh to order.",
    heroImage: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1400&q=85",
    secondaryImage: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=85",
    promoHeadline: "Reserve Celebration Gift Boxes",
    promoCode: "SWEET10",
    storyHeadline: "Baked fresh each dawn using pure estate butter.",
    storyParagraph:
      "Zero preservatives or palm substitutes. Tempered in marble kitchens and couriered in temperature-safe celebration boxes.",
    splitLeftTitle: "Couverture Brownie Tins",
    splitRightTitle: "Festive Ribbon Hampers",
    products: [
      {
        title: "70% Couverture Fudge Brownie Tin",
        subtitle: "8 Hand-Cut Squares",
        description: "Dense Valrhona-grade chocolate fudge squares dusted with sea-salt flakes.",
        thumbnail: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Box Size",
        optionValues: ["Tin of 8", "Grand Tin of 16"],
        baseInr: 999,
      },
      {
        title: "Grand Heritage Gifting Hamper",
        subtitle: "Satin Keepsake Chest",
        description: "Includes spiced pralines, roasted pistachio florentines, and estate coffee roast.",
        thumbnail: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Edition",
        optionValues: ["Signature Box", "Reserve Hamper"],
        baseInr: 2199,
      },
      {
        title: "Salted Hazelnut Praline Tartlets",
        subtitle: "Box of 6 Tartlets",
        description: "Crisp almond shortcrust filled with house-roasted hazelnut gianduja.",
        thumbnail: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Pack",
        optionValues: ["Box of 6", "Box of 12"],
        baseInr: 1299,
      },
      {
        title: "Malabar Vanilla Bean Butter Cookies",
        subtitle: "350g Keepsake Tin",
        description: "Melt-in-mouth French sablés infused with whole Kerala vanilla pods.",
        thumbnail: "https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Weight",
        optionValues: ["350g Tin", "700g Duo"],
        baseInr: 849,
      },
    ],
  },
  skincare: {
    niche: "Botanical Skincare & Clean Apothecary",
    defaultMood: "emerald_velvet",
    presetId: "pure_botanica",
    defaultStorePrefix: "Veda Botanics House",
    tagline: "Cold-pressed saffron elixirs & clinical-grade Ayurvedic skincare.",
    heroHeading: "Rare Botanical Elixirs For Luminous Skin",
    heroSubheading: "APOTHECARY & CLEAN LAB",
    heroDescription:
      "Wildcrafted Kashmiri saffron, cold-pressed moringa lipids, and steam-distilled hydrosols bottled in violet UV glass.",
    heroImage: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1400&q=85",
    secondaryImage: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1200&q=85",
    promoHeadline: "Inaugural Glow Ritual Privilege",
    promoCode: "GLOW15",
    storyHeadline: "Small-batch extraction crafted at slow cellar speeds.",
    storyParagraph:
      "Formulated free of mineral oils, PEGs, or synthetic dyes so high-potency plant actives penetrate naturally across humid and arid climates.",
    splitLeftTitle: "Saffron Radiance Elixirs",
    splitRightTitle: "Barrier Repair Crèmes",
    products: [
      {
        title: "Kumkumadi Saffron Radiance Serum",
        subtitle: "Cold-Pressed 30ml Elixir",
        description: "Concentrated Pampore saffron, vetiver, and sweet almond serum restoring skin luminosity.",
        thumbnail: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Volume",
        optionValues: ["30ml", "50ml"],
        baseInr: 1499,
      },
      {
        title: "Botanical Glow Body Lotion",
        subtitle: "Ceramide & Shea Milk",
        description: "Velvety plant-ceramide body emulsion locking hydration for 48 hours.",
        thumbnail: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Size",
        optionValues: ["200ml", "400ml"],
        baseInr: 1199,
      },
      {
        title: "Steam-Distilled Kannauj Rose Mist",
        subtitle: "Pure Floral Hydrosol",
        description: "First-distillation damask rose toner to refresh and tighten pores.",
        thumbnail: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Volume",
        optionValues: ["100ml", "200ml"],
        baseInr: 899,
      },
      {
        title: "Overnight Bakuchiol Recovery Oil",
        subtitle: "Plant Retinol Complex",
        description: "Gentle cold-pressed babchi seed elixir refining skin texture overnight.",
        thumbnail: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Volume",
        optionValues: ["30ml Dropper"],
        baseInr: 1699,
      },
    ],
  },
  fashion: {
    niche: "Boutique Fashion, Sarees & Handloom Couture",
    defaultMood: "champagne_ivory",
    presetId: "velora",
    defaultStorePrefix: "Maison Loom Atelier",
    tagline: "Timeless drapes, hand-loomed textiles & resort tailoring.",
    heroHeading: "Architecture in Thread & Silk Drape",
    heroSubheading: "COUTURE ATELIER EDITION",
    heroDescription:
      "Small-batch organza sarees, breathable European flax linens, and festive bridal capsules tailored with direct worldwide express shipping.",
    heroImage: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=85",
    secondaryImage: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1200&q=85",
    promoHeadline: "Private Atelier Capsule — Season One",
    promoCode: "ATELIER10",
    storyHeadline: "Tailored silhouettes woven to endure beyond trends.",
    storyParagraph:
      "Working hand-in-hand with master weavers to finish every hem cleanly, packed plastic-free in breathable muslin garment covers.",
    splitLeftTitle: "Handloom & Festive",
    splitRightTitle: "Relaxed Linen Tailoring",
    products: [
      {
        title: "Organic Linen Resort Overshirt",
        subtitle: "Pre-Washed European Flax",
        description: "Relaxed architectural linen overshirt with genuine mother-of-pearl buttons.",
        thumbnail: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Size",
        optionValues: ["S", "M", "L", "XL"],
        baseInr: 2899,
      },
      {
        title: "Heirloom Mulberry Silk Drape",
        subtitle: "Hand-Finished Gold Zari",
        description: "Pure mulberry silk textile woven in limited seasonal dye lots.",
        thumbnail: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Edition",
        optionValues: ["Ivory Zari", "Midnight Emerald"],
        baseInr: 6499,
      },
      {
        title: "Tailored Raw Silk Co-ord Set",
        subtitle: "2-Piece Evening Edit",
        description: "Structured collar tunic and pleated wide trousers crafted in soft slub silk.",
        thumbnail: "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Size",
        optionValues: ["XS", "S", "M", "L"],
        baseInr: 4299,
      },
      {
        title: "Woven Heritage Studio Tote",
        subtitle: "Everyday Carryall",
        description: "18oz brushed cotton canvas carryall with bridle stitching.",
        thumbnail: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Shade",
        optionValues: ["Ecru Oat", "Espresso"],
        baseInr: 1899,
      },
    ],
  },
  electronics: {
    niche: "Luxury Acoustics & Minimal Tech Hardware",
    defaultMood: "midnight_chrome",
    presetId: "volt_tech",
    defaultStorePrefix: "Volt Studio Gear",
    tagline: "Reference acoustic gear & bead-blasted everyday objects.",
    heroHeading: "Precision Sound in Anodized Aluminum",
    heroSubheading: "ACOUSTIC STUDIO LAB",
    heroDescription:
      "Planar magnetic acoustics, sapphire field timepieces, and monolithic desk objects crafted free of plastic clutter.",
    heroImage: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1400&q=85",
    secondaryImage: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=85",
    promoHeadline: "Studio Founders Release Edition",
    promoCode: "STUDIO10",
    storyHeadline: "Industrial hardware stripped back to essential form.",
    storyParagraph:
      "Every acoustic driver and CNC enclosure passes individual lab bench calibration prior to velvet-lined dispatch.",
    splitLeftTitle: "Reference Headphones",
    splitRightTitle: "Monolith Timepieces",
    products: [
      {
        title: "Studio Reference Over-Ear ANC",
        subtitle: "42-Hour Planar Battery",
        description: "Hybrid active noise cancellation framed in CNC brushed aluminum.",
        thumbnail: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Finish",
        optionValues: ["Obsidian", "Silver"],
        baseInr: 8999,
      },
      {
        title: "Minimal Chronograph Field Watch",
        subtitle: "Domed Sapphire Crystal",
        description: "Bead-blasted 316L steel chronograph on Italian calfskin strap.",
        thumbnail: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Strap",
        optionValues: ["Matte Black", "Saddle Tan"],
        baseInr: 5499,
      },
      {
        title: "Anodized MagSafe Desk Dock",
        subtitle: "Weighted Brass Base",
        description: "CNC-milled dual wireless fast charging pedestal for desk & bedside.",
        thumbnail: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Color",
        optionValues: ["Graphite", "Titanium"],
        baseInr: 2999,
      },
      {
        title: "Monolith Hi-Res DAC Amplifier",
        subtitle: "32-Bit Balanced Audio",
        description: "Pocket-sized balanced headphone preamp engineered for lossless clarity.",
        thumbnail: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Cable",
        optionValues: ["USB-C", "Lightning + C"],
        baseInr: 3999,
      },
    ],
  },
  sneakers: {
    niche: "Limited Streetwear & Engineered Footwear",
    defaultMood: "midnight_chrome",
    presetId: "aero_step",
    defaultStorePrefix: "Kinetix Drop Lab",
    tagline: "Small-run sneakers & 480 GSM heavyweight streetwear.",
    heroHeading: "Limited Drops. Zero Middleman Markup.",
    heroSubheading: "STREETWEAR & FOOTWEAR LAB",
    heroDescription:
      "Numbered sneaker releases, dropped-shoulder French terry capsules, and rapid COD & multi-currency drop checkout.",
    heroImage: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1400&q=85",
    secondaryImage: "https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=1200&q=85",
    promoHeadline: "Drop 04 — Members Early Reserve",
    promoCode: "DROP10",
    storyHeadline: "Independent drop culture owned straight from the studio.",
    storyParagraph:
      "Direct quality control, numbered shoeboxes, and express pan-India & Gulf courier fulfillment.",
    splitLeftTitle: "Footwear Archives",
    splitRightTitle: "480 GSM Heavyweight",
    products: [
      {
        title: "Aero Runner Knit Sneakers",
        subtitle: "Cloud-Foam Carbon Plate",
        description: "Lightweight engineered knit upper atop dual-density rebound sole.",
        thumbnail: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Size (UK)",
        optionValues: ["7", "8", "9", "10"],
        baseInr: 4999,
      },
      {
        title: "Studio Boxy Heavyweight Hoodie",
        subtitle: "480 GSM Loopback Terry",
        description: "Acid-washed boxy silhouette cut in dense combed organic cotton.",
        thumbnail: "https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Size",
        optionValues: ["M", "L", "XL"],
        baseInr: 2999,
      },
      {
        title: "Monochrome Court Low Sneaker",
        subtitle: "Full-Grain Calfskin",
        description: "Hand-stitched court silhouette with waxed cotton laces.",
        thumbnail: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Size (UK)",
        optionValues: ["7", "8", "9", "10"],
        baseInr: 5699,
      },
      {
        title: "Utility Ripstop Cargo Trousers",
        subtitle: "Tapered Adjustable Hem",
        description: "Breathable Japanese-weave cotton ripstop cargos.",
        thumbnail: "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Waist",
        optionValues: ["30", "32", "34"],
        baseInr: 2699,
      },
    ],
  },
  home: {
    niche: "Architectural Homeware & Sculptural Craft",
    defaultMood: "champagne_ivory",
    presetId: "obsidian_bento",
    defaultStorePrefix: "Kashi Living Studio",
    tagline: "Sculptural stoneware, pure copper & quiet interior objects.",
    heroHeading: "Quiet Architectural Objects For Living",
    heroSubheading: "HOME & OBJECTS STUDIO",
    heroDescription:
      "Hand-hammered copperware, kiln-fired ceramic vessels, and soy apothecary candles cushioned safely for worldwide delivery.",
    heroImage: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1400&q=85",
    secondaryImage: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=85",
    promoHeadline: "The Autumn Living Edit — Private Offering",
    promoCode: "LIVING10",
    storyHeadline: "Honest materials thrown, hammered, and finished by hand.",
    storyParagraph:
      "Direct collaborations with independent craftspeople uniting generational techniques with calm architectural geometry.",
    splitLeftTitle: "Heirloom Metalware",
    splitRightTitle: "Wheel-Thrown Stoneware",
    products: [
      {
        title: "Hand-Hammered Pure Copper Carafe",
        subtitle: "Artisan Tableware",
        description: "Heavy-gauge pure copper carafe sculpted without seam welds.",
        thumbnail: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Set",
        optionValues: ["Carafe Only", "Carafe + 2 Tumblers"],
        baseInr: 2499,
      },
      {
        title: "Matte Stoneware Ceramic Vase",
        subtitle: "Mineral Glaze Finish",
        description: "High-fired wheel-thrown vessel in chalk-travertine texture.",
        thumbnail: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Height",
        optionValues: ["Medium 8\"", "Tall 12\""],
        baseInr: 1899,
      },
      {
        title: "Hand-Carved Teak Serving Platter",
        subtitle: "Seasoned Nilambur Teak",
        description: "Solid FSC-certified wood centerpiece finished in cold-pressed beeswax.",
        thumbnail: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Diameter",
        optionValues: ["12 Inch", "16 Inch"],
        baseInr: 2199,
      },
      {
        title: "Amber Glass Sandalwood Candle",
        subtitle: "60-Hour Soy & Beeswax",
        description: "Clean-burning botanical fragrance poured in thick apothecary amber glass.",
        thumbnail: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Size",
        optionValues: ["220g Vessel", "400g Double Wick"],
        baseInr: 1399,
      },
    ],
  },
  fragrance: {
    niche: "Artisan Fragrances, Oud Attar & Perfumery",
    defaultMood: "noir_gold",
    presetId: "luxe_jewel",
    defaultStorePrefix: "Al-Noor Parfums",
    tagline: "Concentrated oud oils & high-oil extrait de parfum.",
    heroHeading: "Signatures Bottled in Pure Aged Oils",
    heroSubheading: "HAUTE PARFUMERIE",
    heroDescription:
      "30% oil extrait de parfum, wild-harvested Mysore sandalwood, and crystal attar flacons aged in dark cellars.",
    heroImage: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1400&q=85",
    secondaryImage: "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=1200&q=85",
    promoHeadline: "Collector Discovery Box Privilege",
    promoCode: "OUD10",
    storyHeadline: "Aged slowly using rare resins, spices, and pure botanicals.",
    storyParagraph:
      "Macerated for twelve weeks free of harsh synthetic fillers and packaged in cushioned velvet rigid boxes.",
    splitLeftTitle: "Extrait De Parfum",
    splitRightTitle: "Pure Crystal Attars",
    products: [
      {
        title: "Noir Sandalwood Extrait Perfume",
        subtitle: "30% Pure Oil Concentration",
        description: "Rich Mysore sandalwood, roasted cardamom, and velvet amber base.",
        thumbnail: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Volume",
        optionValues: ["30ml", "50ml", "100ml"],
        baseInr: 2699,
      },
      {
        title: "Royal Oud & Rose Parfum Reserve",
        subtitle: "Collector Crystal Flacon",
        description: "Smoky aged oud wood balanced with dawn-picked Taif rose petals.",
        thumbnail: "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Volume",
        optionValues: ["50ml", "100ml"],
        baseInr: 3499,
      },
      {
        title: "Travel Discovery Scent Set",
        subtitle: "4 x 10ml Atomizer Wardrobe",
        description: "Includes Oud Noir, Amber Vanilla, Citrus Vetiver, and Ivory Musk.",
        thumbnail: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Edition",
        optionValues: ["Discovery Set", "Leather Case Edition"],
        baseInr: 1499,
      },
      {
        title: "White Amber Alcohol-Free Attar",
        subtitle: "12ml Glass Dipper Oil",
        description: "Skin-warming clean white musk and vanilla resin oil.",
        thumbnail: "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Size",
        optionValues: ["12ml", "24ml"],
        baseInr: 1799,
      },
    ],
  },
  lifestyle_goods: {
    niche: "Luxury Travel, Leather Carry & Gifting",
    defaultMood: "champagne_ivory",
    presetId: "atelier_fashion",
    defaultStorePrefix: "Nomad Atelier Goods",
    tagline: "Heirloom canvas carryalls, leather & architectural utility.",
    heroHeading: "Quiet Carry Engineered For Global Travel",
    heroSubheading: "CARRY & OBJECTS",
    heroDescription:
      "Full-grain vegetable-tanned accessories, 18oz organic canvas totes, and precision everyday essentials.",
    heroImage: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1400&q=85",
    secondaryImage: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=85",
    promoHeadline: "Inaugural Executive Carry Set",
    promoCode: "CARRY10",
    storyHeadline: "Built to develop patina over years of daily journeys.",
    storyParagraph:
      "Solid brass fittings, saddle stitchwork, and complimentary monogrammed gifting worldwide.",
    splitLeftTitle: "Weekender & Totes",
    splitRightTitle: "Desk & Drinkware",
    products: [
      {
        title: "Studio Heavy Canvas Carryall",
        subtitle: "18oz Organic Cotton",
        description: "Structured laptop tote reinforced with full-grain bridle leather straps.",
        thumbnail: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Color",
        optionValues: ["Sand", "Espresso"],
        baseInr: 1899,
      },
      {
        title: "Vacuum Insulated Steel Flask",
        subtitle: "24-Hour Temp Lock",
        description: "Matte powder-coated stainless silhouette built for travel desks.",
        thumbnail: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Capacity",
        optionValues: ["600ml", "1000ml"],
        baseInr: 1299,
      },
      {
        title: "Full-Grain Passport Folio",
        subtitle: "RFID Lining + Brass Pen Loop",
        description: "Hand-burnished travel wallet holding two passports and boarding cards.",
        thumbnail: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Shade",
        optionValues: ["Cognac", "Obsidian"],
        baseInr: 1699,
      },
      {
        title: "Architect Hardcover Sketch Journal",
        subtitle: "220 GSM Fountain Paper",
        description: "Lay-flat stitched notebook bound in textured Belgian buckram.",
        thumbnail: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1000&q=85",
        optionTitle: "Pages",
        optionValues: ["Plain", "Dot Grid"],
        baseInr: 899,
      },
    ],
  },
};

function detectNicheKey(text: string): keyof typeof NICHE_CATALOG {
  const t = text.toLowerCase();
  if (/perfume|attar|oud|scent|fragrance|cologne|deodorant|incense|agarbatti|parfum/.test(t)) {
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
  if (/fashion|cloth|apparel|saree|kurti|churidar|mundu|dress|linen|shirt|boutique|thrift|abaya|wear|textile|thuni|bridal|lehenga/.test(t)) {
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
    "Kochi", "Calicut", "Kozhikode", "Trivandrum", "Thrissur", "Wayanad",
    "Mumbai", "Delhi", "Bengaluru", "Bangalore", "Jaipur", "Chennai",
    "Hyderabad", "Pune", "Ahmedabad", "Surat", "Dubai", "London",
  ];
  const lower = text.toLowerCase();
  for (const c of cities) {
    if (lower.includes(c.toLowerCase())) return c;
  }
  return null;
}

function detectMoodId(text: string, fallback: LuxuryMoodId): LuxuryMoodId {
  const t = text.toLowerCase();
  if (/noir|black.?gold|bridal luxury|dark luxury|emerald dark/.test(t)) return "noir_gold";
  if (/emerald|botanical|green|ayurved|kerala/.test(t)) return "emerald_velvet";
  if (/terracotta|earth|warm|clay|organic|bake|spice/.test(t)) return "terracotta_loom";
  if (/midnight|chrome|tech|minimal monochrome|sneaker/.test(t)) return "midnight_chrome";
  if (/champagne|ivory|minimal|clean white|atelier|editorial|saree/.test(t)) return "champagne_ivory";
  return fallback;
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

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawPrompt = String(body.prompt || body.currentBlueprint?.tagline || "").trim();
    const refineInstruction = String(body.refineInstruction || "").trim();
    const currentBlueprint = body.currentBlueprint || null;
    const inlineAtMatch = rawPrompt.match(/(?:^|\s)@([a-z0-9._]{2,30})/i);
    const igHandle = String(body.instagramHandle || (inlineAtMatch ? inlineAtMatch[1] : "")).trim();
    const exportBufferPct = Math.min(100, Math.max(0, Number(body.internationalBufferPct ?? 20)));
    const importedProducts = Array.isArray(body.importedProducts) ? body.importedProducts : null;

    if (!refineInstruction && (!rawPrompt || rawPrompt.length < 4) && !importedProducts) {
      return NextResponse.json(
        { error: "Describe what you sell (for example: handmade jewellery sold on Instagram)." },
        { status: 400 }
      );
    }

    const combinedText = `${rawPrompt} ${refineInstruction}`.trim();
    const nicheKey = detectNicheKey(combinedText);
    const baseBlueprint = NICHE_CATALOG[nicheKey];
    const city = detectCityOrOrigin(combinedText);

    // 1. Optional Generative AI Structured JSON Call (Gemini or OpenAI)
    let aiMode: "llm_gemini" | "llm_openai" | "deterministic_studio" = "deterministic_studio";
    let llmDraft: Record<string, any> | null = null;
    const allowedPresets = Object.keys(THEME_PRESET_SPECS) as ThemePresetId[];

    const llmSystemPrompt = [
      "You are an ultra-luxury D2C editorial brand director & store architect.",
      "Output ONLY valid JSON matching keys:",
      "{ storeName, niche, luxuryMood, presetId, brandPrimaryHex, tagline, announcementText, heroHeading, heroSubheading, heroDescription, storyHeadline, storyParagraph, promoHeadline, promoCode, splitLeftTitle, splitRightTitle, products: [{ title, subtitle, description, optionTitle, optionValues, baseInr }] }",
      `Allowed luxuryMood values: ${Object.keys(LUXURY_MOODS).join(", ")}.`,
      `Allowed presetId values: ${allowedPresets.join(", ")}.`,
      "Write elevated editorial copy—short, refined, tactile, zero AI clichés. Generate 4 products tailored to the prompt.",
      "Never mention competitor platform names like Shopify or WooCommerce.",
    ].join(" ");

    const llmUserPrompt = currentBlueprint && refineInstruction
      ? `Current blueprint JSON: ${JSON.stringify({ ...currentBlueprint, customProducts: currentBlueprint.customProducts?.slice(0, 6) })}. User vibe request: "${refineInstruction}". Update smoothly.`
      : `Merchant description: "${rawPrompt}". Instagram handle: "${igHandle || "none"}". Craft an editorial luxury brand & storefront.`;

    const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
    const openaiKey = (process.env.OPENAI_API_KEY || "").trim();

    if (geminiKey && !importedProducts?.length) {
      const geminiModels = [
        "gemini-3.5-flash-lite",
        "gemini-flash-lite-latest",
        "gemini-3.1-flash-lite",
        "gemini-3.5-flash-lite",
      ];
      for (let i = 0; i < geminiModels.length; i++) {
        const modelName = geminiModels[i];
        try {
          if (i > 0) await new Promise((r) => setTimeout(r, 350));
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(geminiKey)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              signal: AbortSignal.timeout(i < 2 ? 7500 : 6000),
              body: JSON.stringify({
                contents: [{ parts: [{ text: `${llmSystemPrompt}\n\n${llmUserPrompt}` }] }],
                generationConfig: { responseMimeType: "application/json", temperature: 0.6 },
              }),
            }
          );
          if (res.ok) {
            const j: any = await res.json();
            const parts: any[] = j?.candidates?.[0]?.content?.parts || [];
            const rawTxt = (parts.find((p) => !p?.thought && typeof p?.text === "string") || parts[parts.length - 1])?.text;
            if (rawTxt) {
              const cleanedJson = String(rawTxt)
                .trim()
                .replace(/^```json\s*/i, "")
                .replace(/```$/i, "")
                .trim();
              llmDraft = JSON.parse(cleanedJson);
              aiMode = "llm_gemini";
              break;
            }
          }
        } catch {
          // Try next Gemini model or cleanly fall back to deterministic_studio
        }
      }
    }

    if (!llmDraft && openaiKey && !importedProducts?.length) {
      try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openaiKey}`,
          },
          signal: AbortSignal.timeout(7000),
          body: JSON.stringify({
            model: "gpt-4o-mini",
            response_format: { type: "json_object" },
            temperature: 0.6,
            messages: [
              { role: "system", content: llmSystemPrompt },
              { role: "user", content: llmUserPrompt },
            ],
          }),
        });
        if (res.ok) {
          const j: any = await res.json();
          const txt = j?.choices?.[0]?.message?.content;
          if (txt) {
            llmDraft = JSON.parse(txt);
            aiMode = "llm_openai";
          }
        }
      } catch {
        // Clean fallback
      }
    }

    // 2. Deterministic Luxury Vibe + Conversational Rule Engine
    const renameMatch = refineInstruction.match(/(?:rename|call it|name it)\s+(?:store\s+)?(?:to\s+)?["']?([A-Za-z0-9 &'-]{2,34})["']?/i);
    const storeName =
      String(body.storeNameOverride || "").trim() ||
      (renameMatch && renameMatch[1] ? renameMatch[1].trim() : null) ||
      (llmDraft?.storeName && String(llmDraft.storeName).trim()) ||
      deriveBrandName(
        currentBlueprint?.storeName && refineInstruction ? `store ${currentBlueprint.storeName}` : rawPrompt,
        igHandle || currentBlueprint?.instagramHandle || "",
        baseBlueprint.defaultStorePrefix,
        city
      );
    const slug = storeName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 34);

    const requestedMood = String(body.luxuryMood || llmDraft?.luxuryMood || "").trim() as LuxuryMoodId;
    const chosenMoodId: LuxuryMoodId = LUXURY_MOODS[requestedMood]
      ? requestedMood
      : detectMoodId(refineInstruction || rawPrompt, currentBlueprint?.luxuryMood || baseBlueprint.defaultMood);

    const moodSpec = LUXURY_MOODS[chosenMoodId] || LUXURY_MOODS.champagne_ivory;
    let chosenPresetId: ThemePresetId =
      (String(body.presetId || "").trim() as ThemePresetId) ||
      (refineInstruction ? moodSpec.presetId : undefined) ||
      (llmDraft?.presetId && THEME_PRESET_SPECS[llmDraft.presetId as ThemePresetId] ? (llmDraft.presetId as ThemePresetId) : undefined) ||
      (currentBlueprint?.presetId as ThemePresetId) ||
      moodSpec.presetId ||
      baseBlueprint.presetId;

    if (!THEME_PRESET_SPECS[chosenPresetId]) {
      chosenPresetId = moodSpec.presetId;
    }

    const spec = THEME_PRESET_SPECS[chosenPresetId] || THEME_PRESET_SPECS.velora;
    const customColors: Record<string, string> = {
      ...(spec.defaultColors || {}),
      ...moodSpec.colors,
    };
    const refLower = refineInstruction.toLowerCase();

    if (llmDraft?.brandPrimaryHex && /^#[0-9a-f]{6}$/i.test(String(llmDraft.brandPrimaryHex))) {
      customColors.brandPrimary = String(llmDraft.brandPrimaryHex);
    }
    if (/emerald|green/.test(refLower)) {
      Object.assign(customColors, LUXURY_MOODS.emerald_velvet.colors);
    } else if (/noir|black.?gold|dark royal/.test(refLower)) {
      Object.assign(customColors, LUXURY_MOODS.noir_gold.colors);
    } else if (/ivory|champagne|minimal white|cream/.test(refLower)) {
      Object.assign(customColors, LUXURY_MOODS.champagne_ivory.colors);
    } else if (/terracotta|warm|clay/.test(refLower)) {
      Object.assign(customColors, LUXURY_MOODS.terracotta_loom.colors);
    } else if (/gold|amber|bronze/.test(refLower)) {
      customColors.brandPrimary = "#C5A059";
      customColors.brandAccent = "#9A6B42";
    } else if (/royal blue|sapphire|navy/.test(refLower)) {
      customColors.brandPrimary = "#1E3A8A";
      customColors.brandAccent = "#3B82F6";
    }

    // Typography Vibe Switching
    const typography = {
      displayFont:
        /modern|minimal|clean sans|geometric/.test(refLower)
          ? "Space Grotesk"
          : /imperial|royal|cinzel|bridal/.test(refLower)
          ? "Cinzel"
          : /serif|editorial|luxury|magazine/.test(refLower)
          ? "Playfair Display"
          : moodSpec.displayFont,
      bodyFont: moodSpec.bodyFont,
    };

    // Section Toggles from User Request or Chat Command
    const sectionToggles: Record<string, boolean> = {
      announcement: true,
      trust_benefits: true,
      split_promo_grid: true,
      featured_products: true,
      promotional_banner: true,
      editorial_story: true,
      testimonials_row: true,
      faq_accordion: true,
      newsletter: true,
      ...(currentBlueprint?.sectionToggles || {}),
      ...(body.sectionToggles || {}),
    };

    if (/hide\s+review|remove\s+review|no\s+review|hide\s+testimonial/.test(refLower)) sectionToggles.testimonials_row = false;
    if (/show\s+review|add\s+review|show\s+testimonial/.test(refLower)) sectionToggles.testimonials_row = true;
    if (/hide\s+split|hide\s+capsule|remove\s+split/.test(refLower)) sectionToggles.split_promo_grid = false;
    if (/show\s+split|add\s+split/.test(refLower)) sectionToggles.split_promo_grid = true;
    if (/hide\s+story|remove\s+story/.test(refLower)) sectionToggles.editorial_story = false;
    if (/show\s+story|add\s+story/.test(refLower)) sectionToggles.editorial_story = true;
    if (/hide\s+faq|remove\s+faq/.test(refLower)) sectionToggles.faq_accordion = false;
    if (/show\s+faq|add\s+faq/.test(refLower)) sectionToggles.faq_accordion = true;
    if (/hide\s+banner|remove\s+banner/.test(refLower)) sectionToggles.promotional_banner = false;
    if (/show\s+banner|add\s+banner|festive|offer|discount/.test(refLower)) sectionToggles.promotional_banner = true;

    const lower = combinedText.toLowerCase();
    const targetsForeign =
      /dubai|uae|gulf|us|usa|america|uk|london|europe|global|worldwide|international|overseas|export/.test(lower) ||
      Boolean(currentBlueprint?.targetsForeign);
    const multiplier = 1 + exportBufferPct / 100;

    // Optional price % refinement from chat
    let foreignScale = 1;
    let inrScale = 1;
    const pctMatch = refLower.match(/(increase|raise|bump|discount|lower|reduce|drop)[^0-9]*(\d{1,2})\s*%/);
    if (pctMatch) {
      const pct = Number(pctMatch[2]) / 100;
      const isUp = /increase|raise|bump/.test(pctMatch[1]);
      const factor = isUp ? 1 + pct : Math.max(0.5, 1 - pct);
      if (/us|usa|usd|dubai|uae|aed|uk|eu|export|foreign|international/.test(refLower)) {
        foreignScale = factor;
      } else {
        inrScale = factor;
        foreignScale = factor;
      }
    }

    // Conversational "Add <Product> for <INR>"
    let addedChatProduct: any = null;
    const addMatch = refineInstruction.match(/(?:add|create|include)\s+(?:product\s+)?["']?([A-Za-z0-9 &'-]{3,48})["']?\s+(?:for|at|@|price)\s*(?:₹|rs\.?|inr)?\s*(\d{2,6})/i);
    if (addMatch && addMatch[1]) {
      addedChatProduct = {
        title: addMatch[1].trim(),
        subtitle: "Added via Vibe Studio",
        description: `${addMatch[1].trim()} — bespoke piece added directly to ${storeName}.`,
        thumbnail: baseBlueprint.heroImage,
        optionTitle: "Edition",
        optionValues: ["Signature", "Collector Box"],
        baseInr: Math.max(99, Number(addMatch[2]) || 1999),
      };
    }

    // Source product list priority: explicit imported IG catalog -> existing blueprint during refinement -> LLM draft -> base niche catalog
    const wantsNewCatalog = /regenerate\s+products|replace\s+products|new\s+catalog/i.test(refLower);
    let sourceProducts: any[] = [];
    if (importedProducts && importedProducts.length > 0) {
      sourceProducts = importedProducts.slice(0, 50).map((ip: any, i: number) => ({
        title: String(ip.title || `Imported Release #${i + 1}`),
        subtitle: String(ip.subtitle || "Imported from Instagram"),
        description: String(ip.description || ""),
        thumbnail: String(ip.thumbnail || baseBlueprint.products[i % baseBlueprint.products.length].thumbnail),
        optionTitle: String(ip.optionTitle || "Edition"),
        optionValues: Array.isArray(ip.optionValues) && ip.optionValues.length > 0 ? ip.optionValues : ["Signature"],
        baseInr: Math.max(99, Number(ip.prices?.inr || ip.baseInr || 1499)),
        prevPrices: ip.prices,
        sourceType: ip.sourceType,
        isPlaceholderImage: Boolean(ip.isPlaceholderImage),
        permalink: ip.permalink,
      }));
    } else if (currentBlueprint?.customProducts?.length && refineInstruction && !wantsNewCatalog) {
      sourceProducts = currentBlueprint.customProducts.map((cp: any, i: number) => ({
        title: String(cp.title),
        subtitle: String(cp.subtitle),
        description: String(cp.description),
        thumbnail: cp.thumbnail || baseBlueprint.products[i % baseBlueprint.products.length].thumbnail,
        optionTitle: cp.optionTitle || "Edition",
        optionValues: cp.optionValues || ["Standard"],
        baseInr: Math.round(Number(cp.prices?.inr || 1499) * inrScale),
        prevPrices: cp.prices,
        sourceType: cp.sourceType,
        isPlaceholderImage: Boolean(cp.isPlaceholderImage),
        permalink: cp.permalink,
      }));
    } else if (Array.isArray(llmDraft?.products) && llmDraft.products.length > 0) {
      sourceProducts = llmDraft.products.slice(0, 6).map((lp: any, i: number) => ({
        title: String(lp.title || baseBlueprint.products[i % baseBlueprint.products.length].title),
        subtitle: String(lp.subtitle || "Curated Edition"),
        description: String(lp.description || baseBlueprint.products[i % baseBlueprint.products.length].description),
        thumbnail: baseBlueprint.products[i % baseBlueprint.products.length].thumbnail,
        optionTitle: String(lp.optionTitle || "Edition"),
        optionValues: Array.isArray(lp.optionValues) && lp.optionValues.length > 0 ? lp.optionValues.map(String).slice(0, 4) : ["Standard", "Deluxe"],
        baseInr: Math.max(199, Math.round(Number(lp.baseInr) || 1499)),
      }));
    } else {
      sourceProducts = baseBlueprint.products;
    }

    if (addedChatProduct) {
      sourceProducts = [addedChatProduct, ...sourceProducts].slice(0, 50);
    }

    const customProducts = sourceProducts.map((prod: any) => {
      const inr = Math.max(99, Math.round(Number(prod.baseInr)));
      const baseUsd = prod.prevPrices?.usd
        ? Number(prod.prevPrices.usd) * foreignScale
        : inr * 0.012 * multiplier * foreignScale;
      const baseAed = prod.prevPrices?.aed
        ? Number(prod.prevPrices.aed) * foreignScale
        : inr * 0.044 * multiplier * foreignScale;
      const baseGbp = prod.prevPrices?.gbp
        ? Number(prod.prevPrices.gbp) * foreignScale
        : inr * 0.0095 * multiplier * foreignScale;
      const baseEur = prod.prevPrices?.eur
        ? Number(prod.prevPrices.eur) * foreignScale
        : inr * 0.011 * multiplier * foreignScale;

      return {
        title: prod.title,
        subtitle: prod.subtitle,
        description: prod.description,
        thumbnail: prod.thumbnail,
        optionTitle: prod.optionTitle,
        optionValues: prod.optionValues,
        ...(prod.sourceType ? { sourceType: prod.sourceType } : {}),
        ...(prod.isPlaceholderImage !== undefined ? { isPlaceholderImage: prod.isPlaceholderImage } : {}),
        ...(prod.permalink ? { permalink: prod.permalink } : {}),
        prices: {
          inr,
          usd: Math.max(9, Number(baseUsd.toFixed(2))),
          aed: Math.max(29, Math.round(baseAed)),
          gbp: Math.max(8, Number(baseGbp.toFixed(2))),
          eur: Math.max(9, Number(baseEur.toFixed(2))),
        },
      };
    });

    const heroHeadlineMatch = refineInstruction.match(/(?:hero|headline|title)\s+(?:to\s+)?["']([^"']{4,64})["']/i);
    const couponMatch = refineInstruction.match(/(?:code|coupon)\s+["']?([A-Z0-9]{4,14})["']?/i);

    const effectiveIg = igHandle || currentBlueprint?.instagramHandle || "";
    const igClean = effectiveIg
      ? (effectiveIg.startsWith("http") ? effectiveIg : `https://instagram.com/${effectiveIg.replace(/^@/, "")}`)
      : undefined;

    const blueprint = {
      aiMode,
      luxuryMood: chosenMoodId,
      luxuryMoodLabel: moodSpec.label,
      storeName,
      slug,
      niche: String(llmDraft?.niche || currentBlueprint?.niche || baseBlueprint.niche),
      presetId: chosenPresetId,
      presetName: `${spec.name} • ${moodSpec.label}`,
      heroStyle: moodSpec.heroStyle,
      exportBufferPct,
      targetsForeign,
      instagramHandle: effectiveIg ? `@${effectiveIg.replace(/^@/, "")}` : undefined,
      instagramUrl: igClean,
      tagline: String(llmDraft?.tagline || body.bioOverride || (city ? `${baseBlueprint.tagline} (${city})` : baseBlueprint.tagline)),
      announcementText: String(
        llmDraft?.announcementText ||
          `WELCOME TO ${storeName.toUpperCase()} • ${
            targetsForeign
              ? "WORLDWIDE EXPRESS SHIPPING • INDIA UPI, COD & 5-CURRENCY CHECKOUT"
              : "INSURED EXPRESS DELIVERY • UPI, CARDS & COD READY"
          }`
      ),
      heroSlide: {
        heading:
          (heroHeadlineMatch && heroHeadlineMatch[1]) ||
          String(llmDraft?.heroHeading || (refineInstruction ? currentBlueprint?.heroSlide?.heading : "") || baseBlueprint.heroHeading),
        subheading: String(
          llmDraft?.heroSubheading || (city ? `${city} • ${baseBlueprint.heroSubheading}` : baseBlueprint.heroSubheading)
        ),
        description: String(llmDraft?.heroDescription || baseBlueprint.heroDescription),
        ctaLabel: "Explore The Collection",
        ctaDestination: "/products",
        desktopImageUrl:
          (importedProducts && importedProducts.length > 0 && !customProducts[0]?.isPlaceholderImage
            ? customProducts[0]?.thumbnail
            : null) || baseBlueprint.heroImage,
        mobileImageUrl:
          (importedProducts && importedProducts.length > 0 && !customProducts[0]?.isPlaceholderImage
            ? customProducts[0]?.thumbnail
            : null) || baseBlueprint.heroImage,
        badge: effectiveIg ? `Direct Boutique • @${effectiveIg.replace(/^@/, "")}` : "Signature House Edit",
        textColor: moodSpec.heroStyle === "editorial_fullbleed" ? "#FFFFFF" : customColors.textPrimary,
      },
      splitPromo: {
        sectionTitle: "Curated Atelier Capsules",
        sectionSubtitle: "Thoughtfully designed edits built around seasonal releases.",
        leftBadge: "SIGNATURE EDIT",
        leftTitle: String(llmDraft?.splitLeftTitle || baseBlueprint.splitLeftTitle),
        leftSubtitle: "Hand-finished studio pieces ready for express dispatch",
        leftCta: "Shop Edit",
        leftImage: customProducts[0]?.thumbnail || baseBlueprint.heroImage,
        rightBadge: "RESERVE COLLECTION",
        rightTitle: String(llmDraft?.splitRightTitle || baseBlueprint.splitRightTitle),
        rightSubtitle: "Verified export quality cushioned for safe global shipping",
        rightCta: "Explore All",
        rightImage: customProducts[1]?.thumbnail || baseBlueprint.secondaryImage,
      },
      promoBanner: {
        badge: "INAUGURAL LAUNCH PRIVILEGE",
        headline: String(llmDraft?.promoHeadline || baseBlueprint.promoHeadline),
        description: `Receive an exclusive inaugural 10% welcome privilege across ${storeName} with code ${(couponMatch && couponMatch[1]) || llmDraft?.promoCode || baseBlueprint.promoCode}.`,
        ctaLabel: "Claim Privilege",
        couponCode: (couponMatch && couponMatch[1]) || String(llmDraft?.promoCode || baseBlueprint.promoCode),
        imageUrl: customProducts[2]?.thumbnail || baseBlueprint.secondaryImage,
      },
      editorialStory: {
        badge: "OUR HOUSE PHILOSOPHY",
        headline: String(llmDraft?.storyHeadline || baseBlueprint.storyHeadline),
        paragraph: String(llmDraft?.storyParagraph || baseBlueprint.storyParagraph),
        image: customProducts[0]?.thumbnail || baseBlueprint.heroImage,
        detailImage: customProducts[1]?.thumbnail || baseBlueprint.secondaryImage,
        detailCaption: `${storeName} • Craft Provenance`,
      },
      testimonials: [
        {
          name: "Ananya Nair",
          location: city ? `${city}, IN` : "Kochi, IN",
          rating: 5,
          product: customProducts[0]?.title || "Signature Collection",
          quote: `The presentation and finish from ${storeName} honestly outshines big retail houses. Arrived packed in velvet within 48 hours.`,
        },
        {
          name: "Meera Kapoor",
          location: "Mumbai, IN",
          rating: 5,
          product: "Repeat Patron",
          quote: "Direct Razorpay checkout with instant WhatsApp courier updates felt completely personal and trustworthy.",
        },
        {
          name: "Zoya Al-Maktoum",
          location: "Dubai, AE",
          rating: 5,
          product: "UAE International",
          quote: "Saw exact AED pricing clearly at checkout without hidden conversion surprises. Truly luxury gifting quality.",
        },
      ],
      sectionToggles,
      colors: customColors,
      typography,
      styling: {
        borderRadius: moodSpec.id === "noir_gold" ? "sm" : "md",
        buttonStyle: moodSpec.id === "champagne_ivory" || moodSpec.id === "noir_gold" ? "sharp" : "rounded",
        cardStyle: "tactile",
        headerStyle: "floating",
        heroStyle: moodSpec.heroStyle,
        productAspect: "portrait",
        gridColumns: customProducts.length >= 3 ? 4 : 3,
      },
      customProducts,
    };

    return NextResponse.json({ blueprint, ai_mode: aiMode });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to generate storefront blueprint" },
      { status: 500 }
    );
  }
}
