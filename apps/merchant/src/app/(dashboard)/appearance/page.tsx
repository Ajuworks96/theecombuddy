"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  PaletteIcon,
  TypeIcon,
  SlidersIcon,
  LayoutIcon,
  ImageIcon,
  PlusIcon,
  TrashIcon,
  EditIcon,
  CopyIcon,
  CheckCircleIcon,
  AlertTriangleIcon,
  RefreshIcon,
  EyeIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MoveUpIcon,
  MoveDownIcon,
  UploadCloudIcon,
  XIcon,
  CheckIcon,
} from "@/components/icons";
import { Badge } from "@/components/badge";
import { THEME_PRESET_SPECS, StorefrontThemeRenderer } from "@the-ecom-buddy/ui";
import type { HeroSlide, HomepageSection, SectionType, ThemeConfig, ThemePresetId, ThemeVersionRecord } from "@the-ecom-buddy/types";

export default function AppearancePage() {
  const [activeTab, setActiveTab] = useState<
    "themes" | "identity" | "colors" | "typography" | "navigation" | "slider" | "sections" | "footer" | "preview"
  >("themes");

  // State
  const [theme, setTheme] = useState<ThemeConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // History & Rollback modal
  const [history, setHistory] = useState<ThemeVersionRecord[]>([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [rollingBackVersion, setRollingBackVersion] = useState<number | null>(null);

  // Slide Editor modal
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);
  const [isNewSlide, setIsNewSlide] = useState(false);
  const [showSlideModal, setShowSlideModal] = useState(false);

  // Preview Mode
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [previewSlideIndex, setPreviewSlideIndex] = useState(0);
  const [selectedPresetCategory, setSelectedPresetCategory] = useState<string>("All");
  const [editingSection, setEditingSection] = useState<HomepageSection | null>(null);
  const [showSectionModal, setShowSectionModal] = useState(false);
  const [showAddSectionModal, setShowAddSectionModal] = useState(false);
  const [newNavLabel, setNewNavLabel] = useState("");
  const [newNavHref, setNewNavHref] = useState("/products");
  const [newNavBadge, setNewNavBadge] = useState("");
  const [previewData, setPreviewData] = useState<{ categories: any[]; products: any[] }>({
    categories: [],
    products: [],
  });

  // Fetch Theme
  const fetchTheme = useCallback(async () => {
    setLoading(true);
    setErrorNotice(null);
    try {
      const res = await fetch("/api/theme?status=draft");
      if (!res.ok) throw new Error(`Failed to load theme configuration (HTTP ${res.status})`);
      const data = await res.json();
      setTheme(data.theme);
      setHistory(data.history || []);
    } catch (err: any) {
      setErrorNotice(err.message || "Failed to load theme settings");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch Preview Data (Real categories & products)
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
      // preview meta optional
    }
  }, []);

  useEffect(() => {
    fetchTheme();
    fetchPreviewMeta();
  }, [fetchTheme, fetchPreviewMeta]);

  // Notice timer
  useEffect(() => {
    if (successNotice) {
      const timer = setTimeout(() => setSuccessNotice(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successNotice]);

  // Save Draft
  const handleSaveDraft = async () => {
    if (!theme) return;
    setSaving(true);
    setErrorNotice(null);
    try {
      const res = await fetch("/api/theme", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(theme),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || `Failed to save draft (HTTP ${res.status})`);
      }
      const data = await res.json();
      setTheme(data.theme);
      setSuccessNotice("Draft changes saved successfully to database!");
    } catch (err: any) {
      setErrorNotice(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Publish Changes
  const handlePublish = async () => {
    if (!confirm("Are you sure you want to publish these changes? This will create a new live theme version.")) {
      return;
    }
    setPublishing(true);
    setErrorNotice(null);
    try {
      const res = await fetch("/api/theme/publish", { method: "POST" });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || `Publish failed (HTTP ${res.status})`);
      }
      const data = await res.json();
      setTheme(data.theme);
      setSuccessNotice(`Theme published live as Version ${data.theme.version}!`);
      fetchTheme();
    } catch (err: any) {
      setErrorNotice(err.message);
    } finally {
      setPublishing(false);
    }
  };

  // Apply Preset
  const handleAddSection = (type: SectionType) => {
    if (!theme) return;
    const labelMap: Record<SectionType, { title: string; subtitle: string; config: Record<string, any> }> = {
      featured_products: { title: "Curated Showcase", subtitle: "Handpicked highlights from our catalog.", config: { limit: 8, columns: theme.styling?.gridColumns || 4 } },
      new_arrivals: { title: "New Arrivals", subtitle: "Fresh releases crafted for this season.", config: { limit: 4 } },
      best_sellers: { title: "Bestsellers", subtitle: "Signature favourites loved by our customers.", config: { limit: 4 } },
      featured_categories: { title: "Shop by Category", subtitle: "Explore departments tailored to your lifestyle.", config: { limit: 6 } },
      promotional_banner: { title: "Seasonal Archive Sale", subtitle: "Save up to 20% for a limited window.", config: { badge: "SEASONAL OFFER", headline: "Unlock 15% Off — Code WELCOME15", description: "Valid across all flagship collections with complimentary express shipping.", couponCode: "WELCOME15", ctaLabel: "Shop The Offer", ctaLink: "/products" } },
      split_promo_grid: { title: "Dual Lookbook Spotlight", subtitle: "Seasonal editorial highlights", config: { leftEyebrow: "CAPSULE 01", leftTitle: "The Essential Edit", leftSubtitle: "Crafted for timeless utility.", leftCtaLabel: "Explore", leftCtaLink: "/collections", rightEyebrow: "LIMITED DROP", rightTitle: "New Season Icons", rightSubtitle: "Elevated texture and form.", rightCtaLabel: "Shop Now", rightCtaLink: "/products" } },
      bento_showcase: { title: "Designed for enduring daily objects.", subtitle: "Explore flagship capsules across skincare, studio acoustics, copperware, and linen.", config: { eyebrow: "CARBON ARCHIVE BENTO", canvasBg: "#111112" } },
      editorial_story: { title: "Our Story & Craftsmanship", subtitle: "Philosophy & Provenance", config: { badge: "HERITAGE", headline: "Built Without Compromise.", paragraph: "Every piece is thoughtfully sourced, inspected in small batches, and engineered for daily endurance." } },
      testimonials_row: { title: "Trusted by Thousands", subtitle: "Verified customer reviews from recent orders", config: { eyebrow: "VERIFIED REVIEWS", items: [{ quote: "Remarkable finish and fast doorstep delivery. Feels even better in person.", author: "Aarav M.", role: "Verified Buyer", rating: 5 }, { quote: "Clean packaging, authentic craftsmanship, and responsive support.", author: "Priya K.", role: "Repeat Customer", rating: 5 }, { quote: "Best value in its category—instantly became my everyday favorite.", author: "Rohan S.", role: "Verified Buyer", rating: 5 }] } },
      faq_accordion: { title: "Frequently Asked Questions", subtitle: "Shipping, warranty, exchanges & care.", config: { eyebrow: "SUPPORT", faqs: [{ q: "How fast is express delivery?", a: "Orders ship within 24 hours from our fulfillment hub and arrive in 2–4 business days." }, { q: "What is your return & exchange policy?", a: "We offer hassle-free 14-day exchanges and returns on all unworn/unused items." }, { q: "Are Cash on Delivery & international cards supported?", a: "Yes! Pay seamlessly via UPI, cards, netbanking, international currencies, or Cash on Delivery." }] } },
      trust_benefits: { title: "Brand Commitments", subtitle: "Customer confidence guarantees", config: { items: [{ title: "Complimentary Shipping", desc: "Tracked express courier delivery across India & worldwide." }, { title: "Verified Craftsmanship", desc: "Passed through multi-point quality control before dispatch." }, { title: "14-Day Easy Returns", desc: "Simple doorstep pickups with instant store credit or refund." }, { title: "Encrypted Payments", desc: "256-bit SSL secured checkout supporting UPI, Cards & COD." }] } },
      newsletter: { title: "Join The Private List", subtitle: "Early access to drops, restocks, and private member invitations.", config: { eyebrow: "COMMUNITY & DISPATCHES" } },
      hero_slider: { title: "Secondary Spotlight Slider", subtitle: "Carousel section", config: {} },
      footer: { title: "Storefront Footer", subtitle: "Navigation columns & newsletter footer", config: {} },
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
    setTheme({ ...theme, sections: [...current, created] });
    setShowAddSectionModal(false);
    setEditingSection(created);
    setShowSectionModal(true);
    setSuccessNotice(`Added '${created.title}' block. Customize its content and click Save Draft / Publish.`);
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
    setTheme({ ...theme, sections: [...current, copy] });
    setSuccessNotice(`Duplicated section '${sec.title}'. Click Save Draft to persist.`);
  };

  const handleDeleteSection = (sectionId: string) => {
    if (!theme) return;
    const filtered = (theme.sections || [])
      .filter((s) => s.id !== sectionId)
      .map((s, idx) => ({ ...s, displayOrder: idx + 1 }));
    setTheme({ ...theme, sections: filtered });
    setSuccessNotice("Section removed. Click Save Draft or Publish to update storefront.");
  };

  const openSectionEditor = (sec: HomepageSection) => {
    setEditingSection({
      ...sec,
      config: sec.config ? JSON.parse(JSON.stringify(sec.config)) : {},
    });
    setShowSectionModal(true);
  };

  const handleSaveSectionModal = () => {
    if (!theme || !editingSection) return;
    const nextSections = (theme.sections || []).map((s) =>
      s.id === editingSection.id ? editingSection : s
    );
    setTheme({ ...theme, sections: nextSections });
    setShowSectionModal(false);
    setSuccessNotice(`Updated '${editingSection.title}' section. Click Save Draft or Publish Live to save.`);
  };

  const handleAddNavItem = () => {
    if (!theme || !newNavLabel.trim()) return;
    const items = [...(theme.navigation?.menuItems || [])];
    items.push({
      id: `nav_${Date.now()}`,
      label: newNavLabel.trim(),
      href: newNavHref.trim() || "/products",
      badge: newNavBadge.trim() || undefined,
    });
    setTheme({ ...theme, navigation: { ...theme.navigation, menuItems: items } });
    setNewNavLabel("");
    setNewNavBadge("");
  };

  const handleRemoveNavItem = (id: string) => {
    if (!theme) return;
    const items = (theme.navigation?.menuItems || []).filter((item) => item.id !== id);
    setTheme({ ...theme, navigation: { ...theme.navigation, menuItems: items } });
  };

  const handleAddFooterColumn = () => {
    if (!theme) return;
    const cols = [...(theme.footer?.columns || [])];
    cols.push({
      id: `fcol_${Date.now()}`,
      title: "New Column",
      links: [{ id: `flink_${Date.now()}`, label: "Shop All", href: "/products" }],
    });
    setTheme({ ...theme, footer: { ...theme.footer, columns: cols } });
  };

  const handleRemoveFooterColumn = (colId: string) => {
    if (!theme) return;
    const cols = (theme.footer?.columns || []).filter((c) => c.id !== colId);
    setTheme({ ...theme, footer: { ...theme.footer, columns: cols } });
  };

  const handleApplyPreset = async (presetId: ThemePresetId, mode: "full" | "style_only" = "full") => {
    const modeLabel =
      mode === "full"
        ? "replace palette, typography, layout, hero campaign & homepage sections with this full industry store template"
        : "update colors, fonts & structural layout while keeping your current sections and hero slides";
    if (!confirm(`Apply '${THEME_PRESET_SPECS[presetId].name}' (${mode === "full" ? "Full Template" : "Style Only"})? This will ${modeLabel}.`)) {
      return;
    }
    setErrorNotice(null);
    try {
      const res = await fetch("/api/theme/preset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ presetId, mode }),
      });
      if (!res.ok) throw new Error("Failed to apply preset");
      const data = await res.json();
      setTheme(data.theme);
      setSuccessNotice(`Applied preset '${THEME_PRESET_SPECS[presetId].name}'!`);
    } catch (err: any) {
      setErrorNotice(err.message);
    }
  };

  // Rollback to Version
  const handleRollback = async (version: number) => {
    if (!confirm(`Rollback theme to Version ${version}? This will restore its colors, sections, and slides as your active draft.`)) {
      return;
    }
    setRollingBackVersion(version);
    setErrorNotice(null);
    try {
      const res = await fetch("/api/theme/rollback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Rollback failed");
      }
      const data = await res.json();
      setTheme(data.theme);
      setShowHistoryModal(false);
      setSuccessNotice(`Rolled back successfully to Version ${version}!`);
      fetchTheme();
    } catch (err: any) {
      setErrorNotice(err.message);
    } finally {
      setRollingBackVersion(null);
    }
  };

  // File Upload Handler (Logo, Favicon, Hero images)
  const handleFileUpload = async (file: File, type: "logo" | "favicon" | "hero" | "banner", callback: (url: string) => void) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);
    try {
      const res = await fetch("/api/theme/media", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Upload failed");
      }
      const data = await res.json();
      callback(data.asset.url);
      setSuccessNotice(`Uploaded ${type} asset: ${data.asset.filename}`);
    } catch (err: any) {
      setErrorNotice(err.message);
    }
  };

  // --------------------------------------------------------------------------
  // SLIDE MANAGEMENT HANDLERS
  // --------------------------------------------------------------------------
  const openNewSlideModal = () => {
    if (!theme) return;
    const currentCount = theme.heroSlider?.slides?.length || 0;
    const newSlide: HeroSlide = {
      id: `slide_${Date.now()}`,
      isActive: true,
      displayOrder: currentCount + 1,
      heading: `Exclusive Collection Slide ${currentCount + 1}`,
      subheading: "LIMITED EDITION",
      description: "Discover handcrafted premium selections with doorstep delivery across India.",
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
      badge: "New Release",
    };
    setEditingSlide(newSlide);
    setIsNewSlide(true);
    setShowSlideModal(true);
  };

  const openEditSlideModal = (slide: HeroSlide) => {
    setEditingSlide({ ...slide });
    setIsNewSlide(false);
    setShowSlideModal(true);
  };

  const handleSaveSlide = async () => {
    if (!editingSlide || !theme) return;
    try {
      let updatedSlides = [...(theme.heroSlider?.slides || [])];
      if (isNewSlide) {
        updatedSlides.push(editingSlide);
      } else {
        const idx = updatedSlides.findIndex((s) => s.id === editingSlide.id);
        if (idx !== -1) updatedSlides[idx] = editingSlide;
      }
      setTheme({
        ...theme,
        heroSlider: {
          ...theme.heroSlider,
          slides: updatedSlides,
        },
      });
      setShowSlideModal(false);
      setSuccessNotice(`Slide '${editingSlide.heading}' saved locally. Click 'Save Draft' to persist.`);
    } catch (err: any) {
      setErrorNotice(err.message);
    }
  };

  const handleDeleteSlide = (slideId: string) => {
    if (!theme) return;
    if (!confirm("Are you sure you want to delete this slide?")) return;
    const updatedSlides = (theme.heroSlider?.slides || [])
      .filter((s) => s.id !== slideId)
      .map((s, idx) => ({ ...s, displayOrder: idx + 1 }));
    setTheme({
      ...theme,
      heroSlider: {
        ...theme.heroSlider,
        slides: updatedSlides,
      },
    });
    setSuccessNotice("Slide removed. Remember to Save Draft.");
  };

  const handleDuplicateSlide = (slide: HeroSlide) => {
    if (!theme) return;
    const slides = theme.heroSlider?.slides || [];
    const duplicated: HeroSlide = {
      ...slide,
      id: `slide_dup_${Date.now()}`,
      displayOrder: slides.length + 1,
      heading: `${slide.heading} (Copy)`,
    };
    setTheme({
      ...theme,
      heroSlider: {
        ...theme.heroSlider,
        slides: [...slides, duplicated],
      },
    });
    setSuccessNotice("Slide duplicated! Unlimited slides supported.");
  };

  const handleMoveSlide = (index: number, direction: "up" | "down") => {
    if (!theme) return;
    const slides = [...(theme.heroSlider?.slides || [])];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= slides.length) return;
    const temp = slides[index];
    slides[index] = slides[targetIdx];
    slides[targetIdx] = temp;
    const reordered = slides.map((s, idx) => ({ ...s, displayOrder: idx + 1 }));
    setTheme({
      ...theme,
      heroSlider: {
        ...theme.heroSlider,
        slides: reordered,
      },
    });
  };

  // --------------------------------------------------------------------------
  // SECTION MANAGEMENT HANDLERS
  // --------------------------------------------------------------------------
  const handleToggleSection = (sectionId: string) => {
    if (!theme) return;
    const sections = (theme.sections || []).map((sec) =>
      sec.id === sectionId ? { ...sec, isEnabled: !sec.isEnabled } : sec
    );
    setTheme({ ...theme, sections });
  };

  const handleMoveSection = (index: number, direction: "up" | "down") => {
    if (!theme) return;
    const sections = [...(theme.sections || [])];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= sections.length) return;
    const temp = sections[index];
    sections[index] = sections[targetIdx];
    sections[targetIdx] = temp;
    const reordered = sections.map((s, idx) => ({ ...s, displayOrder: idx + 1 }));
    setTheme({ ...theme, sections: reordered });
  };

  if (loading || !theme) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <RefreshIcon className="animate-spin text-emerald-400" size={32} />
        <p className="text-slate-400 font-mono text-sm">Loading Store Appearance & Theme Architecture...</p>
      </div>
    );
  }

  const slides = theme.heroSlider?.slides || [];
  const currentPreviewSlide = slides[previewSlideIndex] || slides[0];

  return (
    <div className="space-y-6 pb-20">
      {/* Top Banner / Breadcrumb & Actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-slate-900/90 border border-slate-800 p-6 rounded-xl backdrop-blur-md">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <PaletteIcon className="text-emerald-400" size={24} />
              Store Appearance & White-Label Theme
            </h1>
            <Badge
              variant={theme.status === "published" ? "success" : "warning"}
              className="font-mono text-xs uppercase"
            >
              {theme.status === "published" ? `Live v${theme.version}` : `Draft v${theme.version}`}
            </Badge>
            <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
              Preset: {theme.presetName || "Crescendo"}
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Independently self-hosted white-label customizer. Configure branding, typography, 6 default hero slides (with unlimited additions), and homepage sections without editing code.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowHistoryModal(true)}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition flex items-center gap-1.5"
          >
            <RefreshIcon size={14} />
            Version History ({history.length})
          </button>
          <button
            onClick={() => setActiveTab("preview")}
            className={`px-3 py-2 text-xs font-medium rounded-lg border transition flex items-center gap-1.5 ${activeTab === "preview"
              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
              : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700"
              }`}
          >
            <EyeIcon size={14} />
            Preview
          </button>
          <button
            onClick={handleSaveDraft}
            disabled={saving}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white text-xs font-semibold rounded-lg border border-slate-600 transition flex items-center gap-1.5"
          >
            {saving ? <RefreshIcon className="animate-spin" size={14} /> : <CheckCircleIcon size={14} />}
            {saving ? "Saving..." : "Save Draft"}
          </button>
          <button
            onClick={handlePublish}
            disabled={publishing}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-lg shadow-emerald-900/30 transition flex items-center gap-1.5"
          >
            {publishing ? <RefreshIcon className="animate-spin" size={14} /> : <CheckIcon size={14} />}
            {publishing ? "Publishing..." : "Publish Changes"}
          </button>
        </div>
      </div>

      {/* Alert Notices */}
      {successNotice && (
        <div className="bg-emerald-950/80 border border-emerald-500/50 p-4 rounded-xl flex items-center gap-3 text-emerald-200 text-sm">
          <CheckCircleIcon size={18} className="text-emerald-400 shrink-0" />
          <span>{successNotice}</span>
        </div>
      )}
      {errorNotice && (
        <div className="bg-rose-950/80 border border-rose-500/50 p-4 rounded-xl flex items-center gap-3 text-rose-200 text-sm">
          <AlertTriangleIcon size={18} className="text-rose-400 shrink-0" />
          <span>{errorNotice}</span>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-800 overflow-x-auto space-x-1 no-scrollbar">
        {[
          { id: "themes", label: "Theme Presets", icon: PaletteIcon },
          { id: "identity", label: "Store Identity", icon: ImageIcon },
          { id: "colors", label: "Colors & Tokens", icon: SlidersIcon },
          { id: "typography", label: "Typography & Shape", icon: TypeIcon },
          { id: "navigation", label: "Header & Nav", icon: LayoutIcon },
          { id: "slider", label: `Hero Slider (${slides.length})`, icon: ImageIcon },
          { id: "sections", label: `Homepage Sections (${theme.sections?.length || 0})`, icon: LayoutIcon },
          { id: "footer", label: "Footer & Domain", icon: CheckCircleIcon },
          { id: "preview", label: "Live Preview", icon: EyeIcon },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-medium whitespace-nowrap border-b-2 transition ${isActive
                ? "border-emerald-500 text-emerald-400 bg-emerald-500/5"
                : "border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700"
                }`}
            >
              <Icon size={15} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: THEME STORE & TEMPLATES */}
      {/* ==================================================================== */}
      {activeTab === "themes" && (
        <div className="space-y-6">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl">
            <div>
              <h2 className="text-sm font-bold text-white">Real-World Storefront Templates ({Object.keys(THEME_PRESET_SPECS).length})</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Each template applies a distinct layout architecture, typography, color contrast system, and curated section lineup.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["All", ...Array.from(new Set(Object.values(THEME_PRESET_SPECS).map((s) => s.category)))].map((cat) => {
                const active = selectedPresetCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedPresetCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${active
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700 hover:text-white"
                      }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {(Object.keys(THEME_PRESET_SPECS) as ThemePresetId[])
              .filter((id) => selectedPresetCategory === "All" || THEME_PRESET_SPECS[id].category === selectedPresetCategory)
              .map((presetId) => {
                const spec = THEME_PRESET_SPECS[presetId];
                const isSelected = theme.presetId === presetId;
                return (
                  <div
                    key={presetId}
                    className={`bg-slate-900 border rounded-xl overflow-hidden flex flex-col justify-between transition-all ${isSelected
                      ? "border-emerald-500 ring-2 ring-emerald-500/20 shadow-lg shadow-emerald-950/40"
                      : "border-slate-800 hover:border-slate-700"
                      }`}
                  >
                    {/* Live Wireframe Visual Architecture Preview */}
                    <div
                      className="p-4 border-b border-slate-800/80"
                      style={{ backgroundColor: spec.defaultColors.surfaceBase }}
                    >
                      <div
                        className="rounded-lg border overflow-hidden shadow-sm"
                        style={{ borderColor: spec.defaultColors.borderSubtle, backgroundColor: spec.defaultColors.surfaceBase }}
                      >
                        {/* Wireframe Header */}
                        <div
                          className="px-3 py-2 flex items-center justify-between border-b"
                          style={{ backgroundColor: spec.defaultColors.headerBg, borderColor: spec.defaultColors.borderSubtle }}
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: spec.defaultColors.brandPrimary }} />
                            <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: spec.defaultColors.headerText }}>
                              {spec.name.split(" ")[0]}
                            </span>
                          </div>
                          <div className="flex gap-1">
                            <span className="w-4 h-1 rounded-full opacity-50" style={{ backgroundColor: spec.defaultColors.headerText }} />
                            <span className="w-4 h-1 rounded-full opacity-50" style={{ backgroundColor: spec.defaultColors.headerText }} />
                            <span className="w-4 h-1 rounded-full opacity-50" style={{ backgroundColor: spec.defaultColors.headerText }} />
                          </div>
                        </div>

                        {/* Wireframe Hero matching heroStyle */}
                        <div className="p-2.5">
                          {spec.heroStyle === "split_showcase" && (
                            <div className="grid grid-cols-2 gap-2 items-center h-20">
                              <div className="space-y-1.5">
                                <div className="h-2 w-16 rounded" style={{ backgroundColor: spec.defaultColors.textPrimary }} />
                                <div className="h-1.5 w-20 rounded opacity-45" style={{ backgroundColor: spec.defaultColors.textSecondary }} />
                                <div className="h-4 w-12 rounded" style={{ backgroundColor: spec.defaultColors.brandPrimary }} />
                              </div>
                              <div className="h-full rounded-lg border" style={{ backgroundColor: spec.defaultColors.surfaceMuted, borderColor: spec.defaultColors.borderSubtle }} />
                            </div>
                          )}
                          {spec.heroStyle === "bold_drop" && (
                            <div className="h-20 rounded-lg flex flex-col items-center justify-center p-2 text-center border" style={{ backgroundColor: spec.defaultColors.surfaceInverted, borderColor: spec.defaultColors.borderSubtle }}>
                              <div className="h-2 w-24 rounded mb-1.5" style={{ backgroundColor: spec.defaultColors.textInverted }} />
                              <div className="h-4 w-14 rounded-full" style={{ backgroundColor: spec.defaultColors.brandPrimary }} />
                            </div>
                          )}
                          {spec.heroStyle === "botanical_arch" && (
                            <div className="grid grid-cols-12 gap-2 items-center h-20">
                              <div className="col-span-7 space-y-1.5">
                                <div className="h-2 w-20 rounded" style={{ backgroundColor: spec.defaultColors.textPrimary }} />
                                <div className="h-1.5 w-16 rounded opacity-45" style={{ backgroundColor: spec.defaultColors.textSecondary }} />
                                <div className="h-4 w-14 rounded-full" style={{ backgroundColor: spec.defaultColors.brandPrimary }} />
                              </div>
                              <div className="col-span-5 h-full rounded-t-full border" style={{ backgroundColor: spec.defaultColors.surfaceSubtle, borderColor: spec.defaultColors.borderSubtle }} />
                            </div>
                          )}
                          {spec.heroStyle === "bento_fanned" && (
                            <div className="space-y-1.5">
                              <div className="grid grid-cols-12 gap-2 items-center h-14">
                                <div className="col-span-6 space-y-1">
                                  <div className="h-2 w-16 rounded" style={{ backgroundColor: spec.defaultColors.textPrimary }} />
                                  <div className="h-1.5 w-12 rounded opacity-45" style={{ backgroundColor: spec.defaultColors.textMuted }} />
                                  <div className="h-3.5 w-12 rounded-full" style={{ backgroundColor: spec.defaultColors.brandPrimary }} />
                                </div>
                                <div className="col-span-6 relative h-full">
                                  <div className="absolute right-0 top-1 w-14 h-9 rounded border rotate-[5deg]" style={{ backgroundColor: spec.defaultColors.surfaceMuted, borderColor: spec.defaultColors.borderStrong }} />
                                  <div className="absolute right-2 top-0 w-14 h-9 rounded border rotate-[-3deg]" style={{ backgroundColor: spec.defaultColors.surfaceInverted, borderColor: spec.defaultColors.borderSubtle }} />
                                </div>
                              </div>
                              <div className="grid grid-cols-3 gap-1 p-1 rounded bg-[#111112]">
                                <div className="h-4 rounded bg-zinc-800" />
                                <div className="h-4 rounded bg-zinc-800 col-span-2" />
                              </div>
                            </div>
                          )}
                          {spec.heroStyle === "editorial_fullbleed" && (
                            <div className="h-20 rounded flex flex-col justify-end p-2.5 relative overflow-hidden" style={{ backgroundColor: spec.defaultColors.surfaceMuted }}>
                              <div className="h-2 w-24 rounded mb-1" style={{ backgroundColor: spec.defaultColors.textPrimary }} />
                              <div className="h-3.5 w-12 rounded" style={{ backgroundColor: spec.defaultColors.brandPrimary }} />
                            </div>
                          )}

                          {/* Wireframe Grid Cards */}
                          <div className={`grid gap-1.5 mt-2 ${spec.gridColumns === 2 ? "grid-cols-2" : spec.gridColumns === 3 ? "grid-cols-3" : "grid-cols-4"}`}>
                            {Array.from({ length: spec.gridColumns }).map((_, i) => (
                              <div key={i} className="h-7 rounded border" style={{ backgroundColor: spec.defaultColors.surfaceSubtle, borderColor: spec.defaultColors.borderSubtle }} />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-base font-bold text-white">{spec.name}</h3>
                              {isSelected && (
                                <span className="text-[10px] font-mono uppercase bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded">
                                  Active
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400 mt-0.5">{spec.tagline}</p>
                          </div>
                          <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded shrink-0">
                            {spec.category}
                          </span>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed">{spec.description}</p>

                        <div className="flex items-center gap-1.5 pt-1">
                          {[spec.defaultColors.surfaceBase, spec.defaultColors.brandPrimary, spec.defaultColors.brandAccent, spec.defaultColors.headerBg].map((hex, i) => (
                            <span
                              key={i}
                              className="w-5 h-5 rounded-full border border-slate-700"
                              style={{ backgroundColor: hex }}
                              title={hex}
                            />
                          ))}
                          <span className="text-[10px] font-mono text-slate-400 ml-2">
                            {spec.heroStyle.replace(/_/g, " ")} • {spec.gridColumns}-col {spec.productAspect}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
                        <button
                          type="button"
                          onClick={() => handleApplyPreset(presetId, "full")}
                          className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition shadow-sm"
                        >
                          {isSelected ? "Reset Full Template & Starter Sections" : `Apply Full Store Template`}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApplyPreset(presetId, "style_only")}
                          className="w-full py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium border border-slate-700 transition"
                        >
                          Apply Colors, Fonts & Layout Only
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: STORE IDENTITY */}
      {/* ==================================================================== */}
      {activeTab === "identity" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <ImageIcon className="text-emerald-400" size={18} />
            Store Identity & Contact Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Store Brand Name *</label>
              <input
                type="text"
                value={theme.identity?.storeName || ""}
                onChange={(e) =>
                  setTheme({ ...theme, identity: { ...theme.identity, storeName: e.target.value } })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Brand Tagline</label>
              <input
                type="text"
                value={theme.identity?.tagline || ""}
                onChange={(e) =>
                  setTheme({ ...theme, identity: { ...theme.identity, tagline: e.target.value } })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Logo Image URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={theme.identity?.logoUrl || ""}
                  onChange={(e) =>
                    setTheme({ ...theme, identity: { ...theme.identity, logoUrl: e.target.value } })
                  }
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
                <label className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 cursor-pointer flex items-center gap-1.5">
                  <UploadCloudIcon size={14} />
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file, "logo", (url) => setTheme({ ...theme, identity: { ...theme.identity, logoUrl: url } }));
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Favicon URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={theme.identity?.faviconUrl || ""}
                  onChange={(e) =>
                    setTheme({ ...theme, identity: { ...theme.identity, faviconUrl: e.target.value } })
                  }
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
                <label className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 cursor-pointer flex items-center gap-1.5">
                  <UploadCloudIcon size={14} />
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file, "favicon", (url) => setTheme({ ...theme, identity: { ...theme.identity, faviconUrl: url } }));
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Support Email</label>
              <input
                type="email"
                value={theme.identity?.contactEmail || ""}
                onChange={(e) =>
                  setTheme({ ...theme, identity: { ...theme.identity, contactEmail: e.target.value } })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Support Phone</label>
              <input
                type="text"
                value={theme.identity?.contactPhone || ""}
                onChange={(e) =>
                  setTheme({ ...theme, identity: { ...theme.identity, contactPhone: e.target.value } })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-medium text-slate-300">Physical Business Address</label>
              <input
                type="text"
                value={theme.identity?.contactAddress || ""}
                onChange={(e) =>
                  setTheme({ ...theme, identity: { ...theme.identity, contactAddress: e.target.value } })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: COLORS & DESIGN TOKENS */}
      {/* ==================================================================== */}
      {activeTab === "colors" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <SlidersIcon className="text-emerald-400" size={18} />
            Color Palette & Semantic Design Tokens
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { key: "brandPrimary", label: "Primary Brand Color", desc: "Main CTAs, active states, key accents" },
              { key: "brandAccent", label: "Accent / Highlight Color", desc: "Badges, promotional calls, secondary pills" },
              { key: "surfaceBase", label: "Surface Base Background", desc: "Main store canvas background" },
              { key: "surfaceSubtle", label: "Surface Subtle Card Bg", desc: "Product cards, elevated surfaces" },
              { key: "headerBg", label: "Header Background", desc: "Navigation bar background" },
              { key: "footerBg", label: "Footer Background", desc: "Bottom footer section background" },
              { key: "textPrimary", label: "Primary Text Color", desc: "Headings, titles, high contrast copy" },
              { key: "textSecondary", label: "Secondary Text Color", desc: "Body text, metadata, descriptions" },
              { key: "borderSubtle", label: "Subtle Border Color", desc: "Card outlines, divider lines" },
            ].map(({ key, label, desc }) => {
              const val = (theme.colors as any)[key] || "#FFFFFF";
              return (
                <div key={key} className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-white">{label}</label>
                    <div
                      className="w-5 h-5 rounded border border-slate-600 shadow"
                      style={{ backgroundColor: val }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">{desc}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="color"
                      value={val}
                      onChange={(e) =>
                        setTheme({
                          ...theme,
                          colors: { ...theme.colors, [key]: e.target.value },
                        })
                      }
                      className="w-8 h-8 rounded border border-slate-700 bg-transparent cursor-pointer"
                    />
                    <input
                      type="text"
                      value={val}
                      onChange={(e) =>
                        setTheme({
                          ...theme,
                          colors: { ...theme.colors, [key]: e.target.value },
                        })
                      }
                      className="flex-1 bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs font-mono text-white uppercase focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: TYPOGRAPHY & SHAPE */}
      {/* ==================================================================== */}
      {activeTab === "typography" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <TypeIcon className="text-emerald-400" size={18} />
            Typography Hierarchy & Component Geometry
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Display / Heading Font</label>
              <select
                value={theme.typography?.displayFont || "Plus Jakarta Sans"}
                onChange={(e) =>
                  setTheme({
                    ...theme,
                    typography: { ...theme.typography, displayFont: e.target.value as any },
                  })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="Plus Jakarta Sans">Plus Jakarta Sans (Modern Clean)</option>
                <option value="Playfair Display">Playfair Display (Editorial Serif)</option>
                <option value="Instrument Serif">Instrument Serif (Luxury Editorial)</option>
                <option value="Outfit">Outfit (Athletic Geometric)</option>
                <option value="Cinzel">Cinzel (Classical Heritage)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Body & Interface Font</label>
              <select
                value={theme.typography?.bodyFont || "Inter"}
                onChange={(e) =>
                  setTheme({
                    ...theme,
                    typography: { ...theme.typography, bodyFont: e.target.value as any },
                  })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="Inter">Inter (High-Legibility UI)</option>
                <option value="Plus Jakarta Sans">Plus Jakarta Sans (Harmonious)</option>
                <option value="Geist">Geist (Technical Minimalist)</option>
                <option value="Roboto">Roboto (Neutral Classic)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Border Radius Geometry</label>
              <div className="grid grid-cols-5 gap-2">
                {[
                  { id: "none", label: "Sharp 0px" },
                  { id: "sm", label: "Sm 4px" },
                  { id: "md", label: "Md 8px" },
                  { id: "lg", label: "Lg 12px" },
                  { id: "full", label: "Pill 9999px" },
                ].map((item) => {
                  const isCur = theme.styling?.borderRadius === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setTheme({
                          ...theme,
                          styling: { ...theme.styling, borderRadius: item.id as any },
                        })
                      }
                      className={`p-2.5 text-xs font-medium rounded-lg border text-center transition ${isCur
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500"
                        : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700"
                        }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Button Corner Styling</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "sharp", label: "Sharp Micro" },
                  { id: "rounded", label: "Rounded Subtle" },
                  { id: "pill", label: "Full Pill" },
                ].map((item) => {
                  const isCur = theme.styling?.buttonStyle === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setTheme({
                          ...theme,
                          styling: { ...theme.styling, buttonStyle: item.id as any },
                        })
                      }
                      className={`p-2.5 text-xs font-medium rounded-lg border text-center transition ${isCur
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500"
                        : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700"
                        }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-800">
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300">Hero Banner Architecture</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "bento_fanned", label: "Fanned Bento Deck", desc: "Chalk hero + angled card stack" },
                    { id: "editorial_fullbleed", label: "Full-Bleed Editorial", desc: "Overlay campaign banner" },
                    { id: "split_showcase", label: "Split 50/50 Showcase", desc: "Tech / Flagship product frame" },
                    { id: "bold_drop", label: "Bold Drop Centerpiece", desc: "Giant typography & poster" },
                    { id: "botanical_arch", label: "Curated Split Frame", desc: "Rounded arched boutique hero" },
                  ].map((item) => {
                    const isCur = (theme.styling?.heroStyle || "editorial_fullbleed") === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          setTheme({
                            ...theme,
                            styling: { ...theme.styling, heroStyle: item.id as any },
                          })
                        }
                        className={`p-3 text-left rounded-lg border transition ${isCur
                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-500"
                          : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                          }`}
                      >
                        <div className="text-xs font-semibold">{item.label}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{item.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-300">Product Image Aspect Ratio</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "portrait", label: "3:4 Portrait" },
                      { id: "square", label: "1:1 Square" },
                      { id: "landscape", label: "4:3 Wide" },
                    ].map((item) => {
                      const isCur = (theme.styling?.productAspect || "portrait") === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            setTheme({
                              ...theme,
                              styling: { ...theme.styling, productAspect: item.id as any },
                            })
                          }
                          className={`p-2.5 text-xs font-medium rounded-lg border text-center transition ${isCur
                            ? "bg-emerald-500/20 text-emerald-300 border-emerald-500"
                            : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700"
                            }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-300">Desktop Product Grid Columns & Header Style</label>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex gap-1.5">
                      {([2, 3, 4] as const).map((cols) => {
                        const isCur = (theme.styling?.gridColumns || 4) === cols;
                        return (
                          <button
                            key={cols}
                            type="button"
                            onClick={() =>
                              setTheme({
                                ...theme,
                                styling: { ...theme.styling, gridColumns: cols },
                              })
                            }
                            className={`flex-1 py-2 text-xs font-medium rounded-lg border transition ${isCur
                              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500"
                              : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700"
                              }`}
                          >
                            {cols} Col
                          </button>
                        );
                      })}
                    </div>
                    <select
                      value={theme.styling?.headerStyle || "floating"}
                      onChange={(e) =>
                        setTheme({
                          ...theme,
                          styling: { ...theme.styling, headerStyle: e.target.value as any },
                        })
                      }
                      className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="floating">Floating Header</option>
                      <option value="sticky">Sticky Header</option>
                      <option value="minimal">Minimal Compact</option>
                      <option value="stacked">2-Tier Boutique Header</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 5: HEADER & NAVIGATION */}
      {/* ==================================================================== */}
      {activeTab === "navigation" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <LayoutIcon className="text-emerald-400" size={18} />
            Header, Announcement Bar & Navigation Menu
          </h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-950/70 border border-slate-800 rounded-xl">
              <div>
                <span className="text-sm font-semibold text-white">Announcement Top Bar</span>
                <p className="text-xs text-slate-400">Display seasonal promotion, free shipping notice, or coupon banner</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={theme.announcement?.enabled}
                  onChange={(e) =>
                    setTheme({
                      ...theme,
                      announcement: { ...theme.announcement, enabled: e.target.checked },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
              </label>
            </div>

            {theme.announcement?.enabled && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-slate-950/50 border border-slate-800 rounded-xl">
                <div className="md:col-span-2 space-y-1">
                  <label className="text-xs font-medium text-slate-300">Announcement Copy Text</label>
                  <input
                    type="text"
                    value={theme.announcement?.text || ""}
                    onChange={(e) =>
                      setTheme({
                        ...theme,
                        announcement: { ...theme.announcement, text: e.target.value },
                      })
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Destination Link</label>
                  <input
                    type="text"
                    value={theme.announcement?.linkUrl || ""}
                    onChange={(e) =>
                      setTheme({
                        ...theme,
                        announcement: { ...theme.announcement, linkUrl: e.target.value },
                      })
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="flex gap-4 items-center">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-300">Background Color</label>
                    <input
                      type="color"
                      value={theme.announcement?.bgColor || "#10B981"}
                      onChange={(e) =>
                        setTheme({
                          ...theme,
                          announcement: { ...theme.announcement, bgColor: e.target.value },
                        })
                      }
                      className="w-10 h-10 rounded border border-slate-700 bg-transparent cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-300">Text Color</label>
                    <input
                      type="color"
                      value={theme.announcement?.textColor || "#FFFFFF"}
                      onChange={(e) =>
                        setTheme({
                          ...theme,
                          announcement: { ...theme.announcement, textColor: e.target.value },
                        })
                      }
                      className="w-10 h-10 rounded border border-slate-700 bg-transparent cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Header Navigation Menu Links CMS */}
            <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-sm font-semibold text-white">Top Header Navigation Links</h3>
                  <p className="text-xs text-slate-400">Edit navigation link labels, URLs, promo badges, or add new links</p>
                </div>
              </div>

              <div className="space-y-2">
                {(theme.navigation?.menuItems || []).map((item, idx) => (
                  <div key={item.id || idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                    <input
                      type="text"
                      value={item.label}
                      placeholder="Label"
                      onChange={(e) => {
                        const next = [...(theme.navigation?.menuItems || [])];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setTheme({ ...theme, navigation: { ...theme.navigation, menuItems: next } });
                      }}
                      className="sm:col-span-4 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={item.href}
                      placeholder="/products"
                      onChange={(e) => {
                        const next = [...(theme.navigation?.menuItems || [])];
                        next[idx] = { ...next[idx], href: e.target.value };
                        setTheme({ ...theme, navigation: { ...theme.navigation, menuItems: next } });
                      }}
                      className="sm:col-span-5 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs font-mono text-white"
                    />
                    <input
                      type="text"
                      value={item.badge || ""}
                      placeholder="Badge (opt)"
                      onChange={(e) => {
                        const next = [...(theme.navigation?.menuItems || [])];
                        next[idx] = { ...next[idx], badge: e.target.value || undefined };
                        setTheme({ ...theme, navigation: { ...theme.navigation, menuItems: next } });
                      }}
                      className="sm:col-span-2 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveNavItem(item.id)}
                      className="sm:col-span-1 p-1.5 text-rose-400 hover:bg-rose-950/60 rounded flex justify-center"
                      title="Delete link"
                    >
                      <TrashIcon size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-slate-800/80">
                <input
                  type="text"
                  value={newNavLabel}
                  onChange={(e) => setNewNavLabel(e.target.value)}
                  placeholder="New Link Label (e.g. Lookbook)"
                  className="sm:col-span-4 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                />
                <input
                  type="text"
                  value={newNavHref}
                  onChange={(e) => setNewNavHref(e.target.value)}
                  placeholder="/collections"
                  className="sm:col-span-4 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs font-mono text-white"
                />
                <input
                  type="text"
                  value={newNavBadge}
                  onChange={(e) => setNewNavBadge(e.target.value)}
                  placeholder="Badge (NEW)"
                  className="sm:col-span-2 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={handleAddNavItem}
                  className="sm:col-span-2 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded"
                >
                  + Add Link
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 6: HERO SLIDER BUILDER */}
      {/* ==================================================================== */}
      {activeTab === "slider" && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-xl">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <ImageIcon className="text-emerald-400" size={18} />
                Hero Carousel Slide Manager
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Pre-configured with <strong className="text-white">6 default editorial slides</strong> (Crescendo Reference 02). Supports <strong className="text-white">unlimited dynamic slides</strong> with responsive desktop/mobile picture delivery.
              </p>
            </div>
            <button
              onClick={openNewSlideModal}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg shadow-md transition flex items-center gap-2 self-start md:self-auto"
            >
              <PlusIcon size={14} />
              Add New Slide
            </button>
          </div>

          {/* Slides List */}
          <div className="space-y-3">
            {slides.map((slide, idx) => (
              <div
                key={slide.id}
                className={`bg-slate-900 border rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition ${slide.isActive ? "border-slate-800 hover:border-slate-700" : "border-slate-800/50 opacity-60"
                  }`}
              >
                <div className="flex items-center gap-4">
                  {/* Order & Reorder arrows */}
                  <div className="flex flex-col items-center gap-1">
                    <button
                      onClick={() => handleMoveSlide(idx, "up")}
                      disabled={idx === 0}
                      className="p-1 text-slate-400 hover:text-white disabled:opacity-20"
                    >
                      <MoveUpIcon size={14} />
                    </button>
                    <span className="text-xs font-mono font-bold text-slate-300">#{slide.displayOrder}</span>
                    <button
                      onClick={() => handleMoveSlide(idx, "down")}
                      disabled={idx === slides.length - 1}
                      className="p-1 text-slate-400 hover:text-white disabled:opacity-20"
                    >
                      <MoveDownIcon size={14} />
                    </button>
                  </div>

                  {/* Thumbnail */}
                  <div
                    className="w-20 h-14 rounded-lg bg-cover bg-center border border-slate-700 shrink-0 relative overflow-hidden"
                    style={{ backgroundImage: `url(${slide.desktopImageUrl})` }}
                  >
                    <div
                      className="absolute inset-0"
                      style={{
                        backgroundColor: slide.overlayColor,
                        opacity: (slide.overlayOpacity || 40) / 100,
                      }}
                    />
                  </div>

                  {/* Slide Info */}
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white">{slide.heading}</span>
                      {slide.badge && (
                        <span className="text-[10px] font-mono bg-slate-800 text-emerald-400 px-1.5 py-0.5 rounded">
                          {slide.badge}
                        </span>
                      )}
                      {!slide.isActive && (
                        <span className="text-[10px] font-mono bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded">
                          Disabled
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-1">{slide.description}</p>
                    <div className="text-[11px] font-mono text-slate-500">
                      CTA: <span className="text-slate-300">{slide.ctaLabel}</span> &rarr;{" "}
                      <span className="text-slate-400">{slide.ctaDestination}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 self-end md:self-auto">
                  <button
                    onClick={() => handleDuplicateSlide(slide)}
                    className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs transition"
                    title="Duplicate slide"
                  >
                    <CopyIcon size={14} />
                  </button>
                  <button
                    onClick={() => openEditSlideModal(slide)}
                    className="p-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-lg text-xs transition flex items-center gap-1"
                  >
                    <EditIcon size={14} />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteSlide(slide.id)}
                    className="p-2 bg-slate-800 hover:bg-rose-900/50 text-rose-400 rounded-lg text-xs transition"
                    title="Delete slide"
                  >
                    <TrashIcon size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 7: HOMEPAGE SECTIONS CMS */}
      {/* ==================================================================== */}
      {activeTab === "sections" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <div className="border-b border-slate-800 pb-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <LayoutIcon className="text-emerald-400" size={18} />
                Homepage Visual Sections CMS
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Add new commerce, editorial, FAQ, lookbook, or testimonial blocks — edit titles, images, coupons, columns, and reorder freely.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddSectionModal(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow"
            >
              <PlusIcon size={14} />
              Add Section Block
            </button>
          </div>

          <div className="space-y-3">
            {(theme.sections || []).map((sec, idx) => (
              <div
                key={sec.id}
                className={`p-4 bg-slate-950/70 border rounded-xl flex items-center justify-between gap-4 transition ${sec.isEnabled ? "border-slate-800 hover:border-slate-700" : "border-slate-800/40 opacity-50"
                  }`}
              >
                <div className="flex items-center gap-4">
                  {/* Order controls */}
                  <div className="flex flex-col items-center">
                    <button
                      onClick={() => handleMoveSection(idx, "up")}
                      disabled={idx === 0}
                      className="p-1 text-slate-400 hover:text-white disabled:opacity-20"
                    >
                      <MoveUpIcon size={14} />
                    </button>
                    <span className="text-xs font-mono font-bold text-slate-300">{sec.displayOrder}</span>
                    <button
                      onClick={() => handleMoveSection(idx, "down")}
                      disabled={idx === (theme.sections?.length || 0) - 1}
                      className="p-1 text-slate-400 hover:text-white disabled:opacity-20"
                    >
                      <MoveDownIcon size={14} />
                    </button>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">{sec.title}</span>
                      <span className="text-[10px] font-mono uppercase bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                        {sec.type}
                      </span>
                    </div>
                    {sec.subtitle && <p className="text-xs text-slate-400 mt-0.5">{sec.subtitle}</p>}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openSectionEditor(sec)}
                    className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-lg text-xs font-medium flex items-center gap-1 transition"
                  >
                    <EditIcon size={13} />
                    Edit Content
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicateSection(sec)}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs transition"
                    title="Duplicate section"
                  >
                    <CopyIcon size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSection(sec.id)}
                    className="p-1.5 bg-slate-800 hover:bg-rose-900/50 text-rose-400 rounded-lg text-xs transition"
                    title="Delete section"
                  >
                    <TrashIcon size={13} />
                  </button>
                  <label className="relative inline-flex items-center cursor-pointer ml-1">
                    <input
                      type="checkbox"
                      checked={sec.isEnabled}
                      onChange={() => handleToggleSection(sec.id)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 8: FOOTER & DOMAIN */}
      {/* ==================================================================== */}
      {activeTab === "footer" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
            <CheckCircleIcon className="text-emerald-400" size={18} />
            Footer Copyright & Custom Domain Setup
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Footer Tagline</label>
              <input
                type="text"
                value={theme.footer?.tagline || ""}
                onChange={(e) =>
                  setTheme({ ...theme, footer: { ...theme.footer, tagline: e.target.value } })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Copyright Text</label>
              <input
                type="text"
                value={theme.footer?.copyrightText || ""}
                onChange={(e) =>
                  setTheme({ ...theme, footer: { ...theme.footer, copyrightText: e.target.value } })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Primary Domain</label>
              <input
                type="text"
                disabled
                value={theme.domain?.primaryDomain || "localhost:3000"}
                className="w-full bg-slate-950 border border-slate-800 text-slate-400 rounded-lg px-3 py-2 text-sm font-mono cursor-not-allowed"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Client Custom Domain</label>
              <input
                type="text"
                value={theme.domain?.customDomain || ""}
                placeholder="store.mybrand.com"
                onChange={(e) =>
                  setTheme({ ...theme, domain: { ...theme.domain, customDomain: e.target.value } })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Footer Columns & Navigation Links CMS */}
          <div className="pt-6 border-t border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Footer Link Columns</h3>
                <p className="text-xs text-slate-400">Customize column titles and footer navigation links across every column</p>
              </div>
              <button
                type="button"
                onClick={handleAddFooterColumn}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1"
              >
                <PlusIcon size={13} />
                Add Column
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {(theme.footer?.columns || []).map((col, colIdx) => (
                <div key={col.id || colIdx} className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={col.title}
                      onChange={(e) => {
                        const cols = [...(theme.footer?.columns || [])];
                        cols[colIdx] = { ...cols[colIdx], title: e.target.value };
                        setTheme({ ...theme, footer: { ...theme.footer, columns: cols } });
                      }}
                      className="flex-1 bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs font-semibold text-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveFooterColumn(col.id)}
                      className="p-1.5 text-rose-400 hover:bg-rose-950 rounded"
                      title="Delete column"
                    >
                      <TrashIcon size={14} />
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {(col.links || []).map((lnk, lnkIdx) => (
                      <div key={lnk.id || lnkIdx} className="flex gap-1.5 items-center">
                        <input
                          type="text"
                          value={lnk.label}
                          placeholder="Label"
                          onChange={(e) => {
                            const cols = [...(theme.footer?.columns || [])];
                            const links = [...(cols[colIdx].links || [])];
                            links[lnkIdx] = { ...links[lnkIdx], label: e.target.value };
                            cols[colIdx] = { ...cols[colIdx], links };
                            setTheme({ ...theme, footer: { ...theme.footer, columns: cols } });
                          }}
                          className="w-1/2 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                        />
                        <input
                          type="text"
                          value={lnk.href}
                          placeholder="/path"
                          onChange={(e) => {
                            const cols = [...(theme.footer?.columns || [])];
                            const links = [...(cols[colIdx].links || [])];
                            links[lnkIdx] = { ...links[lnkIdx], href: e.target.value };
                            cols[colIdx] = { ...cols[colIdx], links };
                            setTheme({ ...theme, footer: { ...theme.footer, columns: cols } });
                          }}
                          className="w-1/2 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] font-mono text-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const cols = [...(theme.footer?.columns || [])];
                            cols[colIdx] = {
                              ...cols[colIdx],
                              links: (cols[colIdx].links || []).filter((_, i) => i !== lnkIdx),
                            };
                            setTheme({ ...theme, footer: { ...theme.footer, columns: cols } });
                          }}
                          className="p-1 text-slate-400 hover:text-rose-400"
                        >
                          <XIcon size={12} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const cols = [...(theme.footer?.columns || [])];
                      cols[colIdx] = {
                        ...cols[colIdx],
                        links: [
                          ...(cols[colIdx].links || []),
                          { id: `flink_${Date.now()}`, label: "New Page", href: "/products" },
                        ],
                      };
                      setTheme({ ...theme, footer: { ...theme.footer, columns: cols } });
                    }}
                    className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium rounded border border-slate-700"
                  >
                    + Add Link to Column
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 9: LIVE STOREFRONT PREVIEW */}
      {/* ==================================================================== */}
      {activeTab === "preview" && (
        <div className="space-y-6">
          {/* Device Frame Toggle Bar */}
          <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-xl">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-300">Viewport Simulator:</span>
              <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800">
                {(["desktop", "tablet", "mobile"] as const).map((dev) => (
                  <button
                    key={dev}
                    onClick={() => setPreviewDevice(dev)}
                    className={`px-3 py-1 text-xs font-medium capitalize rounded transition ${previewDevice === dev
                      ? "bg-emerald-600 text-white"
                      : "text-slate-400 hover:text-white"
                      }`}
                  >
                    {dev}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs font-mono text-slate-400">
              Live Preview: <span className="text-emerald-400">{theme.presetName}</span> (Slide {previewSlideIndex + 1} of {slides.length})
            </div>
          </div>

          {/* Device Frame Simulator Canvas */}
          <div className="flex justify-center bg-slate-950/80 border border-slate-800 p-6 rounded-2xl min-h-[700px] overflow-x-auto">
            <div
              className={`transition-all duration-300 shadow-2xl rounded-xl overflow-hidden border border-slate-700 flex flex-col ${previewDevice === "desktop"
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

      {/* ==================================================================== */}
      {/* SLIDE EDIT / CREATE MODAL */}
      {/* ==================================================================== */}
      {showSlideModal && editingSlide && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ImageIcon className="text-emerald-400" size={18} />
                {isNewSlide ? "Add New Hero Carousel Slide" : "Edit Hero Carousel Slide"}
              </h3>
              <button
                onClick={() => setShowSlideModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <XIcon size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Slide Heading *</label>
                  <input
                    type="text"
                    value={editingSlide.heading}
                    onChange={(e) => setEditingSlide({ ...editingSlide, heading: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Subheading / Category Tag</label>
                  <input
                    type="text"
                    value={editingSlide.subheading || ""}
                    onChange={(e) => setEditingSlide({ ...editingSlide, subheading: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="md:col-span-2 space-y-1">
                  <label className="text-xs font-medium text-slate-300">Description Copy</label>
                  <textarea
                    rows={2}
                    value={editingSlide.description}
                    onChange={(e) => setEditingSlide({ ...editingSlide, description: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">CTA Label</label>
                  <input
                    type="text"
                    value={editingSlide.ctaLabel}
                    onChange={(e) => setEditingSlide({ ...editingSlide, ctaLabel: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">CTA Destination Link</label>
                  <input
                    type="text"
                    value={editingSlide.ctaDestination}
                    onChange={(e) => setEditingSlide({ ...editingSlide, ctaDestination: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="md:col-span-2 space-y-1">
                  <label className="text-xs font-medium text-slate-300">Desktop Background Image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editingSlide.desktopImageUrl}
                      onChange={(e) => setEditingSlide({ ...editingSlide, desktopImageUrl: e.target.value })}
                      className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                    <label className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 cursor-pointer flex items-center gap-1.5">
                      <UploadCloudIcon size={14} />
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload(file, "hero", (url) => setEditingSlide({ ...editingSlide, desktopImageUrl: url }));
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Text Alignment</label>
                  <select
                    value={editingSlide.textAlignment}
                    onChange={(e) => setEditingSlide({ ...editingSlide, textAlignment: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="left">Left Aligned</option>
                    <option value="center">Centered</option>
                    <option value="right">Right Aligned</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Overlay Opacity ({editingSlide.overlayOpacity}%)</label>
                  <input
                    type="range"
                    min="0"
                    max="90"
                    value={editingSlide.overlayOpacity}
                    onChange={(e) => setEditingSlide({ ...editingSlide, overlayOpacity: Number(e.target.value) })}
                    className="w-full accent-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Button Background Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={editingSlide.buttonBgColor}
                      onChange={(e) => setEditingSlide({ ...editingSlide, buttonBgColor: e.target.value })}
                      className="w-8 h-8 rounded border border-slate-700 bg-transparent cursor-pointer"
                    />
                    <input
                      type="text"
                      value={editingSlide.buttonBgColor}
                      onChange={(e) => setEditingSlide({ ...editingSlide, buttonBgColor: e.target.value })}
                      className="flex-1 bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-xs font-mono text-white uppercase"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Slide Active Status</label>
                  <div className="pt-2">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingSlide.isActive}
                        onChange={(e) => setEditingSlide({ ...editingSlide, isActive: e.target.checked })}
                        className="rounded bg-slate-950 border-slate-700 text-emerald-500 focus:ring-0"
                      />
                      <span className="text-xs text-slate-300">Slide Enabled in Carousel</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                onClick={() => setShowSlideModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSlide}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg shadow"
              >
                Save Slide
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* ADD NEW HOMEPAGE SECTION PICKER MODAL */}
      {/* ==================================================================== */}
      {showAddSectionModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[85vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <PlusIcon className="text-emerald-400" size={18} />
                  Add Storefront Section Block
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Choose any e-commerce CMS section to insert on your homepage.</p>
              </div>
              <button onClick={() => setShowAddSectionModal(false)} className="text-slate-400 hover:text-white p-1">
                <XIcon size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(
                [
                  { type: "featured_products", label: "Featured Products Grid", desc: "Showcase live Medusa catalog cards" },
                  { type: "new_arrivals", label: "New Arrivals Row", desc: "Highlight newest season drops" },
                  { type: "best_sellers", label: "Best Sellers Grid", desc: "Showcase high-converting favorites" },
                  { type: "featured_categories", label: "Category Collection Grid", desc: "Visual department cards with images" },
                  { type: "bento_showcase", label: "Dark Bento Showcase Grid", desc: "Asymmetric carbon grid with feature cards" },
                  { type: "split_promo_grid", label: "Dual Lookbook Banners", desc: "2-column visual campaign photography" },
                  { type: "promotional_banner", label: "Promotional Offer & Coupon", desc: "Bold CTA card with copyable promo code" },
                  { type: "editorial_story", label: "Brand Story & Craftsmanship", desc: "2-photo narrative + 3 quality metrics" },
                  { type: "testimonials_row", label: "Verified Customer Reviews", desc: "5-star customer social proof cards" },
                  { type: "faq_accordion", label: "Interactive FAQ Accordion", desc: "Expandable shipping, COD & warranty Q&A" },
                  { type: "trust_benefits", label: "Trust Commitments Bar", desc: "Shipping, warranty, returns & SSL icons" },
                  { type: "newsletter", label: "Newsletter Capture Block", desc: "Grow subscriber list with consent checkbox" },
                ] as { type: SectionType; label: string; desc: string }[]
              ).map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => handleAddSection(item.type)}
                  className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-500 text-left transition group"
                >
                  <div className="text-sm font-semibold text-white group-hover:text-emerald-400 transition-colors">
                    {item.label}
                  </div>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SECTION CONTENT & VISUAL CMS INSPECTOR MODAL */}
      {/* ==================================================================== */}
      {showSectionModal && editingSection && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <EditIcon className="text-emerald-400" size={18} />
                  Edit Section: {editingSection.title}
                </h3>
                <span className="text-[11px] font-mono text-slate-400 uppercase">{editingSection.type}</span>
              </div>
              <button onClick={() => setShowSectionModal(false)} className="text-slate-400 hover:text-white p-1">
                <XIcon size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Section Heading *</label>
                  <input
                    type="text"
                    value={editingSection.title}
                    onChange={(e) => setEditingSection({ ...editingSection, title: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">Section Subtitle</label>
                  <input
                    type="text"
                    value={editingSection.subtitle || ""}
                    onChange={(e) => setEditingSection({ ...editingSection, subtitle: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {(editingSection.type === "featured_products" ||
                editingSection.type === "new_arrivals" ||
                editingSection.type === "best_sellers" ||
                editingSection.type === "featured_categories") && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-300">Max Items</label>
                      <input
                        type="number"
                        min={2}
                        max={24}
                        value={editingSection.config?.limit ?? 8}
                        onChange={(e) =>
                          setEditingSection({
                            ...editingSection,
                            config: { ...(editingSection.config || {}), limit: Number(e.target.value) || 8 },
                          })
                        }
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-300">Desktop Columns</label>
                      <select
                        value={editingSection.config?.columns ?? ""}
                        onChange={(e) =>
                          setEditingSection({
                            ...editingSection,
                            config: {
                              ...(editingSection.config || {}),
                              columns: e.target.value ? Number(e.target.value) : undefined,
                            },
                          })
                        }
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white"
                      >
                        <option value="">Theme Default</option>
                        <option value="2">2 Columns</option>
                        <option value="3">3 Columns</option>
                        <option value="4">4 Columns</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-300">CTA Label</label>
                      <input
                        type="text"
                        value={editingSection.config?.ctaLabel || "View All"}
                        onChange={(e) =>
                          setEditingSection({
                            ...editingSection,
                            config: { ...(editingSection.config || {}), ctaLabel: e.target.value },
                          })
                        }
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-300">CTA Link</label>
                      <input
                        type="text"
                        value={editingSection.config?.ctaLink || "/products"}
                        onChange={(e) =>
                          setEditingSection({
                            ...editingSection,
                            config: { ...(editingSection.config || {}), ctaLink: e.target.value },
                          })
                        }
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white"
                      />
                    </div>
                  </div>
                )}

              {editingSection.type === "promotional_banner" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-300">Eyebrow Badge</label>
                    <input
                      type="text"
                      value={editingSection.config?.badge || ""}
                      onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), badge: e.target.value } })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-300">Coupon Code</label>
                    <input
                      type="text"
                      value={editingSection.config?.couponCode || ""}
                      onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), couponCode: e.target.value } })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white font-mono"
                    />
                  </div>
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-xs font-medium text-slate-300">Headline</label>
                    <input
                      type="text"
                      value={editingSection.config?.headline || ""}
                      onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), headline: e.target.value } })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-xs font-medium text-slate-300">Description</label>
                    <textarea
                      rows={2}
                      value={editingSection.config?.description || ""}
                      onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), description: e.target.value } })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-300">Button Label</label>
                    <input
                      type="text"
                      value={editingSection.config?.ctaLabel || ""}
                      onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), ctaLabel: e.target.value } })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-300">Button Destination</label>
                    <input
                      type="text"
                      value={editingSection.config?.ctaLink || ""}
                      onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), ctaLink: e.target.value } })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-xs font-medium text-slate-300">Banner Visual Image</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editingSection.config?.bannerImage || ""}
                        onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), bannerImage: e.target.value } })}
                        className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                      />
                      <label className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 cursor-pointer flex items-center gap-1.5">
                        <UploadCloudIcon size={14} /> Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleFileUpload(f, "banner", (url) => setEditingSection((prev) => prev ? { ...prev, config: { ...(prev.config || {}), bannerImage: url } } : prev));
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {editingSection.type === "split_promo_grid" && (
                <div className="space-y-4 p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 border border-slate-800 rounded-lg p-3">
                      <div className="text-xs font-bold text-emerald-400">Left Campaign Card</div>
                      <input type="text" placeholder="Eyebrow" value={editingSection.config?.leftEyebrow || ""} onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), leftEyebrow: e.target.value } })} className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white" />
                      <input type="text" placeholder="Card Title" value={editingSection.config?.leftTitle || ""} onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), leftTitle: e.target.value } })} className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white" />
                      <input type="text" placeholder="Card Subtitle" value={editingSection.config?.leftSubtitle || ""} onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), leftSubtitle: e.target.value } })} className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white" />
                      <div className="flex gap-1.5">
                        <input type="text" placeholder="CTA Label" value={editingSection.config?.leftCtaLabel || ""} onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), leftCtaLabel: e.target.value } })} className="w-1/2 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white" />
                        <input type="text" placeholder="CTA Link" value={editingSection.config?.leftCtaLink || ""} onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), leftCtaLink: e.target.value } })} className="w-1/2 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white" />
                      </div>
                      <div className="flex gap-1.5">
                        <input type="text" placeholder="Image URL" value={editingSection.config?.leftImage || ""} onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), leftImage: e.target.value } })} className="flex-1 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white" />
                        <label className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 rounded border border-slate-700 cursor-pointer">
                          Upload
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleFileUpload(f, "banner", (url) => setEditingSection((prev) => prev ? { ...prev, config: { ...(prev.config || {}), leftImage: url } } : prev));
                          }} />
                        </label>
                      </div>
                    </div>

                    <div className="space-y-2 border border-slate-800 rounded-lg p-3">
                      <div className="text-xs font-bold text-emerald-400">Right Campaign Card</div>
                      <input type="text" placeholder="Eyebrow" value={editingSection.config?.rightEyebrow || ""} onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), rightEyebrow: e.target.value } })} className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white" />
                      <input type="text" placeholder="Card Title" value={editingSection.config?.rightTitle || ""} onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), rightTitle: e.target.value } })} className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white" />
                      <input type="text" placeholder="Card Subtitle" value={editingSection.config?.rightSubtitle || ""} onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), rightSubtitle: e.target.value } })} className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white" />
                      <div className="flex gap-1.5">
                        <input type="text" placeholder="CTA Label" value={editingSection.config?.rightCtaLabel || ""} onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), rightCtaLabel: e.target.value } })} className="w-1/2 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white" />
                        <input type="text" placeholder="CTA Link" value={editingSection.config?.rightCtaLink || ""} onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), rightCtaLink: e.target.value } })} className="w-1/2 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white" />
                      </div>
                      <div className="flex gap-1.5">
                        <input type="text" placeholder="Image URL" value={editingSection.config?.rightImage || ""} onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), rightImage: e.target.value } })} className="flex-1 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white" />
                        <label className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 rounded border border-slate-700 cursor-pointer">
                          Upload
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleFileUpload(f, "banner", (url) => setEditingSection((prev) => prev ? { ...prev, config: { ...(prev.config || {}), rightImage: url } } : prev));
                          }} />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {editingSection.type === "editorial_story" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-300">Badge Eyebrow</label>
                    <input type="text" value={editingSection.config?.badge || ""} onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), badge: e.target.value } })} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-300">Manifesto Headline</label>
                    <input type="text" value={editingSection.config?.headline || ""} onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), headline: e.target.value } })} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white" />
                  </div>
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-xs font-medium text-slate-300">Story Paragraph</label>
                    <textarea rows={3} value={editingSection.config?.paragraph || ""} onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), paragraph: e.target.value } })} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-300">Main Story Photo</label>
                    <div className="flex gap-2">
                      <input type="text" value={editingSection.config?.mainImage || ""} onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), mainImage: e.target.value } })} className="flex-1 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white" />
                      <label className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 rounded border border-slate-700 cursor-pointer">
                        Upload
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleFileUpload(f, "banner", (url) => setEditingSection((prev) => prev ? { ...prev, config: { ...(prev.config || {}), mainImage: url } } : prev));
                        }} />
                      </label>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-300">Inset Texture Detail Photo</label>
                    <div className="flex gap-2">
                      <input type="text" value={editingSection.config?.detailImage || ""} onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), detailImage: e.target.value } })} className="flex-1 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white" />
                      <label className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 rounded border border-slate-700 cursor-pointer">
                        Upload
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleFileUpload(f, "banner", (url) => setEditingSection((prev) => prev ? { ...prev, config: { ...(prev.config || {}), detailImage: url } } : prev));
                        }} />
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {editingSection.type === "testimonials_row" && (
                <div className="space-y-3 p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-emerald-400">Customer Reviews</label>
                    <button
                      type="button"
                      onClick={() => {
                        const items = [...(editingSection.config?.items || [])];
                        items.push({ quote: "Outstanding product quality and smooth delivery.", author: "Happy Customer", role: "Verified Buyer", rating: 5 });
                        setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), items } });
                      }}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-xs text-white rounded border border-slate-700"
                    >
                      + Add Review
                    </button>
                  </div>
                  {(editingSection.config?.items || []).map((rev: any, idx: number) => (
                    <div key={idx} className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
                      <textarea
                        rows={2}
                        value={rev.quote || ""}
                        onChange={(e) => {
                          const items = [...(editingSection.config?.items || [])];
                          items[idx] = { ...items[idx], quote: e.target.value };
                          setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), items } });
                        }}
                        className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Author Name"
                          value={rev.author || ""}
                          onChange={(e) => {
                            const items = [...(editingSection.config?.items || [])];
                            items[idx] = { ...items[idx], author: e.target.value };
                            setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), items } });
                          }}
                          className="flex-1 bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-xs text-white"
                        />
                        <input
                          type="text"
                          placeholder="Badge (e.g. Verified Buyer)"
                          value={rev.role || ""}
                          onChange={(e) => {
                            const items = [...(editingSection.config?.items || [])];
                            items[idx] = { ...items[idx], role: e.target.value };
                            setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), items } });
                          }}
                          className="flex-1 bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const items = (editingSection.config?.items || []).filter((_: any, i: number) => i !== idx);
                            setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), items } });
                          }}
                          className="p-1.5 text-rose-400 hover:bg-rose-950 rounded"
                        >
                          <TrashIcon size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {editingSection.type === "faq_accordion" && (
                <div className="space-y-3 p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-emerald-400">Questions & Answers</label>
                    <button
                      type="button"
                      onClick={() => {
                        const faqs = [...(editingSection.config?.faqs || [])];
                        faqs.push({ q: "Do you offer Cash on Delivery?", a: "Yes, COD and express prepaid checkout are available." });
                        setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), faqs } });
                      }}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-xs text-white rounded border border-slate-700"
                    >
                      + Add Question
                    </button>
                  </div>
                  {(editingSection.config?.faqs || []).map((faq: any, idx: number) => (
                    <div key={idx} className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Question"
                          value={faq.q || ""}
                          onChange={(e) => {
                            const faqs = [...(editingSection.config?.faqs || [])];
                            faqs[idx] = { ...faqs[idx], q: e.target.value };
                            setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), faqs } });
                          }}
                          className="flex-1 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const faqs = (editingSection.config?.faqs || []).filter((_: any, i: number) => i !== idx);
                            setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), faqs } });
                          }}
                          className="p-1.5 text-rose-400 hover:bg-rose-950 rounded"
                        >
                          <TrashIcon size={14} />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Answer"
                        value={faq.a || ""}
                        onChange={(e) => {
                          const faqs = [...(editingSection.config?.faqs || [])];
                          faqs[idx] = { ...faqs[idx], a: e.target.value };
                          setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), faqs } });
                        }}
                        className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>
                  ))}
                </div>
              )}

              {editingSection.type === "trust_benefits" && (
                <div className="space-y-3 p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-emerald-400">Trust Commitment Pillars</label>
                    <button
                      type="button"
                      onClick={() => {
                        const items = [...(editingSection.config?.items || [])];
                        items.push({ title: "Express Dispatch", desc: "Tracked fulfillment within 24 hours." });
                        setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), items } });
                      }}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-xs text-white rounded border border-slate-700"
                    >
                      + Add Pillar
                    </button>
                  </div>
                  {(editingSection.config?.items || []).map((item: any, idx: number) => (
                    <div key={idx} className="grid grid-cols-1 md:grid-cols-2 gap-2 p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                      <input
                        type="text"
                        placeholder="Title"
                        value={item.title || ""}
                        onChange={(e) => {
                          const items = [...(editingSection.config?.items || [])];
                          items[idx] = { ...items[idx], title: e.target.value };
                          setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), items } });
                        }}
                        className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Short description"
                          value={item.desc || item.description || ""}
                          onChange={(e) => {
                            const items = [...(editingSection.config?.items || [])];
                            items[idx] = { ...items[idx], desc: e.target.value };
                            setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), items } });
                          }}
                          className="flex-1 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const items = (editingSection.config?.items || []).filter((_: any, i: number) => i !== idx);
                            setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), items } });
                          }}
                          className="p-1.5 text-rose-400 hover:bg-rose-950 rounded"
                        >
                          <TrashIcon size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {editingSection.type === "bento_showcase" && (
                <div className="space-y-4 p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-300">Section Eyebrow</label>
                      <input
                        type="text"
                        value={editingSection.config?.eyebrow || "CARBON ARCHIVE BENTO"}
                        onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), eyebrow: e.target.value } })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-300">Canvas Background Color</label>
                      <div className="flex gap-2 items-center">
                        <input
                          type="color"
                          value={editingSection.config?.canvasBg || "#111112"}
                          onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), canvasBg: e.target.value } })}
                          className="w-9 h-9 rounded border border-slate-700 bg-transparent cursor-pointer"
                        />
                        <input
                          type="text"
                          value={editingSection.config?.canvasBg || "#111112"}
                          onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), canvasBg: e.target.value } })}
                          className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-white"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-slate-800 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-400">
                        Bento Grid Tiles ({(editingSection.config?.tiles || []).length || "Default 7 Product Tiles"})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const existing = Array.isArray(editingSection.config?.tiles) && editingSection.config.tiles.length > 0
                            ? [...editingSection.config.tiles]
                            : [
                                { id: "left_top", eyebrow: "SIGNATURE FORMULATION", headline: "Botanical rituals for skin.", subline: "Cold-pressed saffron & rosehip", href: "/products/kumkumadi-saffron-facial-serum", image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=85" },
                                { id: "left_bottom", eyebrow: "OVER 20,000+", metric: "99.4%", headline: "Verified orders across 5 currencies.", subline: "INR • USD • AED • GBP • EUR", href: "/products/organic-linen-resort-overshirt", image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=85" },
                                { id: "top_wide", eyebrow: "STUDIO EDITION", metric: "+18k", headline: "Listeners tuned to Studio ANC.", subline: "Reference acoustics for daily clarity.", href: "/products/studio-reference-anc-headphones", image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=85" },
                                { id: "mid_left", eyebrow: "PURE CRAFT", headline: "Copper vessels", subline: "Hand-hammered", href: "/products/hammered-copper-carafe-set", image: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85" },
                                { id: "mid_right", eyebrow: "DOORSTEP DISPATCH", headline: "Express 24H", subline: "Tracked & Insured", href: "/products/artisan-stoneware-ceramic-vase", image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=85" },
                                { id: "bottom_wide", eyebrow: "GLOBAL CHECKOUT", headline: "Seamless pay with cards, UPI & COD.", subline: "Live exchange conversion", href: "/products/botanical-glow-body-lotion", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1100&q=85" },
                                { id: "bottom_right", eyebrow: "HERITAGE SCORE", metric: "100%", headline: "Curated lots", subline: "Batch certified", href: "/collections", image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80" },
                              ];
                          setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), tiles: existing } });
                        }}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-xs text-white rounded border border-slate-700"
                      >
                        Customize All 7 Bento Tiles
                      </button>
                    </div>
                    {Array.isArray(editingSection.config?.tiles) && editingSection.config.tiles.map((t: any, idx: number) => (
                      <div key={t.id || idx} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Headline"
                          value={t.headline || ""}
                          onChange={(e) => {
                            const tiles = [...editingSection.config.tiles];
                            tiles[idx] = { ...tiles[idx], headline: e.target.value };
                            setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), tiles } });
                          }}
                          className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white"
                        />
                        <input
                          type="text"
                          placeholder="Metric (opt e.g. +18k)"
                          value={t.metric || ""}
                          onChange={(e) => {
                            const tiles = [...editingSection.config.tiles];
                            tiles[idx] = { ...tiles[idx], metric: e.target.value };
                            setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), tiles } });
                          }}
                          className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white"
                        />
                        <input
                          type="text"
                          placeholder="Image URL"
                          value={t.image || ""}
                          onChange={(e) => {
                            const tiles = [...editingSection.config.tiles];
                            tiles[idx] = { ...tiles[idx], image: e.target.value };
                            setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), tiles } });
                          }}
                          className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white"
                        />
                        <input
                          type="text"
                          placeholder="Link (/products/...)"
                          value={t.href || ""}
                          onChange={(e) => {
                            const tiles = [...editingSection.config.tiles];
                            tiles[idx] = { ...tiles[idx], href: e.target.value };
                            setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), tiles } });
                          }}
                          className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {editingSection.type === "newsletter" && (
                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                  <label className="text-xs font-medium text-slate-300">Eyebrow Tag</label>
                  <input
                    type="text"
                    value={editingSection.config?.eyebrow || "COMMUNITY & DISPATCHES"}
                    onChange={(e) => setEditingSection({ ...editingSection, config: { ...(editingSection.config || {}), eyebrow: e.target.value } })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
                  />
                </div>
              )}

              <label className="inline-flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={editingSection.isEnabled !== false}
                  onChange={(e) => setEditingSection({ ...editingSection, isEnabled: e.target.checked })}
                  className="rounded bg-slate-950 border-slate-700 text-emerald-500 focus:ring-0"
                />
                <span className="text-xs text-slate-300">Show this section on live storefront</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
              <button onClick={() => setShowSectionModal(false)} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg">
                Cancel
              </button>
              <button onClick={handleSaveSectionModal} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg shadow">
                Apply Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* VERSION HISTORY & ROLLBACK MODAL */}
      {/* ==================================================================== */}
      {showHistoryModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl max-h-[85vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <RefreshIcon className="text-emerald-400" size={18} />
                Theme Version History & Rollback
              </h3>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <XIcon size={18} />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Each publication creates an immutable snapshot in your local PostgreSQL database. You can instantly restore any prior version.
            </p>

            <div className="space-y-3 pt-2">
              {history.map((record) => (
                <div
                  key={record.id}
                  className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">Version {record.version}</span>
                      <Badge
                        variant={record.status === "published" ? "success" : "neutral"}
                        className="text-[10px] uppercase font-mono"
                      >
                        {record.status}
                      </Badge>
                      <span className="text-xs font-mono text-slate-400">{record.presetId}</span>
                    </div>
                    <p className="text-xs text-slate-400">{record.name}</p>
                    <span className="text-[10px] font-mono text-slate-500">
                      Created by {record.createdBy} on {new Date(record.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <button
                    onClick={() => handleRollback(record.version)}
                    disabled={rollingBackVersion === record.version}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-300 text-xs font-medium rounded-lg border border-slate-700 transition"
                  >
                    {rollingBackVersion === record.version ? "Restoring..." : "Restore"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
