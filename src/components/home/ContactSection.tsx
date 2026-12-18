import type { SiteSettings } from "@prisma/client";
import {
  ArrowRight,
  ExternalLink,
  Instagram,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import Link from "next/link";
import { ContactForm } from "@/components/contact/ContactForm";
import { BackButton } from "@/components/ui/BackButton";
import { sanitizeExternalUrl, sanitizeTelHref } from "@/lib/format";
import { type Locale, localize } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildMapsSearchHref } from "@/lib/motion-pack";

export function ContactSection({
  settings,
  locale,
  headingLevel = "h2",
}: {
  settings: SiteSettings;
  locale: Locale;
  headingLevel?: "h1" | "h2";
}) {
  const Heading = headingLevel;
  const telHref = sanitizeTelHref(settings.phone);
  const instagramHref = sanitizeExternalUrl(settings.instagramUrl);
  const tiktokHref = sanitizeExternalUrl(settings.tiktokUrl);
  const dict = getDictionary(locale);
  const addressNote = localize(
    settings.addressNote,
    settings.addressNoteEn,
    locale
  );

  return (
    <section id="contact" className="bg-obsidian-950 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            {headingLevel === "h1" && (
              <BackButton href="/" label={dict.nav.backHome} className="mb-6" />
            )}
            <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
              {dict.contact.eyebrow}
            </p>
            <Heading className="mt-3 font-display text-3xl text-metallic-50 sm:text-5xl">
              {dict.contact.heading}
            </Heading>
            <p className="mt-4 text-sm leading-relaxed text-metallic-400">
              {dict.contact.subheading}
            </p>

            <ul className="mt-9 space-y-5 border-t border-metallic-800 pt-7 text-sm">
              <li className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-metallic-400" />
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-metallic-400">
                    {dict.contact.cityLabel}
                  </p>
                  <p className="mt-1 text-metallic-100">{settings.city}</p>
                  {addressNote && (
                    <p className="mt-0.5 text-xs text-metallic-400">
                      {addressNote}
                    </p>
                  )}
                  <p className="mt-1.5">
                    <a
                      href={buildMapsSearchHref(settings.city, addressNote)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#f0a065] transition hover:text-[#ffd0a8]"
                    >
                      <span>
                        {locale === "en"
                          ? "Open in Google Maps"
                          : "Deschide în Google Maps"}
                      </span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3.5">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-metallic-400" />
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-metallic-400">
                    {dict.contact.phoneLabel}
                  </p>
                  <p className="mt-1">
                    <a
                      href={telHref}
                      className="text-metallic-100 transition hover:text-metallic-300"
                    >
                      {settings.phone}
                    </a>
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3.5">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-metallic-400" />
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-metallic-400">
                    {dict.contact.emailLabel}
                  </p>
                  <p className="mt-1">
                    <a
                      href={`mailto:${settings.email}`}
                      className="break-all text-metallic-100 transition hover:text-metallic-300"
                    >
                      {settings.email}
                    </a>
                  </p>
                </div>
              </li>
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              {instagramHref && (
                <a
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-metallic-700 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-metallic-200 transition hover:border-metallic-300"
                >
                  <Instagram className="h-4 w-4" />
                  Instagram
                </a>
              )}
              {tiktokHref && (
                <a
                  href={tiktokHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-metallic-700 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-metallic-200 transition hover:border-metallic-300"
                >
                  TikTok
                </a>
              )}
            </div>

            <div className="mt-10">
              <Link
                href="/programare"
                className="inline-flex items-center gap-3 border border-metallic-200 bg-metallic-50 px-8 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-obsidian-950 transition hover:bg-metallic-200"
              >
                {dict.contact.bookNowCta}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm locale={locale} />
          </div>
        </div>
      </div>
    </section>
  );
}
