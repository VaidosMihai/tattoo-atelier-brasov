import { StyleCarouselSection } from "@/components/home/StyleCarouselSection";
import { PortfolioFilterGallery } from "@/components/portfolio/PortfolioFilterGallery";
import {
  getActiveStyleCategories,
  getAllPublishedWorks,
} from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Portofoliu Tatuaje | Categorii & Galerie",
  description:
    "Explorează lucrările realizate pe stiluri: Realism, Black & Grey, Gothic, Geometric, Dotwork, Fine Line și Custom Designs.",
  path: "/portofoliu",
});

export default async function PortfolioIndexPage() {
  const [categories, works] = await Promise.all([
    getActiveStyleCategories(),
    getAllPublishedWorks(),
  ]);

  const lightboxItems = works.map((w) => ({
    id: w.id,
    title: w.title,
    description: w.description,
    imageUrl: w.imageUrl,
    bodyZone: w.bodyZone,
    sessionDuration: w.sessionDuration,
    styleName: w.category.name,
    styleSlug: w.category.slug,
    isDemoPlaceholder: w.isDemoPlaceholder,
  }));

  return (
    <div className="bg-obsidian-950">
      <StyleCarouselSection categories={categories} />

      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
              Galerie Completă
            </p>
            <h1 className="mt-3 font-display text-3xl text-metallic-50 sm:text-5xl">
              Toate Lucrările din Portofoliu
            </h1>
            <p className="mt-3 text-sm text-metallic-400">
              Apasă pe orice fotografie pentru a o deschide în galeria mărită și
              pentru a solicita un tatuaj asemănător.
            </p>
          </div>

          <PortfolioFilterGallery
            categories={categories.map((c) => ({
              id: c.id,
              name: c.name,
              slug: c.slug,
            }))}
            works={lightboxItems}
          />
        </div>
      </section>
    </div>
  );
}
