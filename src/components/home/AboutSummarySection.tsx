import type { SiteSettings } from "@prisma/client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { MotionReveal } from "@/components/layout/MotionReveal";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { ParallaxMedia } from "@/components/motion/ParallaxMedia";
import { type Locale, localize } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export function AboutSummarySection({
  settings,
  locale,
}: {
  settings: SiteSettings;
  locale: Locale;
}) {
  const dict = getDictionary(locale);
  const artistName = localize(settings.artistName, settings.artistNameEn, locale);
  const title = localize(
    settings.aboutShortTitle,
    settings.aboutShortTitleEn,
    locale
  );
  const shortText = localize(
    settings.aboutShortText,
    settings.aboutShortTextEn,
    locale
  );
  const passionText = localize(
    settings.aboutPassionText,
    settings.aboutPassionTextEn,
    locale
  );
  const stylesSummary = localize(
    settings.aboutStylesSummary,
    settings.aboutStylesSummaryEn,
    locale
  );

  return (
    <section
      id="despre-mine"
      className="border-b border-metallic-800/70 bg-obsidian-900 py-12 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <MotionReveal>
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden border border-metallic-800 bg-obsidian-950 p-2">
                <div className="aspect-[3/4] overflow-hidden">
                  <ParallaxMedia strength={40} className="h-full w-full">
                    <img
                      src={
                        settings.artistPortraitUrl ||
                        "/images/demo/artist-portrait.jpg"
                      }
                      alt={`${dict.about.portraitAltPrefix} ${artistName}`}
                      className="h-full w-full object-cover"
                    />
                  </ParallaxMedia>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-metallic-800/80 px-2 py-2 text-[11px] uppercase tracking-[0.2em] text-metallic-400">
                  <span>{artistName}</span>
                  <span>{settings.city}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
                {dict.about.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-3xl leading-tight text-metallic-50 sm:text-4xl">
                {title}
              </h2>

              <div className="mt-6 space-y-5 text-base leading-relaxed text-metallic-300">
                <p>{shortText}</p>
                <p>{passionText}</p>
              </div>

              <div className="mt-7 border-l border-metallic-700 pl-5">
                <p className="text-[11px] uppercase tracking-[0.24em] text-metallic-400">
                  {dict.about.stylesLabel}
                </p>
                <p className="mt-1.5 font-serif text-lg text-metallic-200">
                  {stylesSummary}
                </p>
              </div>

              <div className="mt-8 sm:mt-9">
                <MagneticButton className="w-full sm:w-auto">
                  <Link
                    href="/despre-mine"
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-3 border border-metallic-500 bg-obsidian-850 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-metallic-100 transition hover:border-metallic-200 hover:bg-metallic-50 hover:text-obsidian-950 sm:w-auto"
                  >
                    {dict.about.learnMoreCta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </MagneticButton>
              </div>
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
