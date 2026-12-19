"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  PaletteIcon,
  TypeIcon,
  SlidersIcon,
  LayoutIcon,
  ImageIcon,
  CheckCircleIcon,
  AlertTriangleIcon,
  RefreshIcon,
  EyeIcon,
  GlobeIcon,
  CheckIcon,
} from "@/components/icons";
import { Badge } from "@/components/badge";
import { THEME_PRESET_SPECS, StorefrontThemeRenderer } from "@the-ecom-buddy/ui";
import type {
  HeroSlide,
  HomepageSection,
  SectionType,
  ThemeConfig,
  ThemePresetId,
  ThemeVersionRecord,
} from "@the-ecom-buddy/types";
import {
  BTN_PRIMARY_CLS,
  BTN_SECONDARY_CLS,
  CARD_CLS,
  FRIENDLY_SECTION_META,
} from "@/components/appearance/appearance-helpers";
import { ThemeTemplatesTab } from "@/components/appearance/ThemeTemplatesTab";
import { StyleAndBrandTabs } from "@/components/appearance/StyleAndBrandTabs";
import {
  AddSectionPickerModal,
  ConfirmDialogModal,
  HeroBannersTab,
  PageSectionsTab,
  SectionEditorModal,
  SlideEditorModal,
  VersionHistoryModal,
} from "@/components/appearance/BannersAndSectionsTabs";

type AppearanceTab =
  | "themes"
  | "identity"
  | "colors"
  | "typography"
  | "navigation"
  | "slider"
  | "sections"
  | "footer"
  | "preview";

export default function AppearancePage() {
  const [activeTab, setActiveTab] = useState<AppearanceTab>("themes");

  // Theme & persistence state
  const [theme, setTheme] = useState<ThemeConfig | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [applyingPresetId, setApplyingPresetId] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // History & Rollback modal
  const [history, setHistory] = useState<ThemeVersionRecord[]>([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [rollingBackVersion, setRollingBackVersion] = useState<number | null>(null);

  // Confirm Dialog state (replaces harsh browser confirm popups)
  const [pendingConfirm, setPendingConfirm] = useState<{
    title: string;
    description: string;
    safeNote?: string;
    confirmLabel: string;
    confirmTone?: "primary" | "dark" | "danger";
    action: () => Promise<void> | void;
  } | null>(null);

  // Slide Editor modal
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);
  const [isNewSlide, setIsNewSlide] = useState(false);
  const [showSlideModal, setShowSlideModal] = useState(false);

  // Section Editor modal
  const [editingSection, setEditingSection] = useState<HomepageSection | null>(null);
  const [showSectionModal, setShowSectionModal] = useState(false);
  const [showAddSectionModal, setShowAddSectionModal] = useState(false);

  // Header Menu quick add fields
  const [newNavLabel, setNewNavLabel] = useState("");
  const [newNavHref, setNewNavHref] = useState("/products");
  const [newNavBadge, setNewNavBadge] = useState("");

  // Preview state
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [selectedPresetCategory, setSelectedPresetCategory] = useState<string>("All");
  const [previewData, setPreviewData] = useState<{ categories: any[]; products: any[] }>({
    categories: [],
    products: [],
  });

  const updateDraftTheme = useCallback((next: ThemeConfig) => {
    setTheme(next);
    setHasUnsavedChanges(true);
  }, []);

  const fetchTheme = useCallback(async () => {
    setLoading(true);
    setErrorNotice(null);
    try {
      const res = await fetch("/api/theme?status=draft");
      if (!res.ok) throw new Error(`Could not load store design (HTTP ${res.status})`);
      const data = await res.json();
      setTheme(data.theme);
      setHistory(data.history || []);
      setHasUnsavedChanges(false);
    } catch (err: any) {
      setErrorNotice(err.message || "Failed to load theme settings");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPreviewMeta = useCallback(async () => {
    try {
      const res = await fetch("/api/theme/preview?status=draft");
      if (res.ok) {
        const data = await res.json();
        setPreviewData({
          categories: data.categories || [],
          products: data.products || [],
        });
      }
    } catch {
      // Optional live preview data
    }
  }, []);

  useEffect(() => {
    fetchTheme();
    fetchPreviewMeta();
  }, [fetchTheme, fetchPreviewMeta]);

  useEffect(() => {
    if (successNotice) {
      const timer = setTimeout(() => setSuccessNotice(null), 4500);
      return () => clearTimeout(timer);
    }
  }, [successNotice]);

  // Save Draft to DB
  const saveDraftToServer = useCallback(async (targetTheme: ThemeConfig) => {
    const res = await fetch("/api/theme", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(targetTheme),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `Failed to save draft (HTTP ${res.status})`);
    }
    const data = await res.json();
    setTheme(data.theme);
    setHasUnsavedChanges(false);
    return data.theme as ThemeConfig;
  }, []);

  const handleSaveDraft = async () => {
    if (!theme) return;
    setSaving(true);
    setErrorNotice(null);
    try {
      await saveDraftToServer(theme);
      setSuccessNotice("Your changes have been saved as a draft.");
    } catch (err: any) {
      setErrorNotice(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Auto-save any unsaved draft edits before publishing live so nothing is lost
  const executePublish = async () => {
    if (!theme) return;
    setPublishing(true);
    setErrorNotice(null);
    try {
      if (hasUnsavedChanges) {
        await saveDraftToServer(theme);
      }
      const res = await fetch("/api/theme/publish", { method: "POST" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Publish failed (HTTP ${res.status})`);
      }
      const data = await res.json();
      setTheme(data.theme);
      setHasUnsavedChanges(false);
      setSuccessNotice(`Your store design is now live (Version ${data.theme.version})!`);
      fetchTheme();
    } catch (err: any) {
      setErrorNotice(err.message);
    } finally {
      setPublishing(false);
      setPendingConfirm(null);
    }
  };

  const handleRequestPublish = () => {
    setPendingConfirm({
      title: "Publish Store Design Live?",
      description:
        "Shoppers visiting your online store will immediately see these colors, banners, and sections.",
      safeNote: "Your products, prices, inventory, orders, and customers stay 100% untouched.",
      confirmLabel: "Publish to Live Store",
      confirmTone: "primary",
      action: executePublish,
    });
  };

  // Preset Apply
  const handleRequestApplyPreset = (presetId: ThemePresetId, mode: "full" | "style_only" = "full") => {
    const spec = THEME_PRESET_SPECS[presetId];
    setPendingConfirm({
      title:
        mode === "full"
          ? `Switch Store Design to "${spec.name}"?`
          : `Apply "${spec.name}" Colors & Fonts Only?`,
      description:
        mode === "full"
          ? "This will update your store colors, typography, banners, and homepage sections to match this template."
          : "This updates your store colors, fonts, and layout style while keeping all of your existing banners and homepage sections.",
      safeNote: "Good news: All your products, prices, orders, and customers remain completely untouched.",
      confirmLabel: mode === "full" ? "Use This Design" : "Apply Colors & Fonts",
      confirmTone: "dark",
      action: async () => {
        setApplyingPresetId(presetId);
        setErrorNotice(null);
        try {
          const res = await fetch("/api/theme/preset", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ presetId, mode }),
          });
          if (!res.ok) throw new Error("Failed to switch store design");
          const data = await res.json();
          setTheme(data.theme);
          setHasUnsavedChanges(false);
          setSuccessNotice(`Applied "${spec.name}" to your draft. Click Publish Live when ready!`);
        } catch (err: any) {
          setErrorNotice(err.message);
        } finally {
          setApplyingPresetId(null);
          setPendingConfirm(null);
        }
      },
    });
  };

  // Rollback Version
  const handleRollback = async (version: number) => {
    setRollingBackVersion(version);
    setErrorNotice(null);
    try {
      const res = await fetch("/api/theme/rollback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Restore failed");
      }
      const data = await res.json();
      setTheme(data.theme);
      setHasUnsavedChanges(false);
      setShowHistoryModal(false);
      setSuccessNotice(`Restored Version ${version} into your draft.`);
      fetchTheme();
    } catch (err: any) {
      setErrorNotice(err.message);
    } finally {
      setRollingBackVersion(null);
    }
  };

  // Media File Upload Handler
  const handleFileUpload = async (
    file: File,
    type: "logo" | "favicon" | "hero" | "banner",
    callback: (url: string) => void
  ) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);
    try {
      const res = await fetch("/api/theme/media", { method: "POST", body: formData });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Upload failed");
      }
      const data = await res.json();
      callback(data.asset.url);
      setSuccessNotice(`Uploaded ${data.asset.filename}`);
    } catch (err: any) {
      setErrorNotice(err.message);
    }
  };

  // Sections handlers
  const handleAddSection = (type: SectionType) => {
    if (!theme) return;
    const labelMap: Record<SectionType, { title: string; subtitle: string; config: Record<string, any> }> = {
      featured_products: { title: "Curated Showcase", subtitle: "Handpicked favorites from our catalog.", config: { limit: 8, columns: theme.styling?.gridColumns || 4 } },
      new_arrivals: { title: "New Arrivals", subtitle: "Fresh releases added for this season.", config: { limit: 4 } },
      best_sellers: { title: "Bestsellers", subtitle: "Popular items loved by customers.", config: { limit: 4 } },
      featured_categories: { title: "Shop by Category", subtitle: "Browse collections by type.", config: { limit: 6 } },
      promotional_banner: { title: "Seasonal Offer", subtitle: "Save up to 15% for a limited time.", config: { badge: "SPECIAL OFFER", headline: "Save 15% — Use Code WELCOME15", description: "Valid across all collections with fast shipping.", couponCode: "WELCOME15", ctaLabel: "Shop The Offer", ctaLink: "/products" } },
      split_promo_grid: { title: "Featured Collections", subtitle: "Seasonal highlights", config: { leftBadge: "FEATURED", leftTitle: "The Essential Edit", leftSubtitle: "Crafted for daily use.", leftCta: "Explore", leftHref: "/collections", rightBadge: "POPULAR", rightTitle: "New Season Icons", rightSubtitle: "Most-loved pieces.", rightCta: "Shop Now", rightHref: "/products" } },
      bento_showcase: { title: "Crafted for everyday life.", subtitle: "Explore our highlighted collections.", config: { eyebrow: "FEATURED SPOTLIGHT", canvasBg: "#111112" } },
      editorial_story: { title: "Our Story & Quality", subtitle: "How we make our products", config: { badge: "OUR STORY", headline: "Built Without Compromise.", paragraph: "Every item is carefully sourced, checked in small batches, and crafted to last." } },
      testimonials_row: { title: "Customer Reviews", subtitle: "Verified feedback from buyers", config: { eyebrow: "VERIFIED REVIEWS", items: [{ quote: "Great finish and quick delivery.", author: "Aarav M.", role: "Verified Buyer", rating: 5 }, { quote: "Clean packaging and lovely quality.", author: "Priya K.", role: "Repeat Customer", rating: 5 }] } },
      faq_accordion: { title: "Frequently Asked Questions", subtitle: "Shipping, returns & payment info.", config: { eyebrow: "HELP & FAQ", faqs: [{ q: "How fast is delivery?", a: "Orders ship within 24 hours and usually arrive in 2–4 business days." }, { q: "Are returns easy?", a: "Yes, we offer easy 14-day returns and exchanges." }, { q: "Is Cash on Delivery available?", a: "Yes, pay via UPI, cards, or Cash on Delivery." }] } },
      trust_benefits: { title: "Why Shop With Us", subtitle: "Our store guarantees", config: { items: [{ title: "Fast Delivery", desc: "Tracked express courier shipping." }, { title: "Quality Checked", desc: "Inspected carefully before dispatch." }, { title: "14-Day Returns", desc: "Simple exchanges & pickups." }, { title: "Safe Payments", desc: "UPI, Cards, Netbanking & COD." }] } },
      newsletter: { title: "Join Our Newsletter", subtitle: "Get early access to new drops and exclusive deals.", config: { eyebrow: "STAY UPDATED" } },
      hero_slider: { title: "Banner Slideshow", subtitle: "Top carousel section", config: {} },
      footer: { title: "Store Footer", subtitle: "Links & newsletter footer", config: {} },
    };
    const meta = labelMap[type];
    const current = theme.sections || [];
    const created: HomepageSection = {
      id: `sec_${type}_${Date.now()}`,
      type,
      title: meta.title,
      subtitle: meta.subtitle,
      isEnabled: true,
      displayOrder: current.length + 1,
      config: meta.config,
    };
    updateDraftTheme({ ...theme, sections: [...current, created] });
    setShowAddSectionModal(false);
    setEditingSection(created);
    setShowSectionModal(true);
    setSuccessNotice(`Added "${FRIENDLY_SECTION_META[type].label}". Edit its details below.`);
  };

  const handleDuplicateSection = (sec: HomepageSection) => {
    if (!theme) return;
    const current = theme.sections || [];
    const copy: HomepageSection = {
      ...sec,
      id: `${sec.id}_copy_${Date.now().toString().slice(-4)}`,
      title: `${sec.title} (Copy)`,
      displayOrder: current.length + 1,
      config: sec.config ? JSON.parse(JSON.stringify(sec.config)) : {},
    };
    updateDraftTheme({ ...theme, sections: [...current, copy] });
    setSuccessNotice(`Duplicated "${sec.title}". Remember to Save Draft or Publish Live.`);
  };

  const handleDeleteSection = (sectionId: string) => {
    if (!theme) return;
    const filtered = (theme.sections || [])
      .filter((s) => s.id !== sectionId)
      .map((s, idx) => ({ ...s, displayOrder: idx + 1 }));
    updateDraftTheme({ ...theme, sections: filtered });
    setSuccessNotice("Section removed. Click Save Draft or Publish Live when ready.");
  };

  const handleMoveSection = (index: number, direction: "up" | "down") => {
    if (!theme) return;
    const sections = [...(theme.sections || [])];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= sections.length) return;
    const temp = sections[index];
    sections[index] = sections[targetIdx];
    sections[targetIdx] = temp;
    updateDraftTheme({
      ...theme,
      sections: sections.map((s, idx) => ({ ...s, displayOrder: idx + 1 })),
    });
  };

  const handleToggleSection = (sectionId: string) => {
    if (!theme) return;
    updateDraftTheme({
      ...theme,
      sections: (theme.sections || []).map((sec) =>
        sec.id === sectionId ? { ...sec, isEnabled: !sec.isEnabled } : sec
      ),
    });
  };

  // Menu Navigation handlers
  const handleAddNavItem = () => {
    if (!theme || !newNavLabel.trim()) return;
    const items = [
      ...(theme.navigation?.menuItems || []),
      {
        id: `nav_${Date.now()}`,
        label: newNavLabel.trim(),
        href: newNavHref.trim() || "/products",
        badge: newNavBadge.trim() || undefined,
      },
    ];
    updateDraftTheme({ ...theme, navigation: { ...theme.navigation, menuItems: items } });
    setNewNavLabel("");
    setNewNavBadge("");
  };

  const handleRemoveNavItem = (id: string) => {
    if (!theme) return;
    const items = (theme.navigation?.menuItems || []).filter((item) => item.id !== id);
    updateDraftTheme({ ...theme, navigation: { ...theme.navigation, menuItems: items } });
  };

  const handleAddFooterColumn = () => {
    if (!theme) return;
    const cols = [
      ...(theme.footer?.columns || []),
      {
        id: `fcol_${Date.now()}`,
        title: "New Column",
        links: [{ id: `flink_${Date.now()}`, label: "Shop All", href: "/products" }],
      },
    ];
    updateDraftTheme({ ...theme, footer: { ...theme.footer, columns: cols } });
  };

  const handleRemoveFooterColumn = (colId: string) => {
    if (!theme) return;
    const cols = (theme.footer?.columns || []).filter((c) => c.id !== colId);
    updateDraftTheme({ ...theme, footer: { ...theme.footer, columns: cols } });
  };

  // Slide handlers
  const openNewSlideModal = () => {
    if (!theme) return;
    const currentCount = theme.heroSlider?.slides?.length || 0;
    setEditingSlide({
      id: `slide_${Date.now()}`,
      isActive: true,
      displayOrder: currentCount + 1,
      heading: `Featured Drop ${currentCount + 1}`,
      subheading: "NEW ARRIVAL",
      description: "Discover handcrafted picks with quick doorstep delivery.",
      ctaLabel: "Shop Collection",
      ctaDestination: "/products",
      desktopImageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80",
      mobileImageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80",
      textAlignment: "left",
      overlayColor: "#0B0F19",
      overlayOpacity: 40,
      textColor: "#F9FAFB",
      buttonBgColor: theme.colors.brandPrimary || "#10B981",
      buttonTextColor: "#FFFFFF",
      badge: "Featured",
    });
    setIsNewSlide(true);
    setShowSlideModal(true);
  };

  const handleSaveSlide = () => {
    if (!editingSlide || !theme) return;
    const slides = [...(theme.heroSlider?.slides || [])];
    if (isNewSlide) {
      slides.push(editingSlide);
    } else {
      const idx = slides.findIndex((s) => s.id === editingSlide.id);
      if (idx !== -1) slides[idx] = editingSlide;
    }
    updateDraftTheme({
      ...theme,
      heroSlider: { ...theme.heroSlider, slides },
    });
    setShowSlideModal(false);
    setSuccessNotice(`Updated banner "${editingSlide.heading}".`);
  };

  const handleDeleteSlide = (slideId: string) => {
    if (!theme) return;
    setPendingConfirm({
      title: "Remove This Banner Slide?",
      description: "This slide will be removed from your top hero slideshow.",
      confirmLabel: "Remove Slide",
      confirmTone: "danger",
      action: () => {
        const updatedSlides = (theme.heroSlider?.slides || [])
          .filter((s) => s.id !== slideId)
          .map((s, idx) => ({ ...s, displayOrder: idx + 1 }));
        updateDraftTheme({
          ...theme,
          heroSlider: { ...theme.heroSlider, slides: updatedSlides },
        });
        setPendingConfirm(null);
        setSuccessNotice("Banner slide removed.");
      },
    });
  };

  const handleDuplicateSlide = (slide: HeroSlide) => {
    if (!theme) return;
    const slides = theme.heroSlider?.slides || [];
    updateDraftTheme({
      ...theme,
      heroSlider: {
        ...theme.heroSlider,
        slides: [
          ...slides,
          {
            ...slide,
            id: `slide_dup_${Date.now()}`,
            displayOrder: slides.length + 1,
            heading: `${slide.heading} (Copy)`,
          },
        ],
      },
    });
    setSuccessNotice("Banner slide duplicated.");
  };

  const handleMoveSlide = (index: number, direction: "up" | "down") => {
    if (!theme) return;
    const slides = [...(theme.heroSlider?.slides || [])];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= slides.length) return;
    const temp = slides[index];
    slides[index] = slides[targetIdx];
    slides[targetIdx] = temp;
    updateDraftTheme({
      ...theme,
      heroSlider: {
        ...theme.heroSlider,
        slides: slides.map((s, idx) => ({ ...s, displayOrder: idx + 1 })),
      },
    });
  };

  if (loading || !theme) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <RefreshIcon className="animate-spin text-emerald-600" size={28} />
        <p className="text-slate-600 text-sm font-medium">Loading Store Design Studio...</p>
      </div>
    );
  }

  const slides = theme.heroSlider?.slides || [];
  const tabs: { id: AppearanceTab; label: string; icon: any }[] = [
    { id: "themes", label: "Store Themes", icon: PaletteIcon },
    { id: "identity", label: "Brand & Logo", icon: ImageIcon },
    { id: "colors", label: "Colors", icon: SlidersIcon },
    { id: "typography", label: "Fonts & Style", icon: TypeIcon },
    { id: "navigation", label: "Menu & Promo", icon: LayoutIcon },
    { id: "slider", label: `Banners (${slides.length})`, icon: ImageIcon },
    { id: "sections", label: `Sections (${theme.sections?.length || 0})`, icon: LayoutIcon },
    { id: "footer", label: "Footer & Domain", icon: GlobeIcon },
    { id: "preview", label: "Live Preview", icon: EyeIcon },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-5 pb-20">
      {/* Clean Top Action Studio Header */}
      <div className={`${CARD_CLS} p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4`}>
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              <PaletteIcon className="text-emerald-600" size={22} />
              Store Design Studio
            </h1>
            <Badge variant={theme.status === "published" ? "published" : "draft"}>
              {theme.status === "published" ? `Live • v${theme.version}` : `Draft • v${theme.version}`}
            </Badge>
            <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full border border-slate-200">
              Active Style: {theme.presetName || "Crescendo"}
            </span>
            {hasUnsavedChanges && (
              <span className="text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-0.5 rounded-full">
                Unsaved edits
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Pick a ready-made store look, add your logo and banners, and publish live — no coding required.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowHistoryModal(true)}
            className={BTN_SECONDARY_CLS}
          >
            <RefreshIcon size={14} />
            Versions ({history.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("preview")}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition cursor-pointer ${
              activeTab === "preview"
                ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-2xs"
            }`}
          >
            <EyeIcon size={14} />
            Live Preview
          </button>

          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={saving}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border transition cursor-pointer disabled:opacity-50 ${
              hasUnsavedChanges
                ? "bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-300 shadow-2xs"
                : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-2xs"
            }`}
          >
            {saving ? <RefreshIcon className="animate-spin" size={14} /> : <CheckCircleIcon size={14} />}
            {saving ? "Saving..." : "Save Draft"}
          </button>

          <button
            type="button"
            onClick={handleRequestPublish}
            disabled={publishing}
            className={BTN_PRIMARY_CLS}
          >
            {publishing ? <RefreshIcon className="animate-spin" size={14} /> : <CheckIcon size={14} />}
            {publishing ? "Publishing..." : "Publish Live"}
          </button>
        </div>
      </div>

      {/* Friendly Guided Quick Steps */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-500">Quick Setup Guide:</span>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
          {[
            { num: "1", label: "Choose a Theme", tab: "themes" as AppearanceTab },
            { num: "2", label: "Add Logo & Name", tab: "identity" as AppearanceTab },
            { num: "3", label: "Edit Top Banners", tab: "slider" as AppearanceTab },
            { num: "4", label: "Check Live Preview", tab: "preview" as AppearanceTab },
          ].map((step) => (
            <button
              key={step.num}
              type="button"
              onClick={() => setActiveTab(step.tab)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full transition cursor-pointer ${
                activeTab === step.tab
                  ? "bg-emerald-50 text-emerald-700 font-semibold"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center justify-center">
                {step.num}
              </span>
              {step.label}
            </button>
          ))}
        </div>
      </div>

      {/* Feedback Banners */}
      {successNotice && (
        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex items-center gap-3 text-emerald-800 text-xs font-medium shadow-2xs">
          <CheckCircleIcon size={18} className="text-emerald-600 shrink-0" />
          <span>{successNotice}</span>
        </div>
      )}
      {errorNotice && (
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl flex items-center gap-3 text-rose-800 text-xs font-medium shadow-2xs">
          <AlertTriangleIcon size={18} className="text-rose-600 shrink-0" />
          <span>{errorNotice}</span>
        </div>
      )}

      {/* Clean White Pill Navigation Tabs (Fits cleanly without horizontal clipping) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-1.5 shadow-2xs">
        <div className="flex flex-wrap items-center gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? "bg-slate-900 text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === "themes" && (
        <ThemeTemplatesTab
          theme={theme}
          selectedCategory={selectedPresetCategory}
          onSelectCategory={setSelectedPresetCategory}
          onApplyPreset={handleRequestApplyPreset}
          previewData={previewData}
          applyingPresetId={applyingPresetId}
        />
      )}

      {(activeTab === "identity" ||
        activeTab === "colors" ||
        activeTab === "typography" ||
        activeTab === "navigation" ||
        activeTab === "footer") && (
        <StyleAndBrandTabs
          activeTab={activeTab}
          theme={theme}
          onChangeTheme={updateDraftTheme}
          onUploadFile={handleFileUpload}
          newNavLabel={newNavLabel}
          setNewNavLabel={setNewNavLabel}
          newNavHref={newNavHref}
          setNewNavHref={setNewNavHref}
          newNavBadge={newNavBadge}
          setNewNavBadge={setNewNavBadge}
          onAddNavItem={handleAddNavItem}
          onRemoveNavItem={handleRemoveNavItem}
          onAddFooterColumn={handleAddFooterColumn}
          onRemoveFooterColumn={handleRemoveFooterColumn}
        />
      )}

      {activeTab === "slider" && (
        <HeroBannersTab
          slides={slides}
          onAddSlide={openNewSlideModal}
          onEditSlide={(slide) => {
            setEditingSlide({ ...slide });
            setIsNewSlide(false);
            setShowSlideModal(true);
          }}
          onDuplicateSlide={handleDuplicateSlide}
          onDeleteSlide={handleDeleteSlide}
          onMoveSlide={handleMoveSlide}
        />
      )}

      {activeTab === "sections" && (
        <PageSectionsTab
          sections={theme.sections || []}
          onOpenAddModal={() => setShowAddSectionModal(true)}
          onEditSection={(sec) => {
            setEditingSection({
              ...sec,
              config: sec.config ? JSON.parse(JSON.stringify(sec.config)) : {},
            });
            setShowSectionModal(true);
          }}
          onDuplicateSection={handleDuplicateSection}
          onDeleteSection={handleDeleteSection}
          onToggleSection={handleToggleSection}
          onMoveSection={handleMoveSection}
        />
      )}

      {activeTab === "preview" && (
        <div className="space-y-4">
          <div className={`${CARD_CLS} px-5 py-3.5 flex flex-wrap items-center justify-between gap-3`}>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-700">Screen Size:</span>
              <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
                {(["desktop", "tablet", "mobile"] as const).map((dev) => (
                  <button
                    key={dev}
                    type="button"
                    onClick={() => setPreviewDevice(dev)}
                    className={`px-3 py-1 text-xs font-semibold capitalize rounded-md transition cursor-pointer ${
                      previewDevice === dev
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    {dev}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs text-slate-500">
              Previewing: <strong className="text-slate-900">{theme.presetName}</strong>
            </div>
          </div>

          <div className="flex justify-center bg-slate-200/70 border border-slate-200 p-4 sm:p-6 rounded-2xl min-h-[700px] overflow-x-auto">
            <div
              className={`transition-all duration-300 shadow-2xl rounded-xl overflow-hidden border border-slate-300 bg-white flex flex-col ${
                previewDevice === "desktop"
                  ? "w-full max-w-[1200px]"
                  : previewDevice === "tablet"
                    ? "w-[768px]"
                    : "w-[375px]"
              }`}
            >
              <StorefrontThemeRenderer
                theme={theme as any}
                categories={previewData.categories}
                products={previewData.products}
                isMerchantPreview={true}
              />
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {showSlideModal && editingSlide && (
        <SlideEditorModal
          slide={editingSlide}
          isNew={isNewSlide}
          onChange={setEditingSlide}
          onClose={() => setShowSlideModal(false)}
          onSave={handleSaveSlide}
          onUploadFile={handleFileUpload}
        />
      )}

      {showAddSectionModal && (
        <AddSectionPickerModal
          onSelect={handleAddSection}
          onClose={() => setShowAddSectionModal(false)}
        />
      )}

      {showSectionModal && editingSection && (
        <SectionEditorModal
          section={editingSection}
          onChange={setEditingSection}
          onClose={() => setShowSectionModal(false)}
          onSave={() => {
            if (!theme || !editingSection) return;
            updateDraftTheme({
              ...theme,
              sections: (theme.sections || []).map((s) =>
                s.id === editingSection.id ? editingSection : s
              ),
            });
            setShowSectionModal(false);
            setSuccessNotice(`Updated "${editingSection.title}".`);
          }}
          onUploadFile={handleFileUpload}
        />
      )}

      {showHistoryModal && (
        <VersionHistoryModal
          history={history}
          rollingBackVersion={rollingBackVersion}
          onRestore={(version) => {
            setPendingConfirm({
              title: `Restore Version ${version}?`,
              description: `Your draft design will switch back to Version ${version}. You can preview it before publishing live.`,
              safeNote: "Your products, prices, and customer orders will not change.",
              confirmLabel: `Restore Version ${version}`,
              confirmTone: "dark",
              action: async () => {
                setPendingConfirm(null);
                await handleRollback(version);
              },
            });
          }}
          onClose={() => setShowHistoryModal(false)}
        />
      )}

      {pendingConfirm && (
        <ConfirmDialogModal
          title={pendingConfirm.title}
          description={pendingConfirm.description}
          safeNote={pendingConfirm.safeNote}
          confirmLabel={pendingConfirm.confirmLabel}
          confirmTone={pendingConfirm.confirmTone}
          busy={publishing || Boolean(applyingPresetId)}
          onConfirm={() => pendingConfirm.action()}
          onCancel={() => setPendingConfirm(null)}
        />
      )}
    </div>
  );
}
