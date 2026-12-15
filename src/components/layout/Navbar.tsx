"use client";

import type { SiteSettings } from "@prisma/client";
import { Instagram, Menu, Phone, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { sanitizeExternalUrl, sanitizeTelHref } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { LanguageSwitcher } from "./LanguageSwitcher";

interface NavbarProps {
  settings: SiteSettings;
  locale: Locale;
}

export function Navbar({ settings, locale }: NavbarProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const dict = getDictionary(locale);

  const navItems = [
    { label: dict.nav.home, href: "/" },
    { label: dict.nav.about, href: "/#despre-mine" },
    { label: dict.nav.portfolio, href: "/portofoliu" },
    { label: dict.nav.pricing, href: "/#preturi" },
    { label: dict.nav.aftercare, href: "/#aftercare" },
    { label: dict.nav.contact, href: "/#contact" },
  ];

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  const telHref = sanitizeTelHref(settings.phone);
  const instagramHref = sanitizeExternalUrl(settings.instagramUrl);

  return (
    <header className="sticky top-0 z-40 border-b border-metallic-800/80 bg-obsidian-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2.5 sm:gap-4 sm:px-6 sm:py-3 lg:px-8">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-metallic-300 sm:gap-3.5 xl:shrink-0"
        >
          {settings.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt={settings.logoText || dict.nav.logoFallbackAlt}
              loading="eager"
              decoding="sync"
              className="h-12 w-auto max-w-[120px] shrink-0 rounded-sm object-contain brightness-110 contrast-110 drop-shadow-[0_0_10px_rgba(255,255,255,0.14)] transition duration-300 group-hover:scale-[1.03] sm:h-16 sm:max-w-[160px] lg:h-[76px]"
            />
          ) : (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-metallic-700 bg-obsidian-850 font-display text-sm tracking-widest text-metallic-200 transition group-hover:border-metallic-400 sm:h-12 sm:w-12">
              {settings.logoText.slice(0, 2).toUpperCase()}
            </span>
          )}
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-display text-sm tracking-[0.16em] text-metallic-50 sm:text-base sm:tracking-[0.22em] lg:text-lg">
              {settings.logoText}
            </span>
            <span className="truncate text-[10px] uppercase tracking-[0.22em] text-metallic-400 sm:tracking-[0.26em]">
              {settings.city}
            </span>
          </div>
        </Link>

        <nav
          aria-label={dict.nav.mainNavLabel}
          className="hidden items-center gap-5 xl:flex"
        >
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : item.href === "/portofoliu" &&
                  pathname.startsWith("/portofoliu");
            return (
              <Link
                key={item.href + item.label}
                href={item.href}
                className={`text-xs font-medium uppercase tracking-[0.18em] transition hover:text-metallic-50 ${
                  isActive
                    ? "text-metallic-50 underline underline-offset-8"
                    : "text-metallic-400"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={telHref}
            className="inline-flex items-center gap-2 text-xs tracking-wider text-metallic-300 transition hover:text-metallic-50"
            aria-label={`${dict.nav.phoneLabel}: ${settings.phone}`}
          >
            <Phone className="h-3.5 w-3.5 text-metallic-400" />
            <span>{settings.phone}</span>
          </a>

          {instagramHref && (
            <a
              href={instagramHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex h-8 w-8 items-center justify-center border border-metallic-800 text-metallic-300 transition hover:border-metallic-400 hover:text-metallic-50"
            >
              <Instagram className="h-4 w-4" />
            </a>
          )}

          <LanguageSwitcher locale={locale} />

          <Link
            href="/programare"
            className="border border-metallic-300 bg-metallic-50 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-obsidian-950 transition hover:bg-metallic-200"
          >
            {dict.nav.bookCta}
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2 xl:hidden">
          <div className="lg:hidden">
            <LanguageSwitcher locale={locale} compact />
          </div>
          <a
            href={telHref}
            aria-label={`${dict.nav.callLabel} ${settings.phone}`}
            className="flex h-9 w-9 items-center justify-center border border-metallic-800 text-metallic-300 lg:hidden"
          >
            <Phone className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={drawerOpen ? dict.nav.closeMenu : dict.nav.openMenu}
            className="flex h-9 w-9 items-center justify-center border border-metallic-700 text-metallic-100 transition hover:border-metallic-400"
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {drawerOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-metallic-800 bg-obsidian-950 px-6 py-6 xl:hidden"
        >
          <nav aria-label={dict.nav.mobileNavLabel} className="flex flex-col gap-4">
            {navItems.map((item) => (
              <Link
                key={item.href + item.label}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className="border-b border-metallic-800/60 pb-2 text-sm font-medium uppercase tracking-[0.2em] text-metallic-200 transition hover:text-metallic-50"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-6 flex flex-col gap-3">
            <a
              href={telHref}
              className="inline-flex items-center gap-2 text-sm text-metallic-300"
            >
              <Phone className="h-4 w-4" />
              <span>{settings.phone}</span>
            </a>
            {instagramHref && (
              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-metallic-300"
              >
                <Instagram className="h-4 w-4" />
                <span>Instagram</span>
              </a>
            )}
            <Link
              href="/programare"
              onClick={() => setDrawerOpen(false)}
              className="mt-2 border border-metallic-300 bg-metallic-50 px-5 py-3 text-center text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950"
            >
              {dict.nav.bookCta}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
