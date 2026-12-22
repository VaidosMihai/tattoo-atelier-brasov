import type { PricingTier } from "@prisma/client";
import { Info } from "lucide-react";
import Link from "next/link";
import { PricingEstimateLink } from "@/components/home/PricingEstimateLink";
import { MotionReveal } from "@/components/layout/MotionReveal";
import { BackButton } from "@/components/ui/BackButton";
import {
  formatPricingTierSizeLabel,
  parseIncludesList,
  parseRichTextBlocks,
} from "@/lib/format";
import { type Locale, localize } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

interface PricingSectionProps {
  tiers: PricingTier[];
  disclaimer: string;
  locale: Locale;
  headingLevel?: "h1" | "h2";
}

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

export function PricingSection({
  tiers,
  disclaimer,
  locale,
  headingLevel = "h2",
}: PricingSectionProps) {
  const Heading = headingLevel;
  const dict = getDictionary(locale);

  return (
    <section
      id="preturi"
      className="border-b border-metallic-800/70 bg-obsidian-900 py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <MotionReveal>
          <div className="max-w-2xl">
            {headingLevel === "h1" && (
              <BackButton href="/" label={dict.nav.backHome} className="mb-6" />
            )}
            <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
              {dict.pricing.eyebrow}
            </p>
            <Heading className="mt-3 font-display text-3xl text-metallic-50 sm:text-5xl">
              {dict.pricing.heading}
            </Heading>
            <p className="mt-4 text-sm leading-relaxed text-metallic-400">
              {dict.pricing.subheading}
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tiers.map((tier) => {
              const name = localize(tier.name, tier.nameEn, locale);
              const priceLabel = localize(
                tier.priceLabel,
                tier.priceLabelEn,
                locale
              );
              const duration = localize(
                tier.durationEstimate,
                tier.durationEstimateEn,
                locale
              );
              const description = localize(
                tier.description,
                tier.descriptionEn,
                locale
              );
              const includesText = localize(
                tier.includesText,
                tier.includesTextEn,
                locale
              );
              const parsedDescription = parseRichTextBlocks(description);
              const parsedIncludes = parseIncludesList(includesText);
              const showPromo = hasVoucherPromo(name, includesText);

              return (
                <div
                  key={tier.id}
                  className={`metallic-surface metallic-card-hover relative flex flex-col justify-between overflow-hidden p-5 sm:p-7 ${
                    showPromo ? "border-[#d97b3e]/60" : ""
                  }`}
                >
                  <div>
                    {showPromo && (
                      <div className="-mx-5 -mt-5 mb-5 flex items-center justify-between gap-2 border-b border-[#d97b3e]/50 bg-gradient-to-r from-[#2a170c] via-[#3a1f0f] to-[#1f120a] px-5 py-2.5 sm:-mx-7 sm:-mt-7 sm:px-7">
                        <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#ffd0a8]">
                          {locale === "en" ? "OFFER • PROMO" : "OFERTĂ • PROMOȚIE"}
                        </span>
                        <span className="text-[11px] font-semibold text-[#f0a065]">
                          {locale === "en"
                            ? "150 RON voucher for next tattoo"
                            : "Voucher 150 lei pt. următorul tatuaj"}
                        </span>
                      </div>
                    )}
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-xl text-metallic-50">
                        {name}
                      </h3>
                      {tier.isDemoPlaceholder && (
                        <span className="shrink-0 border border-metallic-700 px-2 py-0.5 text-[10px] uppercase tracking-wider text-metallic-400">
                          {dict.pricing.editableBadge}
                        </span>
                      )}
                    </div>

                    <p className="mt-4 font-serif text-2xl text-metallic-100">
                      {priceLabel}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-[0.18em] text-metallic-400">
                      {dict.pricing.durationPrefix} {duration}
                    </p>

                    <div className="mt-5 space-y-2.5 text-sm leading-relaxed text-metallic-300">
                      {parsedDescription.map((block, blockIdx) =>
                        block.type === "paragraph" ? (
                          <p key={blockIdx}>{block.text}</p>
                        ) : (
                          <ul key={blockIdx} className="space-y-1.5">
                            {block.items.map((item, itemIdx) => (
                              <li key={itemIdx} className="flex items-start gap-2.5">
                                <span
                                  aria-hidden="true"
                                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-metallic-300"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        )
                      )}
                    </div>

                    {parsedIncludes.items.length > 0 ? (
                      <div className="mt-5 border-t border-metallic-800 pt-4 text-xs leading-relaxed text-metallic-400">
                        {parsedIncludes.heading && (
                          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-metallic-300">
                            {parsedIncludes.heading}
                          </p>
                        )}
                        <ul className="space-y-1.5">
                          {parsedIncludes.items.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2.5">
                              <span
                                aria-hidden="true"
                                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-metallic-300"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : parsedIncludes.plainText ? (
                      <p className="mt-5 border-t border-metallic-800 pt-4 text-xs leading-relaxed text-metallic-400">
                        {parsedIncludes.plainText}
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-7">
                    <PricingEstimateLink
                      tierId={tier.id}
                      sizeLabel={formatPricingTierSizeLabel(name, description)}
                      ctaLabel={dict.pricing.estimateCta}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-6 border border-metallic-800 bg-obsidian-950/90 p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-metallic-400" />
              <p className="text-sm leading-relaxed text-metallic-300">
                {disclaimer}
              </p>
            </div>
            <Link
              href="/programare"
              className="shrink-0 border border-metallic-300 bg-metallic-50 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950 transition hover:bg-metallic-200"
            >
              {dict.pricing.estimateCta}
            </Link>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
