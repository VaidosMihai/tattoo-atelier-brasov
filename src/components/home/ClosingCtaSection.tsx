import type { SiteSettings } from "@prisma/client";
import {
  ArrowRight,
  ExternalLink,
  HelpCircle,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import Link from "next/link";
import { sanitizeExternalUrl, sanitizeTelHref } from "@/lib/format";
import { type Locale, localize } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildMapsSearchHref, buildWhatsAppHref } from "@/lib/motion-pack";

export function ClosingCtaSection({
  settings,
  locale,
}: {
  settings: SiteSettings;
  locale: Locale;
}) {
  const dict = getDictionary(locale);
  const telHref = sanitizeTelHref(settings.phone);
  const instagramHref = sanitizeExternalUrl(settings.instagramUrl);
  const whatsappHref = buildWhatsAppHref(settings.phone, locale);
  const addressNote = localize(
    settings.addressNote,
    settings.addressNoteEn,
    locale
  );
  const mapsHref = buildMapsSearchHref(settings.city, addressNote);

  return (
    <section className="border-b border-metallic-800/70 bg-obsidian-900 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="metallic-surface flex flex-col justify-between gap-8 p-6 sm:p-8 lg:flex-row lg:items-center lg:p-10">
          <div className="max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.28em] text-metallic-400">
              {dict.homeHub.closingEyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl text-metallic-50 sm:text-4xl">
              {dict.homeHub.closingHeading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-metallic-300">
              {dict.homeHub.closingSubheading}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs tracking-wider text-metallic-300">
              <a
                href={telHref}
                className="inline-flex min-h-[36px] items-center gap-2 transition hover:text-metallic-50"
              >
                <Phone className="h-3.5 w-3.5 text-[#f0a065]" aria-hidden="true" />
                <span>{settings.phone}</span>
              </a>

              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-2 transition hover:text-metallic-50"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#f0a065]" aria-hidden="true" />
                  <span>{dict.homeHub.closingWhatsappCta}</span>
                </a>
              )}

              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 transition hover:text-metallic-50"
              >
                <MapPin className="h-3.5 w-3.5 text-[#f0a065]" aria-hidden="true" />
                <span>{settings.city}</span>
                <ExternalLink className="h-3 w-3 text-metallic-400" aria-hidden="true" />
              </a>

              {instagramHref && (
                <a
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-2 transition hover:text-metallic-50"
                >
                  <Instagram className="h-3.5 w-3.5 text-[#f0a065]" aria-hidden="true" />
                  <span>Instagram</span>
                </a>
              )}

              <Link
                href="/contact#faq"
                className="inline-flex min-h-[36px] items-center gap-2 transition hover:text-metallic-50"
              >
                <HelpCircle className="h-3.5 w-3.5 text-[#f0a065]" aria-hidden="true" />
                <span>{dict.homeHub.closingFaqCta}</span>
              </Link>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <Link
              href="/programare"
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 border border-metallic-200 bg-metallic-50 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950 transition hover:bg-metallic-200"
            >
              {dict.contact.bookNowCta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-metallic-600 bg-obsidian-950 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-metallic-100 transition hover:border-metallic-300 hover:bg-obsidian-800"
            >
              {dict.nav.contact}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
