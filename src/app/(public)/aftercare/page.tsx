import { AftercareSection } from "@/components/home/AftercareSection";
import { getServerLocale } from "@/lib/i18n/server";
import { getAftercareSteps } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = await getServerLocale();
  return buildPageMetadata({
    title:
      locale === "en"
        ? "Aftercare — Tattoo Healing Guide"
        : "Aftercare — Îngrijirea Tatuajului",
    description:
      locale === "en"
        ? "Complete 6-stage visual guide for proper tattoo aftercare and healing."
        : "Ghid vizual complet în 6 etape pentru îngrijirea și vindecarea optimă a tatuajului tău.",
    path: "/aftercare",
  });
}

export default async function AftercarePage() {
  const [steps, locale] = await Promise.all([
    getAftercareSteps(),
    getServerLocale(),
  ]);
  return <AftercareSection steps={steps} locale={locale} headingLevel="h1" />;
}
