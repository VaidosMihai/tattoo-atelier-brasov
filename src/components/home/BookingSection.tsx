import type { StyleCategory } from "@prisma/client";
import { BookingForm } from "@/components/booking/BookingForm";
import { MotionReveal } from "@/components/layout/MotionReveal";

export function BookingSection({
  categories,
  initialStyleSlug,
  initialReferenceNote,
  headingLevel = "h2",
}: {
  categories: StyleCategory[];
  initialStyleSlug?: string;
  initialReferenceNote?: string;
  headingLevel?: "h1" | "h2";
}) {
  const Heading = headingLevel;
  return (
    <section
      id="programare"
      className="border-b border-metallic-800/70 bg-obsidian-950 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <MotionReveal>
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
              Programări
            </p>
            <Heading className="mt-3 font-display text-3xl text-metallic-50 sm:text-5xl">
              Solicită o Programare
            </Heading>
            <p className="mt-4 text-sm leading-relaxed text-metallic-400">
              Descrie proiectul tău și atașează imagini de referință. Cererea
              va fi analizată de artist înainte de confirmarea datei finale.
            </p>
          </div>

          <div className="mt-10">
            <BookingForm
              categories={categories.map((c) => ({
                id: c.id,
                name: c.name,
                slug: c.slug,
              }))}
              initialStyleSlug={initialStyleSlug}
              initialReferenceNote={initialReferenceNote}
            />
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
