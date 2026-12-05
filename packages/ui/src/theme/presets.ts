import type {
  HeroLayoutStyle,
  HeroSlide,
  HomepageSection,
  ThemeConfig,
  ThemePresetId,
} from "@the-ecom-buddy/types";

export interface ThemePresetSpec {
  id: ThemePresetId;
  name: string;
  category: string;
  referenceSlot: string;
  tagline: string;
  description: string;
  displayFont: ThemeConfig["typography"]["displayFont"];
  bodyFont: ThemeConfig["typography"]["bodyFont"];
  borderRadius: ThemeConfig["styling"]["borderRadius"];
  buttonStyle: ThemeConfig["styling"]["buttonStyle"];
  cardStyle: ThemeConfig["styling"]["cardStyle"];
  headerStyle: ThemeConfig["styling"]["headerStyle"];
  heroStyle: HeroLayoutStyle;
  productAspect: "portrait" | "square" | "landscape";
  gridColumns: 2 | 3 | 4;
  defaultColors: ThemeConfig["colors"];
  starterAnnouncement: ThemeConfig["announcement"];
  starterSlides: HeroSlide[];
  starterSections: HomepageSection[];
}

function makeStandardBottomSections(opts: {
  promoBadge: string;
  promoHeadline: string;
  promoDesc: string;
  promoCta: string;
  promoCode: string;
  promoImg: string;
  storyBadge: string;
  storyHeadline: string;
  storyParagraph: string;
  storyImg: string;
  storyDetailImg: string;
  leftSplitTitle: string;
  leftSplitImg: string;
  rightSplitTitle: string;
  rightSplitImg: string;
  newsletterTitle: string;
  newsletterSubtitle: string;
}): HomepageSection[] {
  return [
    {
      id: "sec_hero",
      type: "hero_slider",
      title: "Hero Showcase",
      isEnabled: true,
      displayOrder: 1,
      config: {},
    },
    {
      id: "sec_trust",
      type: "trust_benefits",
      title: "Store Commitments",
      isEnabled: true,
      displayOrder: 2,
      config: {},
    },
    {
      id: "sec_products",
      type: "featured_products",
      title: "Featured Collection",
      subtitle: "Explore our most coveted pieces curated for this season.",
      isEnabled: true,
      displayOrder: 3,
      config: { limit: 8 },
    },
    {
      id: "sec_split_promo",
      type: "split_promo_grid",
      title: "Shop The Edit",
      subtitle: "Explore curated capsules designed around your daily ritual.",
      isEnabled: true,
      displayOrder: 4,
      config: {
        leftBadge: "CURATED EDIT",
        leftTitle: opts.leftSplitTitle,
        leftCta: "Explore Edit",
        leftHref: "/collections",
        leftImage: opts.leftSplitImg,
        rightBadge: "BESTSELLERS",
        rightTitle: opts.rightSplitTitle,
        rightCta: "Shop Now",
        rightHref: "/products",
        rightImage: opts.rightSplitImg,
      },
    },
    {
      id: "sec_categories",
      type: "featured_categories",
      title: "Shop by Department",
      subtitle: "Browse thoughtfully organized departments across our flagship catalog.",
      isEnabled: true,
      displayOrder: 5,
      config: { limit: 4 },
    },
    {
      id: "sec_promo",
      type: "promotional_banner",
      title: "Seasonal Offer",
      isEnabled: true,
      displayOrder: 6,
      config: {
        badge: opts.promoBadge,
        headline: opts.promoHeadline,
        description: opts.promoDesc,
        ctaLabel: opts.promoCta,
        ctaLink: "/products",
        couponCode: opts.promoCode,
        imageUrl: opts.promoImg,
      },
    },
    {
      id: "sec_editorial",
      type: "editorial_story",
      title: "Our Story",
      isEnabled: true,
      displayOrder: 7,
      config: {
        badge: opts.storyBadge,
        headline: opts.storyHeadline,
        paragraph: opts.storyParagraph,
        image: opts.storyImg,
        detailImage: opts.storyDetailImg,
      },
    },
    {
      id: "sec_testimonials",
      type: "testimonials_row",
      title: "Verified Customer Reviews",
      subtitle: "Real feedback from verified buyers across India & worldwide.",
      isEnabled: true,
      displayOrder: 8,
      config: {},
    },
    {
      id: "sec_newsletter",
      type: "newsletter",
      title: opts.newsletterTitle,
      subtitle: opts.newsletterSubtitle,
      isEnabled: true,
      displayOrder: 9,
      config: {},
    },
  ];
}

export const THEME_PRESET_SPECS: Record<ThemePresetId, ThemePresetSpec> = {
  obsidian_bento: {
    id: "obsidian_bento",
    name: "Studio Bento Architectural",
    category: "Flagship Modern",
    referenceSlot: "00-bento-fanned-studio",
    tagline: "Chalk-White Fanned Card Hero + Carbon Black Bento Showcase",
    description:
      "Architectural high-contrast e-commerce storefront featuring an interactive fanned 3-card product deck on chalk-white canvas followed by a deep obsidian asymmetric bento showcase.",
    displayFont: "Plus Jakarta Sans",
    bodyFont: "Plus Jakarta Sans",
    borderRadius: "lg",
    buttonStyle: "pill",
    cardStyle: "bordered",
    headerStyle: "minimal",
    heroStyle: "bento_fanned",
    productAspect: "square",
    gridColumns: 4,
    defaultColors: {
      brandPrimary: "#111112",
      brandPrimaryHover: "#27272A",
      brandAccent: "#C28E5C",
      brandAccentHover: "#A67545",
      surfaceBase: "#F8F8F8",
      surfaceSubtle: "#FFFFFF",
      surfaceMuted: "#EFEFEF",
      surfaceInverted: "#111112",
      textPrimary: "#111112",
      textSecondary: "#52525B",
      textMuted: "#8F8F96",
      textInverted: "#FFFFFF",
      borderSubtle: "#E4E4E7",
      borderStrong: "#D4D4D8",
      headerBg: "#F8F8F8",
      headerText: "#111112",
      footerBg: "#111112",
      footerText: "#E4E4E7",
    },
    starterAnnouncement: {
      enabled: false,
      text: "CURATED FLAGSHIP CAPSULE • FREE EXPRESS SHIPPING & 5-CURRENCY AUTO GEO-IP CHECKOUT",
      bgColor: "#111112",
      textColor: "#FFFFFF",
      closeable: true,
      linkUrl: "/products",
    },
    starterSlides: [
      {
        id: "bento_s1",
        isActive: true,
        displayOrder: 1,
        heading: "Curated Craft",
        subheading: "CREATE YOUR RITUAL",
        description:
          "Studio-grade acoustic hardware, cold-pressed botanical skincare, hammered copperware, and breathable organic linen — priced natively in 5 currencies.",
        ctaLabel: "Shop Collection",
        ctaDestination: "/products/botanical-glow-body-lotion",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1200&q=90",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=800&q=85",
        textAlignment: "left",
        overlayColor: "#111112",
        overlayOpacity: 20,
        textColor: "#111112",
        buttonBgColor: "#111112",
        buttonTextColor: "#FFFFFF",
        badge: "Signature living objects",
      },
      {
        id: "bento_s2",
        isActive: true,
        displayOrder: 2,
        heading: "Studio Reference ANC",
        subheading: "ACOUSTIC ENGINEERING",
        description:
          "Custom 40mm planar clarity with matte aluminum headband and 42-hour battery autonomy.",
        ctaLabel: "Shop Headphones",
        ctaDestination: "/products/studio-reference-anc-headphones",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=90",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=85",
        textAlignment: "left",
        overlayColor: "#111112",
        overlayOpacity: 25,
        textColor: "#111112",
        buttonBgColor: "#111112",
        buttonTextColor: "#FFFFFF",
        badge: "Studio ANC • Flagship",
      },
      {
        id: "bento_s3",
        isActive: true,
        displayOrder: 3,
        heading: "Pure Copper Carafe",
        subheading: "ARTISAN TABLEWARE",
        description:
          "Hand-hammered heirloom copper vessel designed for pure hydration and sculptural tabletop presence.",
        ctaLabel: "Explore Craft",
        ctaDestination: "/products/hammered-copper-carafe-set",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=90",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=85",
        textAlignment: "left",
        overlayColor: "#111112",
        overlayOpacity: 25,
        textColor: "#111112",
        buttonBgColor: "#111112",
        buttonTextColor: "#FFFFFF",
        badge: "Artisan Batch",
      },
    ],
    starterSections: [
      {
        id: "sec_hero",
        type: "hero_slider",
        title: "Fanned Deck Architectural Hero",
        isEnabled: true,
        displayOrder: 1,
        config: {},
      },
      {
        id: "sec_bento_obsidian",
        type: "bento_showcase",
        title: "Designed for enduring daily objects.",
        subtitle: "Explore flagship capsules across skincare formulations, studio acoustics, copperware, and breathable textiles.",
        isEnabled: true,
        displayOrder: 2,
        config: {
          eyebrow: "CARBON ARCHIVE BENTO",
          canvasBg: "#111112",
        },
      },
      {
        id: "sec_products",
        type: "featured_products",
        title: "Signature Acquisitions",
        subtitle: "Complete curated catalog priced automatically in your local currency.",
        isEnabled: true,
        displayOrder: 3,
        config: { limit: 8 },
      },
      ...makeStandardBottomSections({
        promoBadge: "ARCHIVE PRIVILEGE",
        promoHeadline: "Complimentary Express Shipping — Code ARCHIVE15",
        promoDesc:
          "Enjoy priority tracked dispatch, instant multi-currency settlement, and 14-day hassle-free exchanges.",
        promoCta: "Claim Archive Offer",
        promoCode: "ARCHIVE15",
        promoImg:
          "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1200&q=85",
        storyBadge: "THE DESIGN ETHOS",
        storyHeadline: "Small-Lot Objects Without Retail Markup.",
        storyParagraph:
          "Every formulation, textile weave, and acoustic chassis is produced in calibrated runs and shipped direct from our Mumbai studio.",
        storyImg:
          "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=85",
        storyDetailImg:
          "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=85",
        leftSplitTitle: "Studio Reference Audio",
        leftSplitImg:
          "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=85",
        rightSplitTitle: "Botanical Elixir Ritual",
        rightSplitImg:
          "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=85",
        newsletterTitle: "Private Client Dispatches",
        newsletterSubtitle: "Receive quiet invitations to numbered releases and seasonal restocks.",
      }).slice(3),
    ],
  },

  velora: {
    id: "velora",
    name: "Velora Luxury Atelier",
    category: "Luxury & Lifestyle",
    referenceSlot: "03-velora-product-details",
    tagline: "Editorial Luxury Fashion & Lifestyle Storefront",
    description:
      "Warm ivory alabaster surfaces paired with editorial serif headings, full-bleed campaign banners, tactile 3:4 portrait cards, and champagne gold highlights.",
    displayFont: "Playfair Display",
    bodyFont: "Plus Jakarta Sans",
    borderRadius: "md",
    buttonStyle: "rounded",
    cardStyle: "tactile",
    headerStyle: "floating",
    heroStyle: "editorial_fullbleed",
    productAspect: "portrait",
    gridColumns: 4,
    defaultColors: {
      brandPrimary: "#1C1917",
      brandPrimaryHover: "#292524",
      brandAccent: "#C28E5C",
      brandAccentHover: "#A67545",
      surfaceBase: "#FAFAF9",
      surfaceSubtle: "#F4F2EE",
      surfaceMuted: "#E7E5E4",
      surfaceInverted: "#1C1917",
      textPrimary: "#1C1917",
      textSecondary: "#57534E",
      textMuted: "#78716C",
      textInverted: "#FAFAF9",
      borderSubtle: "#E7E5E4",
      borderStrong: "#D6D3D1",
      headerBg: "#FAFAF9",
      headerText: "#1C1917",
      footerBg: "#161412",
      footerText: "#D6D3D1",
    },
    starterAnnouncement: {
      enabled: true,
      text: "COMPLIMENTARY EXPRESS SHIPPING OVER ₹1,999 • USE CODE ARCHIVE15 FOR 15% OFF",
      linkUrl: "/products",
      bgColor: "#161412",
      textColor: "#FAF9F5",
      closeable: true,
    },
    starterSlides: [
      {
        id: "velora_s1",
        isActive: true,
        displayOrder: 1,
        heading: "Curated Editions for Enduring Living",
        subheading: "AUTUMN / WINTER CAPSULE",
        description:
          "Timeless silhouettes, heirloom living pieces, and fine craft built to age gracefully.",
        ctaLabel: "Shop The Collection",
        ctaDestination: "/products",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=85",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=80",
        textAlignment: "left",
        overlayColor: "#141210",
        overlayOpacity: 48,
        textColor: "#FFFFFF",
        buttonBgColor: "#C28E5C",
        buttonTextColor: "#FFFFFF",
        badge: "Signature Archive",
      },
      {
        id: "velora_s2",
        isActive: true,
        displayOrder: 2,
        heading: "Handcrafted Artisanal Objects",
        subheading: "PURE COPPER & STONEWARE",
        description:
          "Elevating everyday hospitality with limited-batch home pieces from master workshops.",
        ctaLabel: "Explore Living",
        ctaDestination: "/categories",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1600&q=85",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80",
        textAlignment: "left",
        overlayColor: "#141210",
        overlayOpacity: 42,
        textColor: "#FFFFFF",
        buttonBgColor: "#FFFFFF",
        buttonTextColor: "#141210",
        badge: "Heirloom Craft",
      },
    ],
    starterSections: makeStandardBottomSections({
      promoBadge: "PRIVATE CLIENT PRIVILEGE",
      promoHeadline: "The Seasonal Archive — 15% Welcome Offer",
      promoDesc:
        "Enjoy 15% privilege across our flagship editions with complimentary doorstep delivery across India.",
      promoCta: "Shop Archive",
      promoCode: "ARCHIVE15",
      promoImg:
        "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85",
      storyBadge: "OUR PHILOSOPHY",
      storyHeadline: "Fewer, Better Pieces — Crafted With Restraint.",
      storyParagraph:
        "Every garment, botanical oil, and studio instrument is crafted alongside independent workshops dedicated to enduring natural quality.",
      storyImg:
        "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85",
      storyDetailImg:
        "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=900&q=85",
      leftSplitTitle: "Atelier Essentials",
      leftSplitImg:
        "https://images.unsplash.com/photo-1483985988655-e63ca9e1e888?auto=format&fit=crop&w=1000&q=85",
      rightSplitTitle: "Artisanal Living",
      rightSplitImg:
        "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1000&q=85",
      newsletterTitle: "The Private Journal",
      newsletterSubtitle: "Early access to limited drops and seasonal lookbooks.",
    }),
  },

  atelier_fashion: {
    id: "atelier_fashion",
    name: "Maison Noir Fashion",
    category: "Fashion & Apparel",
    referenceSlot: "01-fashion-runway",
    tagline: "Razor-Sharp Monochrome Runway Apparel Store",
    description:
      "Pure gallery white canvas with jet-black crisp typography, zero-radius sharp rectangular cards, minimalist header, and full-bleed Zara/COS style lookbooks.",
    displayFont: "Instrument Serif",
    bodyFont: "Inter",
    borderRadius: "none",
    buttonStyle: "sharp",
    cardStyle: "flat",
    headerStyle: "minimal",
    heroStyle: "editorial_fullbleed",
    productAspect: "portrait",
    gridColumns: 4,
    defaultColors: {
      brandPrimary: "#0A0A0A",
      brandPrimaryHover: "#262626",
      brandAccent: "#525252",
      brandAccentHover: "#171717",
      surfaceBase: "#FFFFFF",
      surfaceSubtle: "#F5F5F5",
      surfaceMuted: "#E5E5E5",
      surfaceInverted: "#0A0A0A",
      textPrimary: "#0A0A0A",
      textSecondary: "#525252",
      textMuted: "#737373",
      textInverted: "#FFFFFF",
      borderSubtle: "#E5E5E5",
      borderStrong: "#171717",
      headerBg: "#FFFFFF",
      headerText: "#0A0A0A",
      footerBg: "#0A0A0A",
      footerText: "#D4D4D4",
    },
    starterAnnouncement: {
      enabled: true,
      text: "NEW SEASON RUNWAY DROP NOW LIVE — FREE 7-DAY SIZE EXCHANGES",
      linkUrl: "/products",
      bgColor: "#0A0A0A",
      textColor: "#FFFFFF",
      closeable: true,
    },
    starterSlides: [
      {
        id: "atelier_s1",
        isActive: true,
        displayOrder: 1,
        heading: "Monochrome Tailoring & Linen Silhouette",
        subheading: "SS26 READY-TO-WEAR",
        description:
          "Architectural cuts in breathable unbleached linen and crisp organic cotton.",
        ctaLabel: "Shop Ready-To-Wear",
        ctaDestination: "/products",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1600&q=85",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=900&q=80",
        textAlignment: "center",
        overlayColor: "#0A0A0A",
        overlayOpacity: 45,
        textColor: "#FFFFFF",
        buttonBgColor: "#FFFFFF",
        buttonTextColor: "#0A0A0A",
        badge: "Runway Edit 01",
      },
      {
        id: "atelier_s2",
        isActive: true,
        displayOrder: 2,
        heading: "Structured Minimal Wardrobe",
        subheading: "LIMITED CAPSULE",
        description: "Effortless layering pieces engineered for year-round versatility.",
        ctaLabel: "View Lookbook",
        ctaDestination: "/collections",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1483985988655-e63ca9e1e888?auto=format&fit=crop&w=1600&q=85",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1483985988655-e63ca9e1e888?auto=format&fit=crop&w=900&q=80",
        textAlignment: "left",
        overlayColor: "#0A0A0A",
        overlayOpacity: 40,
        textColor: "#FFFFFF",
        buttonBgColor: "#0A0A0A",
        buttonTextColor: "#FFFFFF",
        badge: "Essentials",
      },
    ],
    starterSections: makeStandardBottomSections({
      promoBadge: "MEMBER ACCESS",
      promoHeadline: "Archive Wardrobe — Flat 15% Privilege",
      promoDesc:
        "Complete your capsule with signature outerwear and resort shirts using code RUNWAY15.",
      promoCta: "Shop Outerwear",
      promoCode: "RUNWAY15",
      promoImg:
        "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=85",
      storyBadge: "TAILORING STUDIO",
      storyHeadline: "Precision Draping Meets Natural Fibres.",
      storyParagraph:
        "We design seasonal capsules around clean proportion, breathable natural weaves, and crisp matte hardware built to outlast fast trends.",
      storyImg:
        "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85",
      storyDetailImg:
        "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=85",
      leftSplitTitle: "Womenswear Edit",
      leftSplitImg:
        "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1000&q=85",
      rightSplitTitle: "Menswear Tailoring",
      rightSplitImg:
        "https://images.unsplash.com/photo-1507680434567-5739c80be1ac?auto=format&fit=crop&w=1000&q=85",
      newsletterTitle: "Runway Dispatches",
      newsletterSubtitle: "Private showroom invites & seasonal pre-orders.",
    }),
  },

  volt_tech: {
    id: "volt_tech",
    name: "Volt Hardware & Tech",
    category: "Electronics & Audio",
    referenceSlot: "06-apple-tech-flagship",
    tagline: "Crisp Daylight Flagship Electronics Storefront",
    description:
      "Porcelain-white Apple & Nothing inspired product showcase with asymmetric hardware split hero, cobalt blue CTAs, 4:3 widescreen gadget cards, and tech specification highlights.",
    displayFont: "Plus Jakarta Sans",
    bodyFont: "Inter",
    borderRadius: "lg",
    buttonStyle: "rounded",
    cardStyle: "bordered",
    headerStyle: "sticky",
    heroStyle: "split_showcase",
    productAspect: "landscape",
    gridColumns: 3,
    defaultColors: {
      brandPrimary: "#2563EB",
      brandPrimaryHover: "#1D4ED8",
      brandAccent: "#0F172A",
      brandAccentHover: "#1E293B",
      surfaceBase: "#FFFFFF",
      surfaceSubtle: "#F4F6FA",
      surfaceMuted: "#E2E8F0",
      surfaceInverted: "#090D16",
      textPrimary: "#0F172A",
      textSecondary: "#475569",
      textMuted: "#64748B",
      textInverted: "#FFFFFF",
      borderSubtle: "#E2E8F0",
      borderStrong: "#CBD5E1",
      headerBg: "#FFFFFF",
      headerText: "#0F172A",
      footerBg: "#090D16",
      footerText: "#CBD5E1",
    },
    starterAnnouncement: {
      enabled: true,
      text: "PRO SERIES AUDIO LAUNCH • NO-COST EMI & 1-YEAR EXPRESS WARRANTY INCLUDED",
      linkUrl: "/products",
      bgColor: "#0F172A",
      textColor: "#FFFFFF",
      closeable: true,
    },
    starterSlides: [
      {
        id: "volt_s1",
        isActive: true,
        displayOrder: 1,
        heading: "Reference Acoustics. Re-Engineered.",
        subheading: "SERIES PRO HARDWARE",
        description:
          "40mm planar titanium drivers, active studio noise isolation, and 60-hour solid-state battery endurance.",
        ctaLabel: "Buy Now",
        ctaDestination: "/products",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1400&q=85",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80",
        textAlignment: "left",
        overlayColor: "#090D16",
        overlayOpacity: 20,
        textColor: "#0F172A",
        buttonBgColor: "#2563EB",
        buttonTextColor: "#FFFFFF",
        badge: "Flagship Release",
      },
      {
        id: "volt_s2",
        isActive: true,
        displayOrder: 2,
        heading: "Minimalist Desk & Studio Setup",
        subheading: "WORKSPACE HARDWARE",
        description:
          "Precision CNC-milled accessories, wireless mechanical input, and calibrated lighting.",
        ctaLabel: "Explore Gear",
        ctaDestination: "/categories",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1400&q=85",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80",
        textAlignment: "left",
        overlayColor: "#090D16",
        overlayOpacity: 20,
        textColor: "#0F172A",
        buttonBgColor: "#0F172A",
        buttonTextColor: "#FFFFFF",
        badge: "Creator Pro",
      },
    ],
    starterSections: makeStandardBottomSections({
      promoBadge: "HARDWARE BUNDLE",
      promoHeadline: "Save Instant 15% on Studio Bundles",
      promoDesc:
        "Pair headphones with desk accessories and apply code VOLT15 at Razorpay checkout.",
      promoCta: "Configure Setup",
      promoCode: "VOLT15",
      promoImg:
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=85",
      storyBadge: "INDUSTRIAL DESIGN",
      storyHeadline: "Built From Aerospace Alloy & Pure Sound.",
      storyParagraph:
        "Designed for engineers, sound producers, and minimalists who demand reliable hardware with zero plastic creaks.",
      storyImg:
        "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=85",
      storyDetailImg:
        "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=85",
      leftSplitTitle: "Studio Headphones",
      leftSplitImg:
        "https://images.unsplash.com/photo-1545127398-14699f92334b?auto=format&fit=crop&w=1000&q=85",
      rightSplitTitle: "Workspace Tech",
      rightSplitImg:
        "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=85",
      newsletterTitle: "Hardware Updates & Drops",
      newsletterSubtitle: "Firmware announcements and limited batch stock alerts.",
    }),
  },

  crescendo: {
    id: "crescendo",
    name: "Crescendo Dark Audio Pro",
    category: "Electronics & Audio",
    referenceSlot: "02-crescendo-homepage",
    tagline: "Deep Obsidian Pro Audio & Gaming Storefront",
    description:
      "Dark obsidian studio surfaces with neon emerald highlights, clean 4:3 product vitrines, sharp border accents, and dark conversion banner.",
    displayFont: "Plus Jakarta Sans",
    bodyFont: "Inter",
    borderRadius: "sm",
    buttonStyle: "sharp",
    cardStyle: "bordered",
    headerStyle: "sticky",
    heroStyle: "split_showcase",
    productAspect: "landscape",
    gridColumns: 4,
    defaultColors: {
      brandPrimary: "#10B981",
      brandPrimaryHover: "#059669",
      brandAccent: "#3B82F6",
      brandAccentHover: "#2563EB",
      surfaceBase: "#0B0F19",
      surfaceSubtle: "#111827",
      surfaceMuted: "#1F2937",
      surfaceInverted: "#FFFFFF",
      textPrimary: "#F9FAFB",
      textSecondary: "#9CA3AF",
      textMuted: "#6B7280",
      textInverted: "#111827",
      borderSubtle: "#1F2937",
      borderStrong: "#374151",
      headerBg: "#0B0F19",
      headerText: "#F9FAFB",
      footerBg: "#060911",
      footerText: "#9CA3AF",
    },
    starterAnnouncement: {
      enabled: true,
      text: "DARK STUDIO EDITION • SAVE 15% WITH CODE STUDIO15 • INSURED SHIPPING",
      linkUrl: "/products",
      bgColor: "#10B981",
      textColor: "#060911",
      closeable: true,
    },
    starterSlides: [
      {
        id: "crescendo_s1",
        isActive: true,
        displayOrder: 1,
        heading: "Lossless Studio Monitoring, Zero Latency.",
        subheading: "ACOUSTIC ARCHITECTURE",
        description:
          "Crafted for mastering studios, audiophiles, and late-night deep focus sessions.",
        ctaLabel: "Shop Studio Gear",
        ctaDestination: "/products",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1400&q=85",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
        textAlignment: "left",
        overlayColor: "#060911",
        overlayOpacity: 30,
        textColor: "#FFFFFF",
        buttonBgColor: "#10B981",
        buttonTextColor: "#060911",
        badge: "Acoustic Lab",
      },
    ],
    starterSections: makeStandardBottomSections({
      promoBadge: "PRO AUDIO OFFER",
      promoHeadline: "15% Off Reference Monitoring Series",
      promoDesc:
        "Use code STUDIO15 on orders over ₹2,999 with express priority courier dispatch.",
      promoCta: "Explore Hardware",
      promoCode: "STUDIO15",
      promoImg:
        "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=85",
      storyBadge: "SOUND ENGINEERING",
      storyHeadline: "Precision Tuned by Studio Acoustic Engineers.",
      storyParagraph:
        "From ultra-linear frequency response to hand-stitched acoustic leather pads, every detail eliminates listening fatigue.",
      storyImg:
        "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1200&q=85",
      storyDetailImg:
        "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=900&q=85",
      leftSplitTitle: "Studio Acoustics",
      leftSplitImg:
        "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1000&q=85",
      rightSplitTitle: "Desktop Modular",
      rightSplitImg:
        "https://images.unsplash.com/photo-1598653222000-6b7b7a552625?auto=format&fit=crop&w=1000&q=85",
      newsletterTitle: "Backstage Tech Briefs",
      newsletterSubtitle: "Early hardware access and firmware releases.",
    }),
  },

  aero_step: {
    id: "aero_step",
    name: "Aero Step Athletic & Drops",
    category: "Athletic & Sneakers",
    referenceSlot: "04-aero-step-editorial-storefront",
    tagline: "Nike-Style High-Energy Sneaker & Activewear Drops",
    description:
      "Bold charcoal dark canvas with high-energy crimson pills, oversized kinetic drop typography, stacked top header, and elevated square cards.",
    displayFont: "Outfit",
    bodyFont: "Inter",
    borderRadius: "full",
    buttonStyle: "pill",
    cardStyle: "elevated",
    headerStyle: "stacked",
    heroStyle: "bold_drop",
    productAspect: "square",
    gridColumns: 4,
    defaultColors: {
      brandPrimary: "#EF4444",
      brandPrimaryHover: "#DC2626",
      brandAccent: "#F59E0B",
      brandAccentHover: "#D97706",
      surfaceBase: "#141417",
      surfaceSubtle: "#1F1F24",
      surfaceMuted: "#2E2E35",
      surfaceInverted: "#FFFFFF",
      textPrimary: "#FFFFFF",
      textSecondary: "#A1A1AA",
      textMuted: "#71717A",
      textInverted: "#141417",
      borderSubtle: "#27272A",
      borderStrong: "#3F3F46",
      headerBg: "#141417",
      headerText: "#FFFFFF",
      footerBg: "#09090B",
      footerText: "#A1A1AA",
    },
    starterAnnouncement: {
      enabled: true,
      text: "DROP 09 LIVE NOW • FREE EXPRESS SHIPPING OVER ₹1,999 • CODE RUN15",
      linkUrl: "/products",
      bgColor: "#EF4444",
      textColor: "#FFFFFF",
      closeable: true,
    },
    starterSlides: [
      {
        id: "aero_s1",
        isActive: true,
        displayOrder: 1,
        heading: "OUTPACE EVERY LIMIT.",
        subheading: "ATHLETIC DROP 09",
        description:
          "Ultralight breathable knit uppers paired with high-rebound kinetic cushioning.",
        ctaLabel: "Shop The Drop",
        ctaDestination: "/products",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1600&q=85",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
        textAlignment: "left",
        overlayColor: "#09090B",
        overlayOpacity: 50,
        textColor: "#FFFFFF",
        buttonBgColor: "#EF4444",
        buttonTextColor: "#FFFFFF",
        badge: "Limited Drop",
      },
      {
        id: "aero_s2",
        isActive: true,
        displayOrder: 2,
        heading: "ENGINEERED TRAINING KITS",
        subheading: "PERFORMANCE APPAREL",
        description:
          "Sweat-wicking compression layers built for high-intensity studio & outdoor sessions.",
        ctaLabel: "Shop Activewear",
        ctaDestination: "/collections",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1600&q=85",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80",
        textAlignment: "left",
        overlayColor: "#09090B",
        overlayOpacity: 52,
        textColor: "#FFFFFF",
        buttonBgColor: "#FFFFFF",
        buttonTextColor: "#141417",
        badge: "Pro Training",
      },
    ],
    starterSections: makeStandardBottomSections({
      promoBadge: "FLASH DROP",
      promoHeadline: "15% Off First Drop Orders — Code RUN15",
      promoDesc:
        "Gear up with performance footwear and breathable training apparel before quantities run out.",
      promoCta: "Grab The Drop",
      promoCode: "RUN15",
      promoImg:
        "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=1200&q=85",
      storyBadge: "LAB TESTED",
      storyHeadline: "Built for Velocity, Tested On Track & Street.",
      storyParagraph:
        "High-tension knit fibers and responsive dual-density midsoles give everyday runners effortless propulsion.",
      storyImg:
        "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=85",
      storyDetailImg:
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
      leftSplitTitle: "Performance Runners",
      leftSplitImg:
        "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1000&q=85",
      rightSplitTitle: "Training Apparel",
      rightSplitImg:
        "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=85",
      newsletterTitle: "Never Miss A Drop",
      newsletterSubtitle: "Instant SMS & inbox access to limited footwear restocks.",
    }),
  },

  pure_botanica: {
    id: "pure_botanica",
    name: "Pure Botanica Skincare",
    category: "Beauty & Skincare",
    referenceSlot: "07-botanical-apothecary",
    tagline: "Organic Skincare, Serums & Ayurvedic Beauty Storefront",
    description:
      "Serene sage-botanical framed arch hero, warm cream surfaces, pill buttons, clean Ayurvedic & clean-beauty badges, and calm sensory layout.",
    displayFont: "Playfair Display",
    bodyFont: "Plus Jakarta Sans",
    borderRadius: "xl",
    buttonStyle: "pill",
    cardStyle: "tactile",
    headerStyle: "floating",
    heroStyle: "botanical_arch",
    productAspect: "portrait",
    gridColumns: 4,
    defaultColors: {
      brandPrimary: "#27593B",
      brandPrimaryHover: "#1D452C",
      brandAccent: "#C28E5C",
      brandAccentHover: "#A67545",
      surfaceBase: "#F7F9F6",
      surfaceSubtle: "#EEF4EF",
      surfaceMuted: "#DCE6DE",
      surfaceInverted: "#15251B",
      textPrimary: "#15251B",
      textSecondary: "#475B4E",
      textMuted: "#6E8275",
      textInverted: "#FFFFFF",
      borderSubtle: "#DCE6DE",
      borderStrong: "#BDCEBF",
      headerBg: "#F7F9F6",
      headerText: "#15251B",
      footerBg: "#15251B",
      footerText: "#DCE6DE",
    },
    starterAnnouncement: {
      enabled: true,
      text: "100% CLEAN BOTANICAL FORMULAS • FREE GIFT OVER ₹1,999 • CODE GLOW15",
      linkUrl: "/products",
      bgColor: "#27593B",
      textColor: "#FFFFFF",
      closeable: true,
    },
    starterSlides: [
      {
        id: "slide_04_wellness",
        isActive: true,
        displayOrder: 1,
        heading: "Botanical Body Lotion & Elixir",
        subheading: "skincare • cold-pressed rituals",
        description:
          "Using pure cold-pressed botanical extracts for calm, lasting radiance.",
        ctaLabel: "Shop Rituals",
        ctaDestination: "/products",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=90",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=800&q=85",
        textAlignment: "left",
        overlayColor: "#15251B",
        overlayOpacity: 0,
        textColor: "#15251B",
        buttonBgColor: "#27593B",
        buttonTextColor: "#FFFFFF",
        badge: "100% Organic Botanical",
      },
      {
        id: "slide_06_beauty",
        isActive: true,
        displayOrder: 2,
        heading: "Saffron Radiance Facial Elixir",
        subheading: "ayurvedic glow • small batch",
        description:
          "Pure Kashmiri saffron & cold-pressed oils formulated with zero parabens or silicones.",
        ctaLabel: "Discover Serums",
        ctaDestination: "/categories",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=90",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=85",
        textAlignment: "left",
        overlayColor: "#15251B",
        overlayOpacity: 0,
        textColor: "#15251B",
        buttonBgColor: "#27593B",
        buttonTextColor: "#FFFFFF",
        badge: "Clean Certified",
      },
    ],
    starterSections: makeStandardBottomSections({
      promoBadge: "BOTANICAL RITUAL",
      promoHeadline: "15% Welcome Privilege on Clean Formulations",
      promoDesc:
        "Save 15% on serums, cold-pressed oils & botanical cleansers using code GLOW15.",
      promoCta: "Shop Skincare",
      promoCode: "GLOW15",
      promoImg:
        "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1200&q=85",
      storyBadge: "SLOW EXTRACTION",
      storyHeadline: "Wild-Harvested Botanicals & Clinical Purity.",
      storyParagraph:
        "We steep raw saffron, vetiver, and cold-pressed moringa oils in small amber glass batches to preserve potent skin nutrition.",
      storyImg:
        "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=85",
      storyDetailImg:
        "https://images.unsplash.com/photo-1608248597359-5776c5b6b107?auto=format&fit=crop&w=900&q=85",
      leftSplitTitle: "Daily Glow Serums",
      leftSplitImg:
        "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1000&q=85",
      rightSplitTitle: "Body & Bath Care",
      rightSplitImg:
        "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1000&q=85",
      newsletterTitle: "The Botanical Dispatch",
      newsletterSubtitle: "Skin rituals, seasonal formulations & private refills.",
    }),
  },

  luxe_jewel: {
    id: "luxe_jewel",
    name: "Sovereign Fine Jewellery",
    category: "Jewellery & Watches",
    referenceSlot: "08-heritage-jewel-boutique",
    tagline: "Regal Gold, Diamond & Luxury Watch Boutique",
    description:
      "Rich obsidian-velvet backdrop accented with antique gold typography (`Cinzel`), classic two-tier stacked luxury header, and gallery spotlight product vitrines.",
    displayFont: "Cinzel",
    bodyFont: "Plus Jakarta Sans",
    borderRadius: "sm",
    buttonStyle: "sharp",
    cardStyle: "bordered",
    headerStyle: "stacked",
    heroStyle: "editorial_fullbleed",
    productAspect: "square",
    gridColumns: 3,
    defaultColors: {
      brandPrimary: "#D4AF37",
      brandPrimaryHover: "#B59024",
      brandAccent: "#F3E5AB",
      brandAccentHover: "#D4AF37",
      surfaceBase: "#0F0D0B",
      surfaceSubtle: "#181512",
      surfaceMuted: "#26211C",
      surfaceInverted: "#FAF6EE",
      textPrimary: "#FAF6EE",
      textSecondary: "#C5BEB3",
      textMuted: "#8F877B",
      textInverted: "#0F0D0B",
      borderSubtle: "#2A241E",
      borderStrong: "#463B30",
      headerBg: "#0F0D0B",
      headerText: "#FAF6EE",
      footerBg: "#080705",
      footerText: "#C5BEB3",
    },
    starterAnnouncement: {
      enabled: true,
      text: "HALLMARKED GOLD & INSURED VAULT COURIER DELIVERY ACROSS INDIA",
      linkUrl: "/products",
      bgColor: "#D4AF37",
      textColor: "#0F0D0B",
      closeable: true,
    },
    starterSlides: [
      {
        id: "jewel_s1",
        isActive: true,
        displayOrder: 1,
        heading: "HEIRLOOM GOLD & BESPOKE FORM",
        subheading: "ATELIER FINE JEWELLERY",
        description:
          "Hand-set 22K gold pieces & Swiss-movement timepieces delivered in insured velvet cases.",
        ctaLabel: "Enter Boutique",
        ctaDestination: "/products",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1600&q=85",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80",
        textAlignment: "center",
        overlayColor: "#080705",
        overlayOpacity: 50,
        textColor: "#FAF6EE",
        buttonBgColor: "#D4AF37",
        buttonTextColor: "#0F0D0B",
        badge: "Vault Certified",
      },
      {
        id: "jewel_s2",
        isActive: true,
        displayOrder: 2,
        heading: "MECHANICAL CHRONOGRAPHS",
        subheading: "LIMITED WATCH COLLECTION",
        description:
          "Sapphire crystal cases, hand-brushed lugs, and lifetime heirloom service.",
        ctaLabel: "View Timepieces",
        ctaDestination: "/collections",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1600&q=85",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=900&q=80",
        textAlignment: "left",
        overlayColor: "#080705",
        overlayOpacity: 45,
        textColor: "#FAF6EE",
        buttonBgColor: "#FAF6EE",
        buttonTextColor: "#0F0D0B",
        badge: "Heritage Timepieces",
      },
    ],
    starterSections: makeStandardBottomSections({
      promoBadge: "PRIVATE VAULT EVENT",
      promoHeadline: "15% Privilege on Bridal & Festive Curations",
      promoDesc:
        "Complimentary insured vault transit & hallmark certificates included. Apply ROYAL15.",
      promoCta: "Explore Vault",
      promoCode: "ROYAL15",
      promoImg:
        "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1200&q=85",
      storyBadge: "GOLDSMITH GUILD",
      storyHeadline: "Sculpted Over Weeks, Worn Across Generations.",
      storyParagraph:
        "Each setting is hand-carved in wax and finished by third-generation goldsmiths committed to ethically sourced stones.",
      storyImg:
        "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1200&q=85",
      storyDetailImg:
        "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85",
      leftSplitTitle: "Fine Rings & Solitaires",
      leftSplitImg:
        "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85",
      rightSplitTitle: "Heritage Neckpieces",
      rightSplitImg:
        "https://images.unsplash.com/photo-1535632787350-4e68ef0ac584?auto=format&fit=crop&w=1000&q=85",
      newsletterTitle: "The Collector Ledger",
      newsletterSubtitle: "Private viewings of numbered jewellery releases.",
    }),
  },

  harvest_market: {
    id: "harvest_market",
    name: "Harvest Gourmet & Spices",
    category: "Food, Coffee & Organic",
    referenceSlot: "09-artisan-pantry-d2c",
    tagline: "Single-Origin Coffee, Spices & Artisanal Pantry Store",
    description:
      "Warm sunlit parchment surfaces (`#FFFBF5`) with roasted terracotta accents, inviting `split_showcase` harvest hero, 1:1 square pantry product grid, and origin stories.",
    displayFont: "Playfair Display",
    bodyFont: "Plus Jakarta Sans",
    borderRadius: "lg",
    buttonStyle: "rounded",
    cardStyle: "elevated",
    headerStyle: "sticky",
    heroStyle: "split_showcase",
    productAspect: "square",
    gridColumns: 4,
    defaultColors: {
      brandPrimary: "#B45309",
      brandPrimaryHover: "#92400E",
      brandAccent: "#1F4B2C",
      brandAccentHover: "#163820",
      surfaceBase: "#FFFBF5",
      surfaceSubtle: "#F7EFE3",
      surfaceMuted: "#ECE0CE",
      surfaceInverted: "#291D14",
      textPrimary: "#291D14",
      textSecondary: "#614D3D",
      textMuted: "#8F7A68",
      textInverted: "#FFFBF5",
      borderSubtle: "#E7DAC6",
      borderStrong: "#D1BE9F",
      headerBg: "#FFFBF5",
      headerText: "#291D14",
      footerBg: "#291D14",
      footerText: "#E7DAC6",
    },
    starterAnnouncement: {
      enabled: true,
      text: "FRESH HARVEST BATCH SHIPPED WITHIN 24H • CODE HARVEST15 FOR 15% OFF",
      linkUrl: "/products",
      bgColor: "#1F4B2C",
      textColor: "#FFFBF5",
      closeable: true,
    },
    starterSlides: [
      {
        id: "harvest_s1",
        isActive: true,
        displayOrder: 1,
        heading: "Single-Estate Malabar Spices & Small-Batch Roast",
        subheading: "DIRECT FROM FARMER COLLECTIVES",
        description:
          "Sun-dried whole spices, shade-grown Arabica beans, and raw forest honey delivered fresh to your kitchen.",
        ctaLabel: "Shop Fresh Harvest",
        ctaDestination: "/products",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1400&q=85",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80",
        textAlignment: "left",
        overlayColor: "#291D14",
        overlayOpacity: 20,
        textColor: "#291D14",
        buttonBgColor: "#B45309",
        buttonTextColor: "#FFFFFF",
        badge: "Harvest Fresh",
      },
      {
        id: "harvest_s2",
        isActive: true,
        displayOrder: 2,
        heading: "Ceremonial Teas & Roasted Coffees",
        subheading: "ROASTED WEEKLY",
        description:
          "Small-lot high-elevation leaves & beans nitrogen-sealed at peak aroma.",
        ctaLabel: "Browse Roasts",
        ctaDestination: "/categories",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=85",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80",
        textAlignment: "left",
        overlayColor: "#291D14",
        overlayOpacity: 20,
        textColor: "#291D14",
        buttonBgColor: "#1F4B2C",
        buttonTextColor: "#FFFFFF",
        badge: "Artisanal Roastery",
      },
    ],
    starterSections: makeStandardBottomSections({
      promoBadge: "TASTING BOXES",
      promoHeadline: "Build Your Gourmet Pantry Box — 15% Off",
      promoDesc:
        "Save 15% when ordering spices, cold-pressed oils & roast samplers with code HARVEST15.",
      promoCta: "Shop Pantry",
      promoCode: "HARVEST15",
      promoImg:
        "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=85",
      storyBadge: "ESTATE TRACEABLE",
      storyHeadline: "Zero Middlemen. Roasted & Packed At Source.",
      storyParagraph:
        "Every tin carries the harvest date and estate lot number, ensuring peak essential oils and flavor arrive in your pantry.",
      storyImg:
        "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1200&q=85",
      storyDetailImg:
        "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=900&q=85",
      leftSplitTitle: "Single-Origin Spices",
      leftSplitImg:
        "https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=1000&q=85",
      rightSplitTitle: "Artisan Coffee & Tea",
      rightSplitImg:
        "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1000&q=85",
      newsletterTitle: "The Harvest Table",
      newsletterSubtitle: "Seasonal recipes and new single-estate arrivals.",
    }),
  },

  philox: {
    id: "philox",
    name: "Philox High-Conversion D2C",
    category: "D2C Essentials",
    referenceSlot: "05-philox-promotional-layout",
    tagline: "Modern D2C Multi-Category & Bundles Storefront",
    description:
      "Ultra-clean white canvas with high-converting emerald green CTAs, bold tangerine offer highlights, square product cards, social proof reviews & FAQ block.",
    displayFont: "Plus Jakarta Sans",
    bodyFont: "Plus Jakarta Sans",
    borderRadius: "lg",
    buttonStyle: "rounded",
    cardStyle: "flat",
    headerStyle: "minimal",
    heroStyle: "bold_drop",
    productAspect: "square",
    gridColumns: 4,
    defaultColors: {
      brandPrimary: "#059669",
      brandPrimaryHover: "#047857",
      brandAccent: "#EA580C",
      brandAccentHover: "#C2410C",
      surfaceBase: "#FFFFFF",
      surfaceSubtle: "#F8FAFC",
      surfaceMuted: "#F1F5F9",
      surfaceInverted: "#0F172A",
      textPrimary: "#0F172A",
      textSecondary: "#475569",
      textMuted: "#64748B",
      textInverted: "#FFFFFF",
      borderSubtle: "#E2E8F0",
      borderStrong: "#CBD5E1",
      headerBg: "#FFFFFF",
      headerText: "#0F172A",
      footerBg: "#0F172A",
      footerText: "#CBD5E1",
    },
    starterAnnouncement: {
      enabled: true,
      text: "FLAT 15% OFF PREPAID & UPI ORDERS • COD AVAILABLE ACROSS INDIA • CODE SAVE15",
      linkUrl: "/products",
      bgColor: "#059669",
      textColor: "#FFFFFF",
      closeable: true,
    },
    starterSlides: [
      {
        id: "philox_s1",
        isActive: true,
        displayOrder: 1,
        heading: "Everyday Essentials Built to Upgrade Daily Life.",
        subheading: "4.9★ RATED BY 12,000+ CUSTOMERS",
        description:
          "Thoughtfully engineered daily essentials with 24-hour dispatch, Cash on Delivery, and 7-day hassle-free swaps.",
        ctaLabel: "Shop Bestsellers",
        ctaDestination: "/products",
        desktopImageUrl:
          "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1600&q=85",
        mobileImageUrl:
          "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80",
        textAlignment: "left",
        overlayColor: "#0F172A",
        overlayOpacity: 50,
        textColor: "#FFFFFF",
        buttonBgColor: "#059669",
        buttonTextColor: "#FFFFFF",
        badge: "Most Popular",
      },
    ],
    starterSections: [
      ...makeStandardBottomSections({
        promoBadge: "BUNDLE & SAVE",
        promoHeadline: "Instant 15% Off — Code SAVE15",
        promoDesc:
          "Enjoy instant discount + priority doorstep shipping across 28,000+ pin codes.",
        promoCta: "Claim Offer",
        promoCode: "SAVE15",
        promoImg:
          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=85",
        storyBadge: "WHY CHOOSE US",
        storyHeadline: "Direct-to-Consumer Pricing Without Retail Markups.",
        storyParagraph:
          "We craft in small calibrated runs and ship straight from our fulfillment center to keep quality uncompromising and pricing honest.",
        storyImg:
          "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85",
        storyDetailImg:
          "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85",
        leftSplitTitle: "Top Rated Gear",
        leftSplitImg:
          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85",
        rightSplitTitle: "Home & Everyday",
        rightSplitImg:
          "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85",
        newsletterTitle: "Unlock Insider Deals",
        newsletterSubtitle: "Weekly flash drops and restock alerts.",
      }),
      {
        id: "sec_faq",
        type: "faq_accordion",
        title: "Frequently Asked Questions",
        subtitle: "Everything you need to know about shipping, COD & returns.",
        isEnabled: true,
        displayOrder: 10,
        config: {},
      },
    ],
  },
};
