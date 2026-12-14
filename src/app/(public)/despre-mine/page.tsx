import { ArrowRight, Award, Compass, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { getSiteSettings } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Despre Mine | Artist Tatuator Brașov",
  description:
    "Experiența, tehnicile utilizate, filosofia artistică și modul de lucru al artistului tatuator din Brașov.",
  path: "/despre-mine",
});

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <div className="bg-obsidian-950">
      <section className="border-b border-metallic-800/80 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <div className="border border-metallic-800 bg-obsidian-900 p-2">
                <div className="aspect-[3/4] overflow-hidden bg-obsidian-950">
                  <img
                    src={
                      settings.artistPortraitUrl ||
                      "/images/demo/artist-portrait.jpg"
                    }
                    alt={settings.artistName}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
                Despre Artist • {settings.city}
              </p>
              <h1 className="mt-3 font-display text-4xl text-metallic-50 sm:text-5xl">
                {settings.artistName}
              </h1>
              <p className="mt-2 font-serif text-xl italic text-metallic-300">
                {settings.studioName}
              </p>

              <p className="mt-6 text-base leading-relaxed text-metallic-300">
                {settings.aboutLongBio}
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/programare"
                  className="inline-flex items-center gap-2 border border-metallic-200 bg-metallic-50 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950 transition hover:bg-metallic-200"
                >
                  PROGRAMEAZĂ-TE
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/portofoliu"
                  className="inline-flex items-center gap-2 border border-metallic-700 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-metallic-200 transition hover:border-metallic-300"
                >
                  VEZI PORTOFOLIUL
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            <article className="metallic-surface p-8">
              <div className="flex items-center gap-3">
                <Award className="h-5 w-5 text-metallic-300" />
                <h2 className="font-display text-2xl text-metallic-50">
                  Experiență & Parcurs
                </h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-metallic-300">
                {settings.aboutExperience}
              </p>
            </article>

            <article className="metallic-surface p-8">
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-metallic-300" />
                <h2 className="font-display text-2xl text-metallic-50">
                  Tehnici Utilizate
                </h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-metallic-300">
                {settings.aboutTechniques}
              </p>
            </article>

            <article className="metallic-surface p-8">
              <div className="flex items-center gap-3">
                <Compass className="h-5 w-5 text-metallic-300" />
                <h2 className="font-display text-2xl text-metallic-50">
                  Filosofia Artistică
                </h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-metallic-300">
                {settings.aboutPhilosophy}
              </p>
            </article>

            <article className="metallic-surface p-8">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-metallic-300" />
                <h2 className="font-display text-2xl text-metallic-50">
                  Modul de Lucru & Igienă
                </h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-metallic-300">
                {settings.aboutWorkflow}
              </p>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
