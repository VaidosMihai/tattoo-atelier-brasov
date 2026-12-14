import type { SiteSettings } from "@prisma/client";
import { Instagram, MapPin, Mail, Phone } from "lucide-react";
import Link from "next/link";
import { sanitizeExternalUrl, sanitizeTelHref } from "@/lib/format";

export function Footer({ settings }: { settings: SiteSettings }) {
  const telHref = sanitizeTelHref(settings.phone);
  const instagramHref = sanitizeExternalUrl(settings.instagramUrl);
  const tiktokHref = sanitizeExternalUrl(settings.tiktokUrl);

  return (
    <footer className="border-t border-metallic-800 bg-obsidian-950">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="font-display text-lg tracking-[0.24em] text-metallic-50">
              {settings.logoText}
            </p>
            <p className="mt-2 text-xs uppercase tracking-[0.2em] text-metallic-400">
              {settings.studioName} • {settings.city}
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-metallic-400">
              {settings.heroTagline}
            </p>
          </div>

          <div>
            <h3 className="font-display text-xs uppercase tracking-[0.22em] text-metallic-200">
              Navigație
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-metallic-400">
              <li>
                <Link href="/" className="transition hover:text-metallic-50">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/despre-mine"
                  className="transition hover:text-metallic-50"
                >
                  Despre mine
                </Link>
              </li>
              <li>
                <Link
                  href="/portofoliu"
                  className="transition hover:text-metallic-50"
                >
                  Portofoliu
                </Link>
              </li>
              <li>
                <Link
                  href="/preturi"
                  className="transition hover:text-metallic-50"
                >
                  Prețuri
                </Link>
              </li>
              <li>
                <Link
                  href="/aftercare"
                  className="transition hover:text-metallic-50"
                >
                  Aftercare
                </Link>
              </li>
              <li>
                <Link
                  href="/programare"
                  className="transition hover:text-metallic-50"
                >
                  Programare
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs uppercase tracking-[0.22em] text-metallic-200">
              Contact & Social
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-metallic-400">
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-metallic-500" />
                <span>{settings.city}, România</span>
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
            © {new Date().getFullYear()} {settings.logoText} — {settings.city}.
            Toate drepturile rezervate.
          </p>
          <Link
            href="/admin"
            className="uppercase tracking-[0.18em] text-metallic-400 transition hover:text-metallic-200"
          >
            Administrare Atelier
          </Link>
        </div>
      </div>
    </footer>
  );
}
