import type { PricingTier, SiteSettings } from "@prisma/client";
import { ArrowRight, Info, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { type Locale, localize } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

const MAX_PREVIEW_TIERS = 4;

function hasVoucherPromo(name: string, includesText: string): boolean {
  const haystack = `${name} ${includesText}`.toLowerCase();
  return (
    haystack.includes("tatuaje mari") ||
    haystack.includes("large") ||
    haystack.includes("full-day") ||
    haystack.includes("full day") ||
    haystack.includes("sesiuni extinse") ||
    haystack.includes("voucher") ||
    haystack.includes("150")
  );
}

export function StudioPreviewStrip({
  settings,
  pricingTiers,
  pricingDisclaimer,
  locale,
}: {
  settings: SiteSettings;
  pricingTiers: PricingTier[];
  pricingDisclaimer: string;
  locale: Locale;
}) {
  const dict = getDictionary(locale);
  const artistName = localize(settings.artistName, settings.artistNameEn, locale);
  const aboutShortTitle = localize(
    settings.aboutShortTitle,
    settings.aboutShortTitleEn,
    locale
  );
  const aboutShortText = localize(
    settings.aboutShortText,
    settings.aboutShortTextEn,
    locale
  );
  const aboutStylesSummary = localize(
    settings.aboutStylesSummary,
    settings.aboutStylesSummaryEn,
    locale
  );
  const previewTiers = pricingTiers.slice(0, MAX_PREVIEW_TIERS);

  return (
    <section
      id="despre-mine"
      className="border-b border-metallic-800/70 bg-obsidian-900 py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <article className="metallic-surface flex min-w-0 flex-col justify-between p-5 sm:p-8 lg:col-span-6">
            <div>
              <div className="flex items-start gap-4 sm:gap-5">
                <div className="h-20 w-20 shrink-0 overflow-hidden border border-metallic-700 bg-obsidian-950 sm:h-24 sm:w-24">
                  <img
                    src={
                      settings.artistPortraitUrl ||
                      "/images/demo/artist-portrait.jpg"
                    }
                    alt={`${dict.about.portraitAltPrefix} ${artistName}`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-[0.26em] text-metallic-400">
                    {dict.about.eyebrow} • {settings.city}
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl leading-tight text-metallic-50 sm:text-3xl">
                    {aboutShortTitle}
                  </h2>
                  <p className="mt-1 font-serif text-sm italic text-metallic-300">
                    {artistName}
                  </p>
                </div>
              </div>

              <p className="mt-5 line-clamp-4 text-sm leading-relaxed text-metallic-300">
                {aboutShortText}
              </p>

              {aboutStylesSummary && (
                <div className="mt-5 border-t border-metallic-800/80 pt-4">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-metallic-400">
                    {dict.about.stylesLabel}
                  </p>
                  <p className="mt-1.5 font-serif text-base text-metallic-200">
                    {aboutStylesSummary}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/despre-mine"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-metallic-500 bg-obsidian-950 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-metallic-100 transition hover:border-metallic-200 hover:bg-obsidian-800"
              >
                {dict.about.learnMoreCta}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/aftercare"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-metallic-800 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-metallic-300 transition hover:border-metallic-400 hover:text-metallic-50"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#f0a065]" aria-hidden="true" />
                {dict.aftercare.openGuideCta}
              </Link>
            </div>
          </article>

          <article
            id="preturi"
            className="metallic-surface flex min-w-0 flex-col justify-between p-5 sm:p-8 lg:col-span-6"
          >
            <div>
              <p className="text-[11px] uppercase tracking-[0.26em] text-metallic-400">
                {dict.homeHub.pricingEyebrow}
              </p>
              <h2 className="mt-1.5 font-display text-2xl leading-tight text-metallic-50 sm:text-3xl">
                {dict.homeHub.pricingHeading}
              </h2>
              <p className="mt-2 text-xs text-metallic-400">
                {dict.homeHub.pricingQuickHint}
              </p>

              {previewTiers.length > 0 && (
                <ul className="mt-5 divide-y divide-metallic-800/80 border-y border-metallic-800/80">
                  {previewTiers.map((tier) => {
                    const name = localize(tier.name, tier.nameEn, locale);
                    const duration = localize(
                      tier.durationEstimate,
                      tier.durationEstimateEn,
                      locale
                    );
                    const priceLabel = localize(
                      tier.priceLabel,
                      tier.priceLabelEn,
                      locale
                    );
                    const includesText = localize(
                      tier.includesText,
                      tier.includesTextEn,
                      locale
                    );
                    const showPromo = hasVoucherPromo(name, includesText);

                    return (
                      <li key={tier.id}>
                        <Link
                          href={`/programare?marime=${encodeURIComponent(tier.id)}`}
                          className="group flex min-h-[54px] flex-col items-start justify-between gap-1.5 py-3 transition hover:bg-obsidian-950/60 sm:flex-row sm:items-center sm:gap-4 sm:px-2"
                        >
                          <div className="min-w-0 max-w-full">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate font-display text-base text-metallic-50 transition group-hover:text-white sm:text-lg">
                                {name}
                              </p>
                              {showPromo && (
                                <span className="border border-[#d97b3e]/60 bg-[#2a170c] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#ffd0a8]">
                                  {locale === "en"
                                    ? "OFFER • 150 RON VOUCHER"
                                    : "OFERTĂ • VOUCHER 150 LEI"}
                                </span>
                              )}
                            </div>
                            {duration && (
                              <p className="truncate text-[11px] uppercase tracking-[0.14em] text-metallic-400">
                                {dict.pricing.durationPrefix} {duration}
                              </p>
                            )}
                          </div>
                          <div className="flex w-full min-w-0 items-center justify-between gap-2.5 sm:w-auto sm:shrink-0 sm:justify-end">
                            <span className="font-serif text-base text-metallic-100 sm:text-lg">
                              {priceLabel}
                            </span>
                            <ArrowRight
                              className="h-4 w-4 shrink-0 text-metallic-400 transition group-hover:translate-x-0.5 group-hover:text-[#f0a065]"
                              aria-hidden="true"
                            />
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}

              {pricingDisclaimer && (
                <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-metallic-400">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-metallic-400" aria-hidden="true" />
                  <span>{pricingDisclaimer}</span>
                </p>
              )}
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/preturi"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-metallic-500 bg-obsidian-950 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-metallic-100 transition hover:border-metallic-200 hover:bg-obsidian-800"
              >
                {dict.homeHub.pricingViewAllCta}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/programare"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-metallic-200 bg-metallic-50 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-obsidian-950 transition hover:bg-metallic-200"
              >
                {dict.hero.bookCta}
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
