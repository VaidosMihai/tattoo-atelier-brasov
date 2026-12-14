import type { PricingTier } from "@prisma/client";
import { ArrowRight, Info } from "lucide-react";
import Link from "next/link";
import { MotionReveal } from "@/components/layout/MotionReveal";

interface PricingSectionProps {
  tiers: PricingTier[];
  disclaimer: string;
  headingLevel?: "h1" | "h2";
}

export function PricingSection({
  tiers,
  disclaimer,
  headingLevel = "h2",
}: PricingSectionProps) {
  const Heading = headingLevel;
  return (
    <section
      id="preturi"
      className="border-b border-metallic-800/70 bg-obsidian-900 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <MotionReveal>
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
              Tarife & Servicii
            </p>
            <Heading className="mt-3 font-display text-3xl text-metallic-50 sm:text-5xl">
              Prețuri Transparente & Estimări
            </Heading>
            <p className="mt-4 text-sm leading-relaxed text-metallic-400">
              Structură clară pe categorii de complexitate și timp de lucru.
              Fiecare tarif poate fi actualizat din panoul de administrare.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tiers.map((tier) => (
              <div
                key={tier.id}
                className="metallic-surface metallic-card-hover flex flex-col justify-between p-7"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-xl text-metallic-50">
                      {tier.name}
                    </h3>
                    {tier.isDemoPlaceholder && (
                      <span className="shrink-0 border border-metallic-700 px-2 py-0.5 text-[10px] uppercase tracking-wider text-metallic-400">
                        Editabil
                      </span>
                    )}
                  </div>

                  <p className="mt-4 font-serif text-2xl text-metallic-100">
                    {tier.priceLabel}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.18em] text-metallic-400">
                    Durată estimată: {tier.durationEstimate}
                  </p>

                  <p className="mt-5 text-sm leading-relaxed text-metallic-300">
                    {tier.description}
                  </p>

                  {tier.includesText && (
                    <p className="mt-5 border-t border-metallic-800 pt-4 text-xs leading-relaxed text-metallic-400">
                      {tier.includesText}
                    </p>
                  )}
                </div>

                <div className="mt-7">
                  <Link
                    href="/#programare"
                    className="inline-flex w-full items-center justify-center gap-2 border border-metallic-600 bg-obsidian-950 px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-metallic-100 transition hover:border-metallic-200 hover:bg-metallic-50 hover:text-obsidian-950"
                  >
                    SOLICITĂ O ESTIMARE
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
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
              SOLICITĂ O ESTIMARE
            </Link>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
