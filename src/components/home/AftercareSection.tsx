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
  headingLevel = "h2",
}: {
  steps: AftercareStep[];
  headingLevel?: "h1" | "h2";
}) {
  const Heading = headingLevel;
  return (
    <section
      id="aftercare"
      className="border-b border-metallic-800/70 bg-obsidian-900 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <MotionReveal>
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
              Aftercare • Ghid vizual în 6 etape
            </p>
            <Heading className="mt-3 font-display text-3xl text-metallic-50 sm:text-5xl">
              Îngrijirea Tatuajului
            </Heading>
            <p className="mt-4 text-sm leading-relaxed text-metallic-400">
              Vindecarea corectă reprezintă jumătate din calitatea finală a unui
              tatuaj. Urmează cu atenție fiecare etapă de mai jos.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {steps.map((step) => (
              <article
                key={step.id}
                className="metallic-surface metallic-card-hover flex flex-col overflow-hidden"
              >
                {step.imageUrl && (
                  <div className="relative h-40 w-full overflow-hidden border-b border-metallic-800 bg-obsidian-950">
                    <img
                      src={step.imageUrl}
                      alt={step.title}
                      className="h-full w-full object-cover opacity-55"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian-900 via-obsidian-900/40 to-transparent" />
                    <div className="absolute bottom-3 left-5 flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center border border-metallic-600 bg-obsidian-950/90">
                        {renderStepIcon(step.iconKey)}
                      </span>
                      <span className="text-[11px] uppercase tracking-[0.22em] text-metallic-300">
                        Etapa 0{step.stepNumber} • {step.timeframe}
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
                        Etapa 0{step.stepNumber} • {step.timeframe}
                      </span>
                    </div>
                  )}

                  <h3 className="font-display text-xl text-metallic-50">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm font-medium text-metallic-200">
                    {step.summary}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-metallic-400">
                    {step.details}
                  </p>

                  <div className="mt-5 space-y-3 border-t border-metallic-800/80 pt-4 text-xs">
                    {step.doList && (
                      <div>
                        <span className="font-semibold uppercase tracking-wider text-metallic-300">
                          Recomandat:{" "}
                        </span>
                        <span className="text-metallic-400">{step.doList}</span>
                      </div>
                    )}
                    {step.dontList && (
                      <div>
                        <span className="font-semibold uppercase tracking-wider text-metallic-300">
                          De evitat:{" "}
                        </span>
                        <span className="text-metallic-400">{step.dontList}</span>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
