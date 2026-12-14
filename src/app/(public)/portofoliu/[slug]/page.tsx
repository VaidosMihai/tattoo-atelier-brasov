import { ArrowLeft, ArrowRight, Layers, Wrench } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StyleGrid } from "@/components/portfolio/StyleGrid";
import { getCategoryBySlug } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return buildPageMetadata({
      title: "Stil negăsit",
      description: "Categoria nu a fost găsită.",
    });
  }
  return buildPageMetadata({
    title: `${category.name} — Portofoliu Tatuaje`,
    description: category.shortDescription,
    path: `/portofoliu/${category.slug}`,
    image: category.coverImageUrl,
  });
}

export default async function StyleCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const galleryItems = category.works.map((w) => ({
    id: w.id,
    title: w.title,
    description: w.description,
    imageUrl: w.imageUrl,
    bodyZone: w.bodyZone,
    sessionDuration: w.sessionDuration,
    styleName: category.name,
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
            Înapoi la toate categoriile
          </Link>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs uppercase tracking-[0.3em] text-metallic-400">
                Stil de Tatuaj
              </p>
              <h1 className="mt-3 font-display text-4xl text-metallic-50 sm:text-6xl">
                {category.name}
              </h1>
              <p className="mt-5 max-w-2xl font-serif text-xl leading-relaxed text-metallic-300">
                {category.shortDescription}
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href={`/programare?stil=${encodeURIComponent(category.slug)}`}
                  className="inline-flex items-center gap-2 border border-metallic-200 bg-metallic-50 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950 transition hover:bg-metallic-200"
                >
                  SOLICITĂ O PROGRAMARE
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="border border-metallic-800 bg-obsidian-900 p-2">
                <div className="aspect-[4/3] overflow-hidden bg-obsidian-950">
                  <img
                    src={category.coverImageUrl}
                    alt={category.name}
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
                  Tehnici Utilizate
                </h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-metallic-300">
                {category.techniquesDescription}
              </p>
            </article>

            <article className="metallic-surface p-8">
              <div className="flex items-center gap-3">
                <Layers className="h-5 w-5 text-metallic-300" />
                <h2 className="font-display text-2xl text-metallic-50">
                  Procesul de Execuție
                </h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-metallic-300">
                {category.processDescription}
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
                Galerie {category.name}
              </p>
              <h2 className="mt-2 font-display text-3xl text-metallic-50">
                Lucrări Realizate
              </h2>
            </div>
            <p className="text-xs text-metallic-400">
              Apasă pe orice fotografie pentru vizualizare mărită și solicitare
              directă
            </p>
          </div>

          <StyleGrid items={galleryItems} />

          <div className="mt-14 border border-metallic-800 bg-obsidian-900 p-8 text-center sm:p-10">
            <h3 className="font-display text-2xl text-metallic-50">
              Îți dorești un tatuaj în stilul {category.name}?
            </h3>
            <p className="mx-auto mt-3 max-w-xl text-sm text-metallic-400">
              Trimite-ne ideea ta, zona corpului și câteva imagini de referință.
              Vom analiza proiectul și vom reveni cu disponibilitatea.
            </p>
            <div className="mt-6">
              <Link
                href={`/programare?stil=${encodeURIComponent(category.slug)}`}
                className="inline-flex items-center gap-2 border border-metallic-200 bg-metallic-50 px-8 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-obsidian-950 transition hover:bg-metallic-200"
              >
                SOLICITĂ O PROGRAMARE
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
