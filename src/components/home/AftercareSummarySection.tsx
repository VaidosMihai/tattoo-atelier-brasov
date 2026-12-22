import type { AftercareStep } from "@prisma/client";
import { ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { MotionReveal } from "@/components/layout/MotionReveal";
import { type Locale, localize } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export function AftercareSummarySection({
  steps,
  locale,
}: {
  steps: AftercareStep[];
  locale: Locale;
}) {
  const dict = getDictionary(locale);

  return (
    <section
      id="aftercare"
      className="border-b border-metallic-800/70 bg-obsidian-900 py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <MotionReveal>
          <div className="metallic-surface flex flex-col justify-between gap-8 p-7 sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-metallic-400">
                <ShieldCheck className="h-4 w-4 text-metallic-300" aria-hidden="true" />
                <span>{dict.aftercare.eyebrow}</span>
              </div>
              <h2 className="mt-3 font-display text-3xl text-metallic-50 sm:text-4xl">
                {dict.aftercare.heading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-metallic-300">
                {dict.aftercare.subheading}
              </p>

              {steps.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {steps.map((step) => {
                    const title = localize(step.title, step.titleEn, locale);
                    return (
                      <Link
                        key={step.id}
                        href="/aftercare"
                        className="inline-flex max-w-full items-center gap-2 border border-metallic-800 bg-obsidian-950/90 px-3 py-1.5 text-xs text-metallic-200 transition hover:border-metallic-500 hover:text-metallic-50"
                      >
                        <span className="shrink-0 font-mono text-[11px] text-metallic-400">
                          {String(step.stepNumber).padStart(2, "0")}
                        </span>
                        <span className="truncate">{title}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="w-full shrink-0 lg:w-auto">
              <Link
                href="/aftercare"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 border border-metallic-200 bg-metallic-50 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950 transition hover:bg-metallic-200 sm:w-auto"
              >
                <span>{dict.aftercare.openGuideCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
