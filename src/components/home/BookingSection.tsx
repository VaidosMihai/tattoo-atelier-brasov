import type { StyleCategory } from "@prisma/client";
import { BookingForm } from "@/components/booking/BookingForm";
import { MotionReveal } from "@/components/layout/MotionReveal";
import { type Locale, localize } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export function BookingSection({
  categories,
  locale,
  initialStyleSlug,
  initialReferenceNote,
  headingLevel = "h2",
}: {
  categories: StyleCategory[];
  locale: Locale;
  initialStyleSlug?: string;
  initialReferenceNote?: string;
  headingLevel?: "h1" | "h2";
}) {
  const Heading = headingLevel;
  const dict = getDictionary(locale);

  return (
    <section
      id="programare"
      className="border-b border-metallic-800/70 bg-obsidian-950 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <MotionReveal>
          <div className="max-w-2xl">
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
              locale={locale}
              initialStyleSlug={initialStyleSlug}
              initialReferenceNote={initialReferenceNote}
            />
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
