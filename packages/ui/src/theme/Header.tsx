"use client";

import React, { useState } from "react";
import type { PublicPublishedTheme } from "@the-ecom-buddy/types";
import { MobileNavDrawer } from "./MobileNavDrawer";
import type { StoreRegion } from "./types";

interface HeaderProps {
  theme: PublicPublishedTheme;
  regions?: StoreRegion[];
  currentRegion?: StoreRegion;
  cartItemCount?: number;
  onOpenCartDrawer?: () => void;
  onSelectRegion?: (region: StoreRegion) => void;
  onOpenSearch?: () => void;
}

const DEFAULT_STORE_NAV_ITEMS = [
  { id: "nav_home", href: "/", label: "Home" },
  { id: "nav_products", href: "/products", label: "Products" },
  { id: "nav_collections", href: "/collections", label: "Collections" },
  { id: "nav_offers", href: "/offers", label: "Offers", badge: "SALE" },
  { id: "nav_contact", href: "/contact", label: "Contacts" },
];

export const Header: React.FC<HeaderProps> = ({
  theme,
  regions = [],
  currentRegion,
  cartItemCount = 0,
  onOpenCartDrawer,
  onSelectRegion,
  onOpenSearch,
}) => {
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);

  const { announcement, identity, navigation, styling } = theme;
  const headerStyle = styling?.headerStyle || "floating";
  const showAnnouncement = announcement?.enabled && !announcementDismissed && announcement?.text;

  const navItems =
    navigation?.menuItems && navigation.menuItems.length > 0
      ? navigation.menuItems
      : DEFAULT_STORE_NAV_ITEMS;

  const persistRegion = (reg: StoreRegion) => {
    if (typeof document !== "undefined") {
      document.cookie = `_medusa_region_id=${encodeURIComponent(reg.id)}; path=/; max-age=31536000; SameSite=Lax`;
    }
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem("_medusa_region_id", reg.id);
        window.localStorage.setItem("_medusa_currency_code", reg.currency_code);
      } catch {}
    }
    setIsCurrencyDropdownOpen(false);
    if (onSelectRegion) {
      onSelectRegion(reg);
    } else if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  const hasCustomLogo =
    identity?.logoUrl &&
    identity.logoUrl !== "/images/logo.svg" &&
    !identity.logoUrl.endsWith("/logo.svg");

  const renderBrandWordmark = () => (
    <a href="/" className="group flex items-center gap-3 focus:outline-none select-none shrink-0">
      {hasCustomLogo && (
        <img
          src={identity.logoUrl}
          alt={identity.storeName || "Store Logo"}
          className="h-8 sm:h-9 w-auto object-contain max-w-[140px]"
        />
      )}
      <div className="flex flex-col">
        <span
          style={{
            fontFamily: "var(--font-display)",
            color: "var(--header-text)",
          }}
          className="text-lg sm:text-xl lg:text-2xl font-semibold tracking-[0.12em] uppercase leading-none whitespace-nowrap group-hover:opacity-80 transition-opacity"
        >
          {identity.storeName || "The Ecom Buddy"}
        </span>
        {identity.tagline && headerStyle !== "minimal" && (
          <span
            style={{ color: "var(--text-muted)" }}
            className="hidden sm:block text-[8px] sm:text-[9px] uppercase tracking-[0.22em] font-medium mt-1 truncate max-w-[220px]"
          >
            {identity.tagline}
          </span>
        )}
      </div>
    </a>
  );

  const renderActionIcons = () => (
    <div className="flex items-center gap-3 sm:gap-4 lg:gap-5 shrink-0 pl-2">
      {navigation?.showCurrencyPicker && regions.length > 0 && (
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
            style={{ color: "var(--header-text)" }}
            className="flex items-center gap-1 text-[11px] font-mono tracking-widest uppercase py-1 hover:opacity-75 transition-opacity focus:outline-none"
            aria-label="Select currency"
            aria-expanded={isCurrencyDropdownOpen}
          >
            <span>{currentRegion?.currency_code || "INR"}</span>
            <svg
              className={`w-3 h-3 opacity-60 transition-transform ${isCurrencyDropdownOpen ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {isCurrencyDropdownOpen && (
            <div
              style={{
                backgroundColor: "var(--surface-base)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)",
                borderRadius: "var(--theme-radius)",
              }}
              className="absolute right-0 mt-3 w-48 border shadow-xl py-2 z-50 text-xs"
              onMouseLeave={() => setIsCurrencyDropdownOpen(false)}
            >
              <div
                style={{
                  color: "var(--text-muted)",
                  borderColor: "var(--border-subtle)",
                }}
                className="px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] border-b"
              >
                Region &amp; Currency
              </div>
              {regions.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => persistRegion(reg)}
                  style={{
                    backgroundColor:
                      currentRegion?.id === reg.id ? "var(--surface-subtle)" : "transparent",
                    color:
                      currentRegion?.id === reg.id ? "var(--brand-primary)" : "var(--text-primary)",
                  }}
                  className="w-full text-left px-3.5 py-2 flex items-center justify-between hover:opacity-85 transition-opacity"
                >
                  <span className="truncate pr-2 font-medium">{reg.name}</span>
                  <span className="uppercase font-mono text-[10px] opacity-75">
                    {reg.currency_code}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {navigation?.showSearch && (
        <button
          type="button"
          onClick={onOpenSearch || (() => { window.location.href = "/search"; })}
          style={{ color: "var(--header-text)" }}
          className="p-1.5 hover:opacity-70 transition-opacity focus:outline-none"
          aria-label="Search collection"
        >
          <svg className="w-4 h-4 sm:w-[18px] sm:h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>
      )}

      {navigation?.showAccount && (
        <a
          href="/account"
          style={{ color: "var(--header-text)" }}
          className="p-1.5 hover:opacity-70 transition-opacity focus:outline-none"
          aria-label="Client account"
        >
          <svg className="w-4 h-4 sm:w-[18px] sm:h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </a>
      )}

      {navigation?.showCart && (
        <a
          href="/cart"
          onClick={(e) => {
            if (onOpenCartDrawer) {
              e.preventDefault();
              onOpenCartDrawer();
            }
          }}
          style={{ color: "var(--header-text)" }}
          className="flex items-center gap-1.5 p-1.5 hover:opacity-75 transition-opacity focus:outline-none group"
          aria-label={`Shopping bag containing ${cartItemCount} items`}
        >
          <svg className="w-4 h-4 sm:w-[18px] sm:h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <span className="text-[11px] font-mono tracking-widest font-semibold uppercase">
            ({cartItemCount})
          </span>
        </a>
      )}
    </div>
  );

  const renderNavLinks = () => (
    <nav className="hidden lg:flex items-center justify-center gap-5 xl:gap-8 min-w-0">
      {navItems.map((item) => (
        <a
          key={item.id}
          href={item.href}
          style={{ color: "var(--header-text)" }}
          className="relative py-2 text-[11px] xl:text-xs font-medium tracking-[0.15em] uppercase hover:opacity-75 transition-opacity whitespace-nowrap flex items-center gap-1.5 group shrink-0"
        >
          <span>{item.label}</span>
          {item.badge && (
            <span
              style={{
                backgroundColor: "var(--brand-primary)",
                color: "var(--brand-on-primary)",
              }}
              className="px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.12em] rounded"
            >
              {item.badge}
            </span>
          )}
          <span
            style={{ backgroundColor: "var(--brand-primary)" }}
            className="absolute bottom-0 left-0 w-0 h-[1.5px] group-hover:w-full transition-all duration-300"
          />
        </a>
      ))}
    </nav>
  );

  return (
    <header
      style={{
        backgroundColor: "var(--header-bg)",
        color: "var(--header-text)",
        borderColor: "var(--border-subtle)",
      }}
      className="w-full sticky top-0 z-50 backdrop-blur-md border-b transition-colors"
    >
      {/* Announcement Bar */}
      {showAnnouncement && (
        <div
          style={{
            backgroundColor: announcement.bgColor || "var(--brand-primary)",
            color: announcement.textColor || "var(--brand-on-primary)",
          }}
          className="relative px-4 py-2 text-[10px] sm:text-[11px] font-medium tracking-[0.18em] uppercase text-center flex items-center justify-center"
        >
          <div className="flex-1 flex items-center justify-center gap-2">
            {announcement.linkUrl ? (
              <a href={announcement.linkUrl} className="hover:underline">
                <span>{announcement.text}</span>
              </a>
            ) : (
              <span>{announcement.text}</span>
            )}
          </div>
          {announcement.closeable && (
            <button
              type="button"
              onClick={() => setAnnouncementDismissed(true)}
              className="absolute right-4 p-1 rounded opacity-75 hover:opacity-100 transition-opacity"
              aria-label="Dismiss announcement"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      )}

      {/* STACKED LAYOUT (Classic Couture / Athletic Two-Row Store Header) */}
      {headerStyle === "stacked" ? (
        <div className="w-full">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-2 -ml-2 focus:outline-none"
                aria-label="Open navigation menu"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <span className="hidden lg:inline-block text-[10px] font-mono uppercase tracking-[0.2em] opacity-60">
                Global Direct Store
              </span>
            </div>

            {renderBrandWordmark()}

            {renderActionIcons()}
          </div>

          <div
            style={{ borderColor: "var(--border-subtle)" }}
            className="hidden lg:flex border-t py-1.5 px-4 justify-center"
          >
            {renderNavLinks()}
          </div>
        </div>
      ) : (
        /* STANDARD SINGLE-ROW HEADER (Floating / Sticky / Minimal) */
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto flex items-center justify-between h-16 sm:h-20 gap-4 lg:gap-8">
            <div className="flex items-center gap-3 sm:gap-5 shrink-0">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-2 -ml-2 focus:outline-none"
                aria-label="Open navigation menu"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              {renderBrandWordmark()}
            </div>

            {renderNavLinks()}

            {renderActionIcons()}
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      <MobileNavDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        theme={theme}
        regions={regions}
        currentRegion={currentRegion}
        cartItemCount={cartItemCount}
        onSelectRegion={persistRegion}
        onOpenSearch={onOpenSearch}
      />
    </header>
  );
};
