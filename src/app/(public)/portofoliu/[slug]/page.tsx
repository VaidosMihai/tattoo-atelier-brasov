import { ArrowLeft, ArrowRight, Layers, Wrench } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StyleGrid } from "@/components/portfolio/StyleGrid";
import { localize } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getServerLocale } from "@/lib/i18n/server";
import { getCategoryBySlug } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, locale] = await Promise.all([params, getServerLocale()]);
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return buildPageMetadata({
      title: locale === "en" ? "Style not found" : "Stil negăsit",
      description:
        locale === "en"
          ? "Category was not found."
          : "Categoria nu a fost găsită.",
    });
  }
  const name = localize(category.name, category.nameEn, locale);
  const desc = localize(
    category.shortDescription,
    category.shortDescriptionEn,
    locale
  );
  return buildPageMetadata({
    title:
      locale === "en"
        ? `${name} — Tattoo Portfolio`
        : `${name} — Portofoliu Tatuaje`,
    description: desc,
    path: `/portofoliu/${category.slug}`,
    image: category.coverImageUrl,
  });
}

export default async function StyleCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, locale] = await Promise.all([params, getServerLocale()]);
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const dict = getDictionary(locale);
  const catName = localize(category.name, category.nameEn, locale);
  const shortDescription = localize(
    category.shortDescription,
    category.shortDescriptionEn,
    locale
  );
  const techniquesDescription = localize(
    category.techniquesDescription,
    category.techniquesDescriptionEn,
    locale
  );
  const processDescription = localize(
    category.processDescription,
    category.processDescriptionEn,
    locale
  );

  const galleryItems = category.works.map((w) => ({
    id: w.id,
    title: localize(w.title, w.titleEn, locale),
    description: localize(w.description, w.descriptionEn, locale),
    imageUrl: w.imageUrl,
    bodyZone: localize(w.bodyZone, w.bodyZoneEn, locale),
    sessionDuration: localize(w.sessionDuration, w.sessionDurationEn, locale),
    styleName: catName,
    styleSlug: category.slug,
    isDemoPlaceholder: w.isDemoPlaceholder,
  }));

  return (
    <div className="bg-obsidian-950">
      <section className="relative border-b border-metallic-800/80 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/portofoliu"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-metallic-400 transition hover:text-metallic-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {dict.portfolio.backToCategories}
          </Link>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
                {dict.portfolio.styleEyebrow}
              </p>
              <h1 className="mt-3 font-display text-4xl text-metallic-50 sm:text-6xl">
                {catName}
              </h1>
              <p className="mt-5 max-w-2xl font-serif text-xl leading-relaxed text-metallic-300">
                {shortDescription}
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href={`/programare?stil=${encodeURIComponent(category.slug)}`}
                  className="inline-flex items-center gap-2 border border-metallic-200 bg-metallic-50 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950 transition hover:bg-metallic-200"
                >
                  {dict.portfolio.requestAppointmentCta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="border border-metallic-800 bg-obsidian-900 p-2">
                <div className="aspect-[4/3] overflow-hidden bg-obsidian-950">
                  <img
                    src={category.coverImageUrl}
                    alt={catName}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-metallic-800/80 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            <article className="metallic-surface p-8">
              <div className="flex items-center gap-3">
                <Wrench className="h-5 w-5 text-metallic-300" />
                <h2 className="font-display text-2xl text-metallic-50">
                  {dict.portfolio.techniquesHeading}
                </h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-metallic-300">
                {techniquesDescription}
              </p>
            </article>

            <article className="metallic-surface p-8">
              <div className="flex items-center gap-3">
                <Layers className="h-5 w-5 text-metallic-300" />
                <h2 className="font-display text-2xl text-metallic-50">
                  {dict.portfolio.processHeading}
                </h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-metallic-300">
                {processDescription}
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
                {dict.portfolio.styleGalleryEyebrow} {catName}
              </p>
              <h2 className="mt-2 font-display text-3xl text-metallic-50">
                {dict.portfolio.completedWorksHeading}
              </h2>
            </div>
            <p className="text-xs text-metallic-400">
              {dict.portfolio.clickToEnlarge}
            </p>
          </div>

          <StyleGrid items={galleryItems} locale={locale} />

          <div className="mt-14 border border-metallic-800 bg-obsidian-900 p-8 text-center sm:p-10">
            <h3 className="font-display text-2xl text-metallic-50">
              {dict.portfolio.ctaBoxHeadingPrefix} {catName}?
            </h3>
            <p className="mx-auto mt-3 max-w-xl text-sm text-metallic-400">
              {dict.portfolio.ctaBoxBody}
            </p>
            <div className="mt-6">
              <Link
                href={`/programare?stil=${encodeURIComponent(category.slug)}`}
                className="inline-flex items-center gap-2 border border-metallic-200 bg-metallic-50 px-8 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-obsidian-950 transition hover:bg-metallic-200"
              >
                {dict.portfolio.requestAppointmentCta}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
