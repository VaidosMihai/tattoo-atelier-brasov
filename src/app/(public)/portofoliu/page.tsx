import { StyleCarouselSection } from "@/components/home/StyleCarouselSection";
import { PortfolioFilterGallery } from "@/components/portfolio/PortfolioFilterGallery";
import { BackButton } from "@/components/ui/BackButton";
import { localize } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getServerLocale } from "@/lib/i18n/server";
import {
  getActiveStyleCategories,
  getAllPublishedWorks,
} from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = await getServerLocale();
  return buildPageMetadata({
    title:
      locale === "en"
        ? "Tattoo Portfolio | Styles & Gallery"
        : "Portofoliu Tatuaje | Categorii & Galerie",
    description:
      locale === "en"
        ? "Explore completed works by style: Realism, Black & Grey, Gothic, Geometric, Dotwork, Fine Line, and Custom Designs."
        : "Explorează lucrările realizate pe stiluri: Realism, Black & Grey, Gothic, Geometric, Dotwork, Fine Line și Custom Designs.",
    path: "/portofoliu",
  });
}

export default async function PortfolioIndexPage() {
  const [categories, works, locale] = await Promise.all([
    getActiveStyleCategories(),
    getAllPublishedWorks(),
    getServerLocale(),
  ]);
  const dict = getDictionary(locale);

  const lightboxItems = works.map((w) => {
    const cat = categories.find((c) => c.id === w.categoryId);
    return {
      id: w.id,
      title: localize(w.title, w.titleEn, locale),
      description: localize(w.description, w.descriptionEn, locale),
      imageUrl: w.imageUrl,
      bodyZone: localize(w.bodyZone, w.bodyZoneEn, locale),
      sessionDuration: localize(w.sessionDuration, w.sessionDurationEn, locale),
      styleName: cat ? localize(cat.name, cat.nameEn, locale) : w.category.name,
      styleSlug: w.category.slug,
      isDemoPlaceholder: w.isDemoPlaceholder,
    };
  });

  return (
    <div className="bg-obsidian-950">
      <section className="border-b border-metallic-800/70 pt-16 sm:pt-20">
        <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
          <BackButton href="/" label={dict.nav.backHome} className="mb-6" />
          <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
            {dict.portfolio.hubEyebrow}
          </p>
          <h1 className="mt-3 font-display text-4xl text-metallic-50 sm:text-5xl">
            {dict.portfolio.hubHeading}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-metallic-400">
            {dict.portfolio.hubSubheading}
          </p>
        </div>
      </section>

      <StyleCarouselSection categories={categories} locale={locale} />

      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PortfolioFilterGallery
            categories={categories.map((c) => ({
              id: c.id,
              name: localize(c.name, c.nameEn, locale),
              slug: c.slug,
            }))}
            works={lightboxItems}
            locale={locale}
          />
        </div>
      </section>
    </div>
  );
}
