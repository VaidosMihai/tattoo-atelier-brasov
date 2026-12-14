import type { SiteSettings } from "@prisma/client";
import { ArrowRight, Instagram, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { ContactForm } from "@/components/contact/ContactForm";
import { sanitizeExternalUrl, sanitizeTelHref } from "@/lib/format";

export function ContactSection({
  settings,
  headingLevel = "h2",
}: {
  settings: SiteSettings;
  headingLevel?: "h1" | "h2";
}) {
  const Heading = headingLevel;
  const telHref = sanitizeTelHref(settings.phone);
  const instagramHref = sanitizeExternalUrl(settings.instagramUrl);
  const tiktokHref = sanitizeExternalUrl(settings.tiktokUrl);

  return (
    <section id="contact" className="bg-obsidian-950 py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
              Contact
            </p>
            <Heading className="mt-3 font-display text-3xl text-metallic-50 sm:text-5xl">
              Hai să discutăm ideea ta
            </Heading>
            <p className="mt-4 text-sm leading-relaxed text-metallic-400">
              Toate datele de contact (telefon, e-mail, link-uri sociale și
              detalii studio) pot fi actualizate oricând din panoul de
              administrare.
            </p>

            <ul className="mt-9 space-y-5 border-t border-metallic-800 pt-7 text-sm">
              <li className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-metallic-400" />
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-metallic-400">
                    Oraș
                  </p>
                  <p className="mt-1 text-metallic-100">{settings.city}</p>
                  {settings.addressNote && (
                    <p className="mt-0.5 text-xs text-metallic-400">
                      {settings.addressNote}
                    </p>
                  )}
                </div>
              </li>

              <li className="flex items-start gap-3.5">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-metallic-400" />
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-metallic-400">
                    Telefon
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
                    E-mail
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
                PROGRAMEAZĂ-TE ACUM
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
