import type { SiteSettings } from "@prisma/client";
import { Instagram, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { sanitizeExternalUrl, sanitizeTelHref } from "@/lib/format";
import { type Locale, localize } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export function Footer({
  settings,
  locale,
}: {
  settings: SiteSettings;
  locale: Locale;
}) {
  const telHref = sanitizeTelHref(settings.phone);
  const instagramHref = sanitizeExternalUrl(settings.instagramUrl);
  const tiktokHref = sanitizeExternalUrl(settings.tiktokUrl);
  const dict = getDictionary(locale);

  const studioName = localize(settings.studioName, settings.studioNameEn, locale);
  const heroTagline = localize(
    settings.heroTagline,
    settings.heroTaglineEn,
    locale
  );

  return (
    <footer className="border-t border-metallic-800 bg-obsidian-950">
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-4">
              {settings.logoUrl && (
                <img
                  src={settings.logoUrl}
                  alt={settings.logoText || studioName}
                  className="h-16 w-auto max-w-[180px] shrink-0 rounded-sm object-contain brightness-110 contrast-110 drop-shadow-[0_0_12px_rgba(255,255,255,0.12)] sm:h-20"
                />
              )}
              <div>
                <p className="font-display text-xl tracking-[0.24em] text-metallic-50">
                  {settings.logoText}
                </p>
                <p className="mt-1.5 text-xs uppercase tracking-[0.2em] text-metallic-400">
                  {studioName} • {settings.city}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-metallic-400">
              {heroTagline}
            </p>
          </div>

          <div>
            <h3 className="font-display text-xs uppercase tracking-[0.22em] text-metallic-200">
              {dict.footer.navHeading}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-metallic-400">
              <li>
                <Link href="/" className="transition hover:text-metallic-50">
                  {dict.footer.links.home}
                </Link>
              </li>
              <li>
                <Link
                  href="/despre-mine"
                  className="transition hover:text-metallic-50"
                >
                  {dict.footer.links.about}
                </Link>
              </li>
              <li>
                <Link
                  href="/portofoliu"
                  className="transition hover:text-metallic-50"
                >
                  {dict.footer.links.portfolio}
                </Link>
              </li>
              <li>
                <Link
                  href="/preturi"
                  className="transition hover:text-metallic-50"
                >
                  {dict.footer.links.pricing}
                </Link>
              </li>
              <li>
                <Link
                  href="/aftercare"
                  className="transition hover:text-metallic-50"
                >
                  {dict.footer.links.aftercare}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition hover:text-metallic-50"
                >
                  {dict.footer.links.contact}
                </Link>
              </li>
              <li>
                <Link
                  href="/programare"
                  className="transition hover:text-metallic-50"
                >
                  {dict.footer.links.booking}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs uppercase tracking-[0.22em] text-metallic-200">
              {dict.footer.contactHeading}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-metallic-400">
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-metallic-500" />
                <span>
                  {settings.city}, {dict.footer.country}
                </span>
              </li>
              <li>
                <a
                  href={telHref}
                  className="inline-flex items-center gap-2.5 transition hover:text-metallic-50"
                >
                  <Phone className="h-4 w-4 shrink-0 text-metallic-500" />
                  <span>{settings.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  className="inline-flex items-center gap-2.5 transition hover:text-metallic-50"
                >
                  <Mail className="h-4 w-4 shrink-0 text-metallic-500" />
                  <span className="break-all">{settings.email}</span>
                </a>
              </li>
              <li className="flex items-center gap-3 pt-1">
                {instagramHref && (
                  <a
                    href={instagramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-metallic-800 px-3 py-1.5 text-xs uppercase tracking-wider text-metallic-300 transition hover:border-metallic-400 hover:text-metallic-50"
                  >
                    <Instagram className="h-3.5 w-3.5" />
                    Instagram
                  </a>
                )}
                {tiktokHref && (
                  <a
                    href={tiktokHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-metallic-800 px-3 py-1.5 text-xs uppercase tracking-wider text-metallic-300 transition hover:border-metallic-400 hover:text-metallic-50"
                  >
                    TikTok
                  </a>
                )}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-metallic-800/70 pt-8 text-xs text-metallic-400 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.logoText} — {settings.city}.{" "}
            {dict.footer.rights}
          </p>
          <Link
            href="/admin"
            className="uppercase tracking-[0.18em] text-metallic-400 transition hover:text-metallic-200"
          >
            {dict.footer.adminLink}
          </Link>
        </div>
      </div>
    </footer>
  );
}
