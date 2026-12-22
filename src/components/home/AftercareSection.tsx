import type { AftercareStep } from "@prisma/client";
import {
  Ban,
  Clock,
  Droplets,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import { MotionReveal } from "@/components/layout/MotionReveal";
import { BackButton } from "@/components/ui/BackButton";
import { type Locale, localize } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

function renderStepIcon(iconKey: string) {
  const cls = "h-5 w-5 text-metallic-200";
  switch (iconKey) {
    case "shield":
      return <ShieldCheck className={cls} />;
    case "droplets":
      return <Droplets className={cls} />;
    case "sparkles":
      return <Sparkles className={cls} />;
    case "clock":
      return <Clock className={cls} />;
    case "ban":
      return <Ban className={cls} />;
    case "sun":
    default:
      return <Sun className={cls} />;
  }
}

export function AftercareSection({
  steps,
  locale,
  headingLevel = "h2",
}: {
  steps: AftercareStep[];
  locale: Locale;
  headingLevel?: "h1" | "h2";
}) {
  const Heading = headingLevel;
  const dict = getDictionary(locale);

  return (
    <section
      id="aftercare"
      className="border-b border-metallic-800/70 bg-obsidian-900 py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <MotionReveal>
          <div className="max-w-2xl">
            {headingLevel === "h1" && (
              <BackButton href="/" label={dict.nav.backHome} className="mb-6" />
            )}
            <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
              {dict.aftercare.eyebrow}
            </p>
            <Heading className="mt-3 font-display text-3xl text-metallic-50 sm:text-5xl">
              {dict.aftercare.heading}
            </Heading>
            <p className="mt-4 text-sm leading-relaxed text-metallic-400">
              {dict.aftercare.subheading}
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {steps.map((step) => {
              const title = localize(step.title, step.titleEn, locale);
              const timeframe = localize(
                step.timeframe,
                step.timeframeEn,
                locale
              );
              const summary = localize(step.summary, step.summaryEn, locale);
              const details = localize(step.details, step.detailsEn, locale);
              const doList = localize(step.doList, step.doListEn, locale);
              const dontList = localize(step.dontList, step.dontListEn, locale);

              return (
                <article
                  key={step.id}
                  className="metallic-surface metallic-card-hover flex flex-col overflow-hidden"
                >
                  {step.imageUrl && (
                    <div className="relative h-40 w-full overflow-hidden border-b border-metallic-800 bg-obsidian-950">
                      <img
                        src={step.imageUrl}
                        alt={title}
                        className="h-full w-full object-cover opacity-55"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-obsidian-900 via-obsidian-900/40 to-transparent" />
                      <div className="absolute bottom-3 left-5 flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center border border-metallic-600 bg-obsidian-950/90">
                          {renderStepIcon(step.iconKey)}
                        </span>
                        <span className="text-[11px] uppercase tracking-[0.22em] text-metallic-300">
                          {dict.aftercare.stagePrefix} 0{step.stepNumber} •{" "}
                          {timeframe}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-6">
                    {!step.imageUrl && (
                      <div className="mb-4 flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center border border-metallic-700 bg-obsidian-950">
                          {renderStepIcon(step.iconKey)}
                        </span>
                        <span className="text-[11px] uppercase tracking-[0.22em] text-metallic-400">
                          {dict.aftercare.stagePrefix} 0{step.stepNumber} •{" "}
                          {timeframe}
                        </span>
                      </div>
                    )}

                    <h3 className="font-display text-xl text-metallic-50">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm font-medium text-metallic-200">
                      {summary}
                    </p>
                    <p className="mt-3 text-xs leading-relaxed text-metallic-400">
                      {details}
                    </p>

                    <div className="mt-5 space-y-3 border-t border-metallic-800/80 pt-4 text-xs">
                      {doList && (
                        <div>
                          <span className="font-semibold uppercase tracking-wider text-metallic-300">
                            {dict.aftercare.doLabel}{" "}
                          </span>
                          <span className="text-metallic-400">{doList}</span>
                        </div>
                      )}
                      {dontList && (
                        <div>
                          <span className="font-semibold uppercase tracking-wider text-metallic-300">
                            {dict.aftercare.dontLabel}{" "}
                          </span>
                          <span className="text-metallic-400">{dontList}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
