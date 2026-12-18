import { BookingSection } from "@/components/home/BookingSection";
import { getServerLocale } from "@/lib/i18n/server";
import {
  getActivePricingTiers,
  getActiveStyleCategories,
} from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = await getServerLocale();
  return buildPageMetadata({
    title:
      locale === "en"
        ? "Bookings | Request an Appointment"
        : "Programări | Solicită o Programare",
    description:
      locale === "en"
        ? "Submit a tattoo booking inquiry in Brașov with style, sizing, and reference images."
        : "Trimite o solicitare de programare pentru tatuajul tău în Brașov cu detalii despre stil, dimensiune și imagini de referință.",
    path: "/programare",
  });
}

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ stil?: string; ref?: string; marime?: string }>;
}) {
  const [categories, pricingTiers, query, locale] = await Promise.all([
    getActiveStyleCategories(),
    getActivePricingTiers(),
    searchParams,
    getServerLocale(),
  ]);

  return (
    <BookingSection
      categories={categories}
      pricingTiers={pricingTiers}
      locale={locale}
      initialStyleSlug={query.stil}
      initialReferenceNote={query.ref}
      initialSizeId={query.marime}
      headingLevel="h1"
    />
  );
}
