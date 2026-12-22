import { ArrowRight, Award, Compass, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { BackButton } from "@/components/ui/BackButton";
import { localize } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getServerLocale } from "@/lib/i18n/server";
import { getSiteSettings } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = await getServerLocale();
  return buildPageMetadata({
    title:
      locale === "en"
        ? "About Me | Tattoo Artist Brașov"
        : "Despre Mine | Artist Tatuator Brașov",
    description:
      locale === "en"
        ? "Experience, tattooing techniques, artistic philosophy, and studio workflow in Brașov."
        : "Experiența, tehnicile utilizate, filosofia artistică și modul de lucru al artistului tatuator din Brașov.",
    path: "/despre-mine",
  });
}

export default async function AboutPage() {
  const [settings, locale] = await Promise.all([
    getSiteSettings(),
    getServerLocale(),
  ]);
  const dict = getDictionary(locale);

  const artistName = localize(settings.artistName, settings.artistNameEn, locale);
  const studioName = localize(settings.studioName, settings.studioNameEn, locale);
  const longBio = localize(settings.aboutLongBio, settings.aboutLongBioEn, locale);
  const experience = localize(
    settings.aboutExperience,
    settings.aboutExperienceEn,
    locale
  );
  const techniques = localize(
    settings.aboutTechniques,
    settings.aboutTechniquesEn,
    locale
  );
  const philosophy = localize(
    settings.aboutPhilosophy,
    settings.aboutPhilosophyEn,
    locale
  );
  const workflow = localize(
    settings.aboutWorkflow,
    settings.aboutWorkflowEn,
    locale
  );

  return (
    <div className="bg-obsidian-950">
      <section className="border-b border-metallic-800/80 py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BackButton href="/" label={dict.nav.backHome} className="mb-8" />
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <div className="border border-metallic-800 bg-obsidian-900 p-2">
                <div className="aspect-[3/4] overflow-hidden bg-obsidian-950">
                  <img
                    src={
                      settings.artistPortraitUrl ||
                      "/images/demo/artist-portrait.jpg"
                    }
                    alt={artistName}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
                {dict.about.pageEyebrow} • {settings.city}
              </p>
              <h1 className="mt-3 font-display text-4xl text-metallic-50 sm:text-5xl">
                {artistName}
              </h1>
              <p className="mt-2 font-serif text-xl italic text-metallic-300">
                {studioName}
              </p>

              <p className="mt-6 text-base leading-relaxed text-metallic-300">
                {longBio}
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/programare"
                  className="inline-flex items-center gap-2 border border-metallic-200 bg-metallic-50 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950 transition hover:bg-metallic-200"
                >
                  {dict.hero.bookCta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/portofoliu"
                  className="inline-flex items-center gap-2 border border-metallic-700 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-metallic-200 transition hover:border-metallic-300"
                >
                  {dict.hero.portfolioCta}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            <article className="metallic-surface p-8">
              <div className="flex items-center gap-3">
                <Award className="h-5 w-5 text-metallic-300" />
                <h2 className="font-display text-2xl text-metallic-50">
                  {dict.about.experienceHeading}
                </h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-metallic-300">
                {experience}
              </p>
            </article>

            <article className="metallic-surface p-8">
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-metallic-300" />
                <h2 className="font-display text-2xl text-metallic-50">
                  {dict.about.techniquesHeading}
                </h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-metallic-300">
                {techniques}
              </p>
            </article>

            <article className="metallic-surface p-8">
              <div className="flex items-center gap-3">
                <Compass className="h-5 w-5 text-metallic-300" />
                <h2 className="font-display text-2xl text-metallic-50">
                  {dict.about.philosophyHeading}
                </h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-metallic-300">
                {philosophy}
              </p>
            </article>

            <article className="metallic-surface p-8">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-metallic-300" />
                <h2 className="font-display text-2xl text-metallic-50">
                  {dict.about.workflowHeading}
                </h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-metallic-300">
                {workflow}
              </p>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
