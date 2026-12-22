import type { SiteSettings } from "@prisma/client";
import { ArrowDownRight, Instagram, Phone } from "lucide-react";
import Link from "next/link";
import { HeroInkCanvas } from "@/components/motion/HeroInkCanvas";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { ParallaxMedia } from "@/components/motion/ParallaxMedia";
import { sanitizeExternalUrl, sanitizeTelHref } from "@/lib/format";
import { type Locale, localize } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export function HeroSection({
  settings,
  locale,
}: {
  settings: SiteSettings;
  locale: Locale;
}) {
  const telHref = sanitizeTelHref(settings.phone);
  const instagramHref = sanitizeExternalUrl(settings.instagramUrl);
  const dict = getDictionary(locale);

  const studioName = localize(settings.studioName, settings.studioNameEn, locale);
  const artistName = localize(settings.artistName, settings.artistNameEn, locale);
  const heroTagline = localize(
    settings.heroTagline,
    settings.heroTaglineEn,
    locale
  );
  const heroSubtitle = localize(
    settings.heroSubtitle,
    settings.heroSubtitleEn,
    locale
  );

  return (
    <section
      id="hero"
      className="relative flex min-h-[calc(100svh-4.5rem)] items-center overflow-hidden border-b border-metallic-800/80 bg-obsidian-950 sm:min-h-[82vh]"
    >
      <div className="absolute inset-0">
        <ParallaxMedia strength={64} className="h-full w-full">
          <img
            src={settings.heroBackgroundUrl || "/images/demo/hero-bg.jpg"}
            alt={dict.hero.backdropAlt}
            className="h-full w-full object-cover object-[66%_center] opacity-85 brightness-110 contrast-105 sm:object-center"
          />
        </ParallaxMedia>
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian-950/90 via-obsidian-950/65 to-obsidian-950/25 sm:via-obsidian-950/50 sm:via-50% sm:to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian-900/85 via-transparent via-35% to-obsidian-950/35" />
        <HeroInkCanvas />
      </div>

      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-3 border border-metallic-800 bg-obsidian-900/80 px-4 py-1.5 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-metallic-300" />
            <span className="text-[11px] uppercase tracking-[0.26em] text-metallic-300">
              {studioName} • {settings.city}
            </span>
          </div>

          <h1 className="fx-cinematic-rise mt-6 font-display text-3xl font-medium leading-[1.12] tracking-wide text-metallic-50 sm:mt-7 sm:text-6xl lg:text-7xl">
            {heroTagline}
          </h1>

          <p className="mt-5 max-w-2xl font-serif text-lg leading-relaxed text-metallic-300 sm:mt-6 sm:text-xl">
            {heroSubtitle}
          </p>

          <div className="mt-8 flex flex-col items-stretch gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <MagneticButton className="w-full sm:w-auto">
              <Link
                href="/#programare"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-metallic-200 bg-metallic-50 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-obsidian-950 transition hover:bg-metallic-200 sm:w-auto sm:py-4"
              >
                {dict.hero.bookCta}
                <ArrowDownRight className="h-4 w-4" />
              </Link>
            </MagneticButton>

            <MagneticButton className="w-full sm:w-auto">
              <Link
                href="/portofoliu"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-metallic-600 bg-obsidian-900/75 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-metallic-100 backdrop-blur-sm transition hover:border-metallic-300 hover:bg-obsidian-800 sm:w-auto sm:py-4"
              >
                {dict.hero.portfolioCta}
              </Link>
            </MagneticButton>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-6 border-t border-metallic-800/80 pt-7 text-xs tracking-wider text-metallic-300">
            <a
              href={telHref}
              className="inline-flex items-center gap-2.5 transition hover:text-metallic-50"
            >
              <Phone className="h-4 w-4 text-metallic-400" />
              <span>{settings.phone}</span>
            </a>

            {instagramHref && (
              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 transition hover:text-metallic-50"
              >
                <Instagram className="h-4 w-4 text-metallic-400" />
                <span>{dict.hero.instagram}</span>
              </a>
            )}

            <span className="text-metallic-400">•</span>
            <span className="uppercase tracking-[0.2em] text-metallic-400">
              {artistName}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
