import type { PricingTier, StyleCategory } from "@prisma/client";
import { BookingForm } from "@/components/booking/BookingForm";
import { MotionReveal } from "@/components/layout/MotionReveal";
import { BackButton } from "@/components/ui/BackButton";
import { formatPricingTierSizeLabel } from "@/lib/format";
import { type Locale, localize } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export function BookingSection({
  categories,
  pricingTiers = [],
  locale,
  initialStyleSlug,
  initialReferenceNote,
  initialSizeId,
  headingLevel = "h2",
}: {
  categories: StyleCategory[];
  pricingTiers?: PricingTier[];
  locale: Locale;
  initialStyleSlug?: string;
  initialReferenceNote?: string;
  initialSizeId?: string;
  headingLevel?: "h1" | "h2";
}) {
  const Heading = headingLevel;
  const dict = getDictionary(locale);
  const sizeOptions = pricingTiers.map((tier) => {
    const name = localize(tier.name, tier.nameEn, locale);
    const description = localize(tier.description, tier.descriptionEn, locale);
    return {
      id: tier.id,
      name,
      label: formatPricingTierSizeLabel(name, description),
    };
  });

  return (
    <section
      id="programare"
      className="border-b border-metallic-800/70 bg-obsidian-950 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <MotionReveal>
          <div className="max-w-2xl">
            {headingLevel === "h1" && (
              <BackButton href="/" label={dict.nav.backHome} className="mb-6" />
            )}
            <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
              {dict.booking.eyebrow}
            </p>
            <Heading className="mt-3 font-display text-3xl text-metallic-50 sm:text-5xl">
              {dict.booking.heading}
            </Heading>
            <p className="mt-4 text-sm leading-relaxed text-metallic-400">
              {dict.booking.subheading}
            </p>
          </div>

          <div className="mt-10">
            <BookingForm
              categories={categories.map((c) => ({
                id: c.id,
                name: localize(c.name, c.nameEn, locale),
                slug: c.slug,
              }))}
              sizeOptions={sizeOptions}
              locale={locale}
              initialStyleSlug={initialStyleSlug}
              initialReferenceNote={initialReferenceNote}
              initialSizeId={initialSizeId}
            />
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
