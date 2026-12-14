import { BookingSection } from "@/components/home/BookingSection";
import { getActiveStyleCategories } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Programări | Solicită o Programare",
  description:
    "Trimite o solicitare de programare pentru tatuajul tău în Brașov cu detalii despre stil, dimensiune și imagini de referință.",
  path: "/programare",
});

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ stil?: string; ref?: string }>;
}) {
  const [categories, query] = await Promise.all([
    getActiveStyleCategories(),
    searchParams,
  ]);

  return (
    <BookingSection
      categories={categories}
      initialStyleSlug={query.stil}
      initialReferenceNote={query.ref}
      headingLevel="h1"
    />
  );
}
