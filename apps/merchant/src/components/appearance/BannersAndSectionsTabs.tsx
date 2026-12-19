"use client";

import React from "react";
import type {
  HeroSlide,
  HomepageSection,
  SectionType,
  ThemeConfig,
  ThemeVersionRecord,
} from "@the-ecom-buddy/types";
import {
  CheckCircleIcon,
  CopyIcon,
  EditIcon,
  ImageIcon,
  LayoutIcon,
  MoveDownIcon,
  MoveUpIcon,
  PlusIcon,
  RefreshIcon,
  TrashIcon,
  UploadCloudIcon,
  XIcon,
} from "@/components/icons";
import { Badge } from "@/components/badge";
import {
  BTN_DARK_CLS,
  BTN_PRIMARY_CLS,
  BTN_SECONDARY_CLS,
  CARD_CLS,
  FRIENDLY_SECTION_META,
  HELP_CLS,
  INPUT_CLS,
  LABEL_CLS,
  SUBCARD_CLS,
} from "./appearance-helpers";

interface SliderTabProps {
  slides: HeroSlide[];
  onAddSlide: () => void;
  onEditSlide: (slide: HeroSlide) => void;
  onDuplicateSlide: (slide: HeroSlide) => void;
  onDeleteSlide: (slideId: string) => void;
  onMoveSlide: (index: number, direction: "up" | "down") => void;
}

export function HeroBannersTab({
  slides,
  onAddSlide,
  onEditSlide,
  onDuplicateSlide,
  onDeleteSlide,
  onMoveSlide,
}: SliderTabProps) {
  return (
    <div className="space-y-5">
      <div className={`${CARD_CLS} p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4`}>
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ImageIcon className="text-emerald-600" size={18} />
            Top Hero Banners ({slides.length})
          </h2>
          <p className={`${HELP_CLS} mt-1`}>
            Add rotating promotional banners for festive sales, new launches, or bestselling products. Drag priority order with the arrows.
          </p>
        </div>
        <button type="button" onClick={onAddSlide} className={`${BTN_PRIMARY_CLS} self-start md:self-auto`}>
          <PlusIcon size={14} />
          Add Banner Slide
        </button>
      </div>

      <div className="space-y-3">
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className={`${CARD_CLS} p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition ${
              slide.isActive ? "" : "opacity-60 bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="flex flex-col items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onMoveSlide(idx, "up")}
                  disabled={idx === 0}
                  className="p-1 text-slate-400 hover:text-slate-900 disabled:opacity-25 cursor-pointer"
                  title="Move up"
                >
                  <MoveUpIcon size={14} />
                </button>
                <span className="text-xs font-semibold text-slate-500">#{slide.displayOrder}</span>
                <button
                  type="button"
                  onClick={() => onMoveSlide(idx, "down")}
                  disabled={idx === slides.length - 1}
                  className="p-1 text-slate-400 hover:text-slate-900 disabled:opacity-25 cursor-pointer"
                  title="Move down"
                >
                  <MoveDownIcon size={14} />
                </button>
              </div>

              <div
                className="w-24 h-16 rounded-xl bg-cover bg-center border border-slate-200 shrink-0 relative overflow-hidden bg-slate-100"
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

              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-slate-900 truncate">{slide.heading}</span>
                  {slide.badge && (
                    <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                      {slide.badge}
                    </span>
                  )}
                  {!slide.isActive && (
                    <span className="text-[10px] font-semibold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                      Hidden
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 line-clamp-1">{slide.description}</p>
                <div className="text-[11px] text-slate-500">
                  Button: <span className="font-semibold text-slate-700">{slide.ctaLabel}</span> &rarr;{" "}
                  <span className="font-mono text-slate-500">{slide.ctaDestination}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
              <button
                type="button"
                onClick={() => onDuplicateSlide(slide)}
                className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-lg transition cursor-pointer"
                title="Make a copy"
              >
                <CopyIcon size={14} />
              </button>
              <button type="button" onClick={() => onEditSlide(slide)} className={BTN_SECONDARY_CLS}>
                <EditIcon size={14} />
                Edit Banner
              </button>
              <button
                type="button"
                onClick={() => onDeleteSlide(slide.id)}
                className="p-2 bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 rounded-lg transition cursor-pointer"
                title="Remove banner"
              >
                <TrashIcon size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface PageSectionsTabProps {
  sections: HomepageSection[];
  onOpenAddModal: () => void;
  onEditSection: (sec: HomepageSection) => void;
  onDuplicateSection: (sec: HomepageSection) => void;
  onDeleteSection: (sectionId: string) => void;
  onToggleSection: (sectionId: string) => void;
  onMoveSection: (index: number, direction: "up" | "down") => void;
}

export function PageSectionsTab({
  sections,
  onOpenAddModal,
  onEditSection,
  onDuplicateSection,
  onDeleteSection,
  onToggleSection,
  onMoveSection,
}: PageSectionsTabProps) {
  return (
    <div className={`${CARD_CLS} p-6 space-y-5`}>
      <div className="border-b border-slate-100 pb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <LayoutIcon className="text-emerald-600" size={18} />
            Homepage Sections ({sections.length})
          </h2>
          <p className={`${HELP_CLS} mt-1`}>
            Reorder the blocks shown on your homepage, turn sections on/off with one tap, or add new blocks like reviews and FAQs.
          </p>
        </div>
        <button type="button" onClick={onOpenAddModal} className={BTN_PRIMARY_CLS}>
          <PlusIcon size={14} />
          Add New Block
        </button>
      </div>

      <div className="space-y-2.5">
        {sections.map((sec, idx) => {
          const meta = FRIENDLY_SECTION_META[sec.type];
          return (
            <div
              key={sec.id}
              className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${
                sec.isEnabled
                  ? "bg-white border-slate-200 hover:border-slate-300"
                  : "bg-slate-50/70 border-slate-200/60 opacity-60"
              }`}
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="flex flex-col items-center shrink-0">
                  <button
                    type="button"
                    onClick={() => onMoveSection(idx, "up")}
                    disabled={idx === 0}
                    className="p-1 text-slate-400 hover:text-slate-900 disabled:opacity-25 cursor-pointer"
                    title="Move up"
                  >
                    <MoveUpIcon size={14} />
                  </button>
                  <span className="text-xs font-semibold text-slate-500">{sec.displayOrder}</span>
                  <button
                    type="button"
                    onClick={() => onMoveSection(idx, "down")}
                    disabled={idx === sections.length - 1}
                    className="p-1 text-slate-400 hover:text-slate-900 disabled:opacity-25 cursor-pointer"
                    title="Move down"
                  >
                    <MoveDownIcon size={14} />
                  </button>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-slate-900 truncate">{sec.title}</span>
                    <span className="text-[11px] font-medium bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full">
                      {meta?.label || sec.type}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                    {sec.subtitle || meta?.desc}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                <button type="button" onClick={() => onEditSection(sec)} className={BTN_SECONDARY_CLS}>
                  <EditIcon size={13} />
                  Edit Content
                </button>
                <button
                  type="button"
                  onClick={() => onDuplicateSection(sec)}
                  className="p-2 bg-white hover:bg-slate-50 text-slate-500 border border-slate-200 rounded-lg transition cursor-pointer"
                  title="Duplicate block"
                >
                  <CopyIcon size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteSection(sec.id)}
                  className="p-2 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 rounded-lg transition cursor-pointer"
                  title="Remove block"
                >
                  <TrashIcon size={13} />
                </button>
                <label className="relative inline-flex items-center cursor-pointer ml-1" title="Show or hide section">
                  <input
                    type="checkbox"
                    checked={sec.isEnabled}
                    onChange={() => onToggleSection(sec.id)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:shadow-xs after:transition-all peer-checked:bg-emerald-600" />
                </label>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ========================================================================== */
/* CLEAN LIGHT-SURFACE MODALS                                                 */
/* ========================================================================== */

export function SlideEditorModal({
  slide,
  isNew,
  onChange,
  onClose,
  onSave,
  onUploadFile,
}: {
  slide: HeroSlide;
  isNew: boolean;
  onChange: (next: HeroSlide) => void;
  onClose: () => void;
  onSave: () => void;
  onUploadFile: (file: File, type: "hero", cb: (url: string) => void) => void;
}) {
  return (
    <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ImageIcon className="text-emerald-600" size={18} />
            {isNew ? "Add New Banner Slide" : "Edit Banner Slide"}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer">
            <XIcon size={18} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={LABEL_CLS}>Main Headline *</label>
            <input
              type="text"
              value={slide.heading}
              onChange={(e) => onChange({ ...slide, heading: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Small Top Tag (Optional)</label>
            <input
              type="text"
              value={slide.subheading || ""}
              onChange={(e) => onChange({ ...slide, subheading: e.target.value })}
              placeholder="e.g. NEW COLLECTION"
              className={INPUT_CLS}
            />
          </div>
          <div className="md:col-span-2">
            <label className={LABEL_CLS}>Short Description</label>
            <textarea
              rows={2}
              value={slide.description}
              onChange={(e) => onChange({ ...slide, description: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Button Text</label>
            <input
              type="text"
              value={slide.ctaLabel}
              onChange={(e) => onChange({ ...slide, ctaLabel: e.target.value })}
              placeholder="Shop Now"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Button Opens Page</label>
            <input
              type="text"
              value={slide.ctaDestination}
              onChange={(e) => onChange({ ...slide, ctaDestination: e.target.value })}
              placeholder="/products"
              className={`${INPUT_CLS} font-mono`}
            />
          </div>
          <div className="md:col-span-2">
            <label className={LABEL_CLS}>Banner Background Photo</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={slide.desktopImageUrl}
                onChange={(e) => onChange({ ...slide, desktopImageUrl: e.target.value })}
                className={INPUT_CLS}
              />
              <label className={`${BTN_SECONDARY_CLS} shrink-0`}>
                <UploadCloudIcon size={14} />
                Upload
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onUploadFile(file, "hero", (url) => onChange({ ...slide, desktopImageUrl: url }));
                  }}
                />
              </label>
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Text Alignment</label>
            <select
              value={slide.textAlignment}
              onChange={(e) => onChange({ ...slide, textAlignment: e.target.value as any })}
              className={INPUT_CLS}
            >
              <option value="left">Left Side</option>
              <option value="center">Centered</option>
              <option value="right">Right Side</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Dark Shade Over Photo ({slide.overlayOpacity}%)</label>
            <input
              type="range"
              min="0"
              max="90"
              value={slide.overlayOpacity}
              onChange={(e) => onChange({ ...slide, overlayOpacity: Number(e.target.value) })}
              className="w-full accent-emerald-600 mt-2"
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Button Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={slide.buttonBgColor}
                onChange={(e) => onChange({ ...slide, buttonBgColor: e.target.value })}
                className="w-9 h-9 rounded-lg border border-slate-300 bg-white cursor-pointer p-0.5"
              />
              <input
                type="text"
                value={slide.buttonBgColor}
                onChange={(e) => onChange({ ...slide, buttonBgColor: e.target.value })}
                className={`${INPUT_CLS} font-mono uppercase`}
              />
            </div>
          </div>
          <div className="flex items-end pb-1">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={slide.isActive}
                onChange={(e) => onChange({ ...slide, isActive: e.target.checked })}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
              />
              <span className="text-xs font-semibold text-slate-700">Show this slide on storefront</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
          <button type="button" onClick={onClose} className={BTN_SECONDARY_CLS}>
            Cancel
          </button>
          <button type="button" onClick={onSave} className={BTN_PRIMARY_CLS}>
            Save Slide
          </button>
        </div>
      </div>
    </div>
  );
}

export function AddSectionPickerModal({
  onSelect,
  onClose,
}: {
  onSelect: (type: SectionType) => void;
  onClose: () => void;
}) {
  const choices: SectionType[] = [
    "featured_products",
    "new_arrivals",
    "best_sellers",
    "featured_categories",
    "bento_showcase",
    "split_promo_grid",
    "promotional_banner",
    "editorial_story",
    "testimonials_row",
    "faq_accordion",
    "trust_benefits",
    "newsletter",
  ];

  return (
    <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl max-h-[85vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <PlusIcon className="text-emerald-600" size={18} />
              Add a Section to Your Homepage
            </h3>
            <p className={HELP_CLS}>Pick what kind of block you want to add below.</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer">
            <XIcon size={18} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {choices.map((type) => {
            const meta = FRIENDLY_SECTION_META[type];
            return (
              <button
                key={type}
                type="button"
                onClick={() => onSelect(type)}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:bg-white hover:border-emerald-500 hover:shadow-xs text-left transition group cursor-pointer"
              >
                <div className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {meta.label}
                </div>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{meta.desc}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function SectionEditorModal({
  section,
  onChange,
  onClose,
  onSave,
  onUploadFile,
}: {
  section: HomepageSection;
  onChange: (next: HomepageSection) => void;
  onClose: () => void;
  onSave: () => void;
  onUploadFile: (file: File, type: "banner", cb: (url: string) => void) => void;
}) {
  const friendlyLabel = FRIENDLY_SECTION_META[section.type]?.label || section.type;
  const cfg = section.config || {};
  const setCfg = (patch: Record<string, any>) =>
    onChange({ ...section, config: { ...cfg, ...patch } });

  return (
    <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <EditIcon className="text-emerald-600" size={18} />
              Edit {friendlyLabel}
            </h3>
            <span className="text-xs text-slate-500">{section.title}</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer">
            <XIcon size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLS}>Section Title *</label>
              <input
                type="text"
                value={section.title}
                onChange={(e) => onChange({ ...section, title: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Subtitle (Optional)</label>
              <input
                type="text"
                value={section.subtitle || ""}
                onChange={(e) => onChange({ ...section, subtitle: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
          </div>

          {(section.type === "featured_products" ||
            section.type === "new_arrivals" ||
            section.type === "best_sellers" ||
            section.type === "featured_categories") && (
            <div className={`${SUBCARD_CLS} grid grid-cols-2 md:grid-cols-4 gap-3 p-4`}>
              <div>
                <label className={LABEL_CLS}>Items to Show</label>
                <input
                  type="number"
                  min={2}
                  max={24}
                  value={cfg.limit ?? 8}
                  onChange={(e) => setCfg({ limit: Number(e.target.value) || 8 })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Items Per Row</label>
                <select
                  value={cfg.columns ?? ""}
                  onChange={(e) => setCfg({ columns: e.target.value ? Number(e.target.value) : undefined })}
                  className={INPUT_CLS}
                >
                  <option value="">Theme Default</option>
                  <option value="2">2 Items</option>
                  <option value="3">3 Items</option>
                  <option value="4">4 Items</option>
                </select>
              </div>
              <div>
                <label className={LABEL_CLS}>Button Text</label>
                <input
                  type="text"
                  value={cfg.ctaLabel || "View All"}
                  onChange={(e) => setCfg({ ctaLabel: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Button Link</label>
                <input
                  type="text"
                  value={cfg.ctaLink || "/products"}
                  onChange={(e) => setCfg({ ctaLink: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
            </div>
          )}

          {section.type === "promotional_banner" && (
            <div className={`${SUBCARD_CLS} grid grid-cols-1 md:grid-cols-2 gap-4 p-4`}>
              <div>
                <label className={LABEL_CLS}>Small Top Label</label>
                <input
                  type="text"
                  value={cfg.badge || ""}
                  onChange={(e) => setCfg({ badge: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Coupon Code</label>
                <input
                  type="text"
                  value={cfg.couponCode || ""}
                  onChange={(e) => setCfg({ couponCode: e.target.value })}
                  className={`${INPUT_CLS} font-mono`}
                />
              </div>
              <div className="md:col-span-2">
                <label className={LABEL_CLS}>Offer Headline</label>
                <input
                  type="text"
                  value={cfg.headline || ""}
                  onChange={(e) => setCfg({ headline: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div className="md:col-span-2">
                <label className={LABEL_CLS}>Offer Details</label>
                <textarea
                  rows={2}
                  value={cfg.description || ""}
                  onChange={(e) => setCfg({ description: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Button Text</label>
                <input
                  type="text"
                  value={cfg.ctaLabel || ""}
                  onChange={(e) => setCfg({ ctaLabel: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className={LABEL_CLS}>Button Link</label>
                <input
                  type="text"
                  value={cfg.ctaLink || ""}
                  onChange={(e) => setCfg({ ctaLink: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>
              <div className="md:col-span-2">
                <label className={LABEL_CLS}>Offer Photo</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={cfg.imageUrl || cfg.bannerImage || ""}
                    onChange={(e) => setCfg({ imageUrl: e.target.value, bannerImage: e.target.value })}
                    className={INPUT_CLS}
                  />
                  <label className={`${BTN_SECONDARY_CLS} shrink-0`}>
                    <UploadCloudIcon size={14} /> Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) onUploadFile(f, "banner", (url) => setCfg({ imageUrl: url, bannerImage: url }));
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {section.type === "split_promo_grid" && (
            <div className={`${SUBCARD_CLS} p-4 grid grid-cols-1 md:grid-cols-2 gap-4`}>
              <div className="space-y-2 bg-white border border-slate-200 rounded-xl p-3">
                <div className="text-xs font-bold text-emerald-700">Left Feature Card</div>
                <input type="text" placeholder="Small tag" value={cfg.leftBadge || cfg.leftEyebrow || ""} onChange={(e) => setCfg({ leftBadge: e.target.value, leftEyebrow: e.target.value })} className={INPUT_CLS} />
                <input type="text" placeholder="Title" value={cfg.leftTitle || ""} onChange={(e) => setCfg({ leftTitle: e.target.value })} className={INPUT_CLS} />
                <input type="text" placeholder="Short subtitle" value={cfg.leftSubtitle || ""} onChange={(e) => setCfg({ leftSubtitle: e.target.value })} className={INPUT_CLS} />
                <div className="flex gap-1.5">
                  <input type="text" placeholder="Button" value={cfg.leftCta || cfg.leftCtaLabel || ""} onChange={(e) => setCfg({ leftCta: e.target.value, leftCtaLabel: e.target.value })} className={INPUT_CLS} />
                  <input type="text" placeholder="/collections" value={cfg.leftHref || cfg.leftCtaLink || ""} onChange={(e) => setCfg({ leftHref: e.target.value, leftCtaLink: e.target.value })} className={INPUT_CLS} />
                </div>
                <div className="flex gap-1.5">
                  <input type="text" placeholder="Photo URL" value={cfg.leftImage || ""} onChange={(e) => setCfg({ leftImage: e.target.value })} className={INPUT_CLS} />
                  <label className={`${BTN_SECONDARY_CLS} shrink-0 px-2.5`}>
                    Upload
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onUploadFile(f, "banner", (url) => setCfg({ leftImage: url }));
                    }} />
                  </label>
                </div>
              </div>

              <div className="space-y-2 bg-white border border-slate-200 rounded-xl p-3">
                <div className="text-xs font-bold text-emerald-700">Right Feature Card</div>
                <input type="text" placeholder="Small tag" value={cfg.rightBadge || cfg.rightEyebrow || ""} onChange={(e) => setCfg({ rightBadge: e.target.value, rightEyebrow: e.target.value })} className={INPUT_CLS} />
                <input type="text" placeholder="Title" value={cfg.rightTitle || ""} onChange={(e) => setCfg({ rightTitle: e.target.value })} className={INPUT_CLS} />
                <input type="text" placeholder="Short subtitle" value={cfg.rightSubtitle || ""} onChange={(e) => setCfg({ rightSubtitle: e.target.value })} className={INPUT_CLS} />
                <div className="flex gap-1.5">
                  <input type="text" placeholder="Button" value={cfg.rightCta || cfg.rightCtaLabel || ""} onChange={(e) => setCfg({ rightCta: e.target.value, rightCtaLabel: e.target.value })} className={INPUT_CLS} />
                  <input type="text" placeholder="/products" value={cfg.rightHref || cfg.rightCtaLink || ""} onChange={(e) => setCfg({ rightHref: e.target.value, rightCtaLink: e.target.value })} className={INPUT_CLS} />
                </div>
                <div className="flex gap-1.5">
                  <input type="text" placeholder="Photo URL" value={cfg.rightImage || ""} onChange={(e) => setCfg({ rightImage: e.target.value })} className={INPUT_CLS} />
                  <label className={`${BTN_SECONDARY_CLS} shrink-0 px-2.5`}>
                    Upload
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onUploadFile(f, "banner", (url) => setCfg({ rightImage: url }));
                    }} />
                  </label>
                </div>
              </div>
            </div>
          )}

          {section.type === "editorial_story" && (
            <div className={`${SUBCARD_CLS} grid grid-cols-1 md:grid-cols-2 gap-4 p-4`}>
              <div>
                <label className={LABEL_CLS}>Small Badge</label>
                <input type="text" value={cfg.badge || ""} onChange={(e) => setCfg({ badge: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className={LABEL_CLS}>Story Headline</label>
                <input type="text" value={cfg.headline || ""} onChange={(e) => setCfg({ headline: e.target.value })} className={INPUT_CLS} />
              </div>
              <div className="md:col-span-2">
                <label className={LABEL_CLS}>Your Story Text</label>
                <textarea rows={3} value={cfg.paragraph || ""} onChange={(e) => setCfg({ paragraph: e.target.value })} className={INPUT_CLS} />
              </div>
              <div>
                <label className={LABEL_CLS}>Main Story Photo</label>
                <div className="flex gap-2">
                  <input type="text" value={cfg.image || cfg.mainImage || ""} onChange={(e) => setCfg({ image: e.target.value, mainImage: e.target.value })} className={INPUT_CLS} />
                  <label className={`${BTN_SECONDARY_CLS} shrink-0 px-2.5`}>
                    Upload
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onUploadFile(f, "banner", (url) => setCfg({ image: url, mainImage: url }));
                    }} />
                  </label>
                </div>
              </div>
              <div>
                <label className={LABEL_CLS}>Secondary Detail Photo</label>
                <div className="flex gap-2">
                  <input type="text" value={cfg.detailImage || ""} onChange={(e) => setCfg({ detailImage: e.target.value })} className={INPUT_CLS} />
                  <label className={`${BTN_SECONDARY_CLS} shrink-0 px-2.5`}>
                    Upload
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onUploadFile(f, "banner", (url) => setCfg({ detailImage: url }));
                    }} />
                  </label>
                </div>
              </div>
            </div>
          )}

          {section.type === "testimonials_row" && (
            <div className={`${SUBCARD_CLS} space-y-3 p-4`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">Customer Reviews</span>
                <button
                  type="button"
                  onClick={() => {
                    const items = [...(cfg.items || []), { quote: "Great quality and quick delivery.", author: "Customer", role: "Verified Buyer", rating: 5 }];
                    setCfg({ items });
                  }}
                  className={BTN_SECONDARY_CLS}
                >
                  + Add Review
                </button>
              </div>
              {(cfg.items || []).map((rev: any, idx: number) => (
                <div key={idx} className="p-3 rounded-xl bg-white border border-slate-200 space-y-2">
                  <textarea
                    rows={2}
                    value={rev.quote || ""}
                    onChange={(e) => {
                      const items = [...(cfg.items || [])];
                      items[idx] = { ...items[idx], quote: e.target.value };
                      setCfg({ items });
                    }}
                    className={INPUT_CLS}
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Customer Name"
                      value={rev.author || ""}
                      onChange={(e) => {
                        const items = [...(cfg.items || [])];
                        items[idx] = { ...items[idx], author: e.target.value };
                        setCfg({ items });
                      }}
                      className={INPUT_CLS}
                    />
                    <input
                      type="text"
                      placeholder="Label (Verified Buyer)"
                      value={rev.role || ""}
                      onChange={(e) => {
                        const items = [...(cfg.items || [])];
                        items[idx] = { ...items[idx], role: e.target.value };
                        setCfg({ items });
                      }}
                      className={INPUT_CLS}
                    />
                    <button
                      type="button"
                      onClick={() => setCfg({ items: (cfg.items || []).filter((_: any, i: number) => i !== idx) })}
                      className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <TrashIcon size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {section.type === "faq_accordion" && (
            <div className={`${SUBCARD_CLS} space-y-3 p-4`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">Questions &amp; Answers</span>
                <button
                  type="button"
                  onClick={() => {
                    const faqs = [...(cfg.faqs || []), { q: "Do you offer Cash on Delivery?", a: "Yes, COD and online payments are both supported." }];
                    setCfg({ faqs });
                  }}
                  className={BTN_SECONDARY_CLS}
                >
                  + Add Question
                </button>
              </div>
              {(cfg.faqs || []).map((faq: any, idx: number) => (
                <div key={idx} className="p-3 rounded-xl bg-white border border-slate-200 space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Question"
                      value={faq.q || ""}
                      onChange={(e) => {
                        const faqs = [...(cfg.faqs || [])];
                        faqs[idx] = { ...faqs[idx], q: e.target.value };
                        setCfg({ faqs });
                      }}
                      className={INPUT_CLS}
                    />
                    <button
                      type="button"
                      onClick={() => setCfg({ faqs: (cfg.faqs || []).filter((_: any, i: number) => i !== idx) })}
                      className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <TrashIcon size={14} />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Answer"
                    value={faq.a || ""}
                    onChange={(e) => {
                      const faqs = [...(cfg.faqs || [])];
                      faqs[idx] = { ...faqs[idx], a: e.target.value };
                      setCfg({ faqs });
                    }}
                    className={INPUT_CLS}
                  />
                </div>
              ))}
            </div>
          )}

          {section.type === "trust_benefits" && (
            <div className={`${SUBCARD_CLS} space-y-3 p-4`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">Store Promise Highlights</span>
                <button
                  type="button"
                  onClick={() => {
                    const items = [...(cfg.items || []), { title: "Fast Delivery", desc: "Tracked dispatch within 24 hours." }];
                    setCfg({ items });
                  }}
                  className={BTN_SECONDARY_CLS}
                >
                  + Add Promise
                </button>
              </div>
              {(cfg.items || []).map((item: any, idx: number) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-2 gap-2 p-3 rounded-xl bg-white border border-slate-200">
                  <input
                    type="text"
                    placeholder="Title"
                    value={item.title || ""}
                    onChange={(e) => {
                      const items = [...(cfg.items || [])];
                      items[idx] = { ...items[idx], title: e.target.value };
                      setCfg({ items });
                    }}
                    className={INPUT_CLS}
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Short note"
                      value={item.desc || item.description || ""}
                      onChange={(e) => {
                        const items = [...(cfg.items || [])];
                        items[idx] = { ...items[idx], desc: e.target.value };
                        setCfg({ items });
                      }}
                      className={INPUT_CLS}
                    />
                    <button
                      type="button"
                      onClick={() => setCfg({ items: (cfg.items || []).filter((_: any, i: number) => i !== idx) })}
                      className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <TrashIcon size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {section.type === "bento_showcase" && (
            <div className={`${SUBCARD_CLS} space-y-4 p-4`}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLS}>Top Small Label</label>
                  <input
                    type="text"
                    value={cfg.eyebrow || "FEATURED SPOTLIGHT"}
                    onChange={(e) => setCfg({ eyebrow: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Section Background Color</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={cfg.canvasBg || "#111112"}
                      onChange={(e) => setCfg({ canvasBg: e.target.value })}
                      className="w-9 h-9 rounded-lg border border-slate-300 bg-white cursor-pointer p-0.5"
                    />
                    <input
                      type="text"
                      value={cfg.canvasBg || "#111112"}
                      onChange={(e) => setCfg({ canvasBg: e.target.value })}
                      className={`${INPUT_CLS} font-mono`}
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Highlight Cards ({(cfg.tiles || []).length || "Default 7 Cards"})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const existing = Array.isArray(cfg.tiles) && cfg.tiles.length > 0
                        ? [...cfg.tiles]
                        : [
                            { id: "left_top", eyebrow: "SIGNATURE EDIT", headline: "Botanical care for skin.", subline: "Cold-pressed oils", href: "/products/kumkumadi-saffron-facial-serum", image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=85" },
                            { id: "left_bottom", eyebrow: "GLOBAL SHIPPING", metric: "99.4%", headline: "Trusted across 5 currencies.", subline: "INR • USD • AED • GBP • EUR", href: "/products/organic-linen-resort-overshirt", image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=85" },
                            { id: "top_wide", eyebrow: "STUDIO EDITION", metric: "+18k", headline: "Crisp sound daily.", subline: "Reference audio clarity.", href: "/products/studio-reference-anc-headphones", image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=85" },
                            { id: "mid_left", eyebrow: "CRAFT", headline: "Copper carafe", subline: "Hand-hammered", href: "/products/hammered-copper-carafe-set", image: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85" },
                            { id: "mid_right", eyebrow: "FAST DISPATCH", headline: "Express 24H", subline: "Tracked & Insured", href: "/products/artisan-stoneware-ceramic-vase", image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=85" },
                            { id: "bottom_wide", eyebrow: "EASY PAYMENTS", headline: "Cards, UPI & Cash on Delivery.", subline: "Instant checkout", href: "/products/botanical-glow-body-lotion", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1100&q=85" },
                            { id: "bottom_right", eyebrow: "QUALITY", metric: "100%", headline: "Batch checked", subline: "Curated goods", href: "/collections", image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80" },
                          ];
                      setCfg({ tiles: existing });
                    }}
                    className={BTN_SECONDARY_CLS}
                  >
                    Customize 7 Mosaic Cards
                  </button>
                </div>
                {Array.isArray(cfg.tiles) &&
                  cfg.tiles.map((t: any, idx: number) => (
                    <div key={t.id || idx} className="p-2.5 rounded-xl bg-white border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-2">
                      <input type="text" placeholder="Card Title" value={t.headline || ""} onChange={(e) => {
                        const tiles = [...cfg.tiles];
                        tiles[idx] = { ...tiles[idx], headline: e.target.value };
                        setCfg({ tiles });
                      }} className={INPUT_CLS} />
                      <input type="text" placeholder="Highlight number (optional)" value={t.metric || ""} onChange={(e) => {
                        const tiles = [...cfg.tiles];
                        tiles[idx] = { ...tiles[idx], metric: e.target.value };
                        setCfg({ tiles });
                      }} className={INPUT_CLS} />
                      <input type="text" placeholder="Photo URL" value={t.image || ""} onChange={(e) => {
                        const tiles = [...cfg.tiles];
                        tiles[idx] = { ...tiles[idx], image: e.target.value };
                        setCfg({ tiles });
                      }} className={INPUT_CLS} />
                      <input type="text" placeholder="Link (/products/...)" value={t.href || ""} onChange={(e) => {
                        const tiles = [...cfg.tiles];
                        tiles[idx] = { ...tiles[idx], href: e.target.value };
                        setCfg({ tiles });
                      }} className={`${INPUT_CLS} font-mono`} />
                    </div>
                  ))}
              </div>
            </div>
          )}

          {section.type === "newsletter" && (
            <div className={`${SUBCARD_CLS} p-4`}>
              <label className={LABEL_CLS}>Small Top Label</label>
              <input
                type="text"
                value={cfg.eyebrow || "COMMUNITY & DISPATCHES"}
                onChange={(e) => setCfg({ eyebrow: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
          )}

          <label className="inline-flex items-center gap-2 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={section.isEnabled !== false}
              onChange={(e) => onChange({ ...section, isEnabled: e.target.checked })}
              className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
            />
            <span className="text-xs font-semibold text-slate-700">Show this section on live storefront</span>
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
          <button type="button" onClick={onClose} className={BTN_SECONDARY_CLS}>
            Cancel
          </button>
          <button type="button" onClick={onSave} className={BTN_PRIMARY_CLS}>
            Save Section
          </button>
        </div>
      </div>
    </div>
  );
}

export function VersionHistoryModal({
  history,
  rollingBackVersion,
  onRestore,
  onClose,
}: {
  history: ThemeVersionRecord[];
  rollingBackVersion: number | null;
  onRestore: (version: number) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl max-h-[85vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <RefreshIcon className="text-emerald-600" size={18} />
            Saved Design Versions
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer">
            <XIcon size={18} />
          </button>
        </div>

        <p className={HELP_CLS}>
          Every time you publish changes, a backup is saved here so you can undo mistakes anytime in one click.
        </p>

        <div className="space-y-2.5 pt-1">
          {history.length === 0 && (
            <div className={`${SUBCARD_CLS} p-6 text-center text-xs text-slate-500`}>
              No published backups yet. Click &ldquo;Publish Live&rdquo; whenever you&apos;re happy with your store design.
            </div>
          )}
          {history.map((record) => (
            <div
              key={record.id}
              className={`${SUBCARD_CLS} p-4 flex items-center justify-between gap-4`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-slate-900">Version {record.version}</span>
                  <Badge variant={record.status === "published" ? "published" : "default"} size="sm">
                    {record.status === "published" ? "Published" : "Saved"}
                  </Badge>
                </div>
                <p className="text-xs text-slate-600 truncate">{record.name}</p>
                <span className="text-[11px] text-slate-400 block">
                  Saved on {new Date(record.createdAt).toLocaleDateString()}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onRestore(record.version)}
                disabled={rollingBackVersion === record.version}
                className={BTN_SECONDARY_CLS}
              >
                {rollingBackVersion === record.version ? "Restoring..." : "Restore This"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ConfirmDialogModal({
  title,
  description,
  safeNote,
  confirmLabel,
  confirmTone = "primary",
  busy,
  onConfirm,
  onCancel,
}: {
  title: string;
  description: string;
  safeNote?: string;
  confirmLabel: string;
  confirmTone?: "primary" | "dark" | "danger";
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const btnCls =
    confirmTone === "danger"
      ? "inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-2xs transition cursor-pointer"
      : confirmTone === "dark"
        ? BTN_DARK_CLS
        : BTN_PRIMARY_CLS;

  return (
    <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer">
            <XIcon size={18} />
          </button>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">{description}</p>

        {safeNote && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-start gap-2 text-xs text-emerald-800">
            <CheckCircleIcon size={15} className="text-emerald-600 shrink-0 mt-0.5" />
            <span>{safeNote}</span>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onCancel} className={BTN_SECONDARY_CLS}>
            Cancel
          </button>
          <button type="button" disabled={busy} onClick={onConfirm} className={btnCls}>
            {busy ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
