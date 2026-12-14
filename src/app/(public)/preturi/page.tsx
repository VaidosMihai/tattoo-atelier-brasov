import { PricingSection } from "@/components/home/PricingSection";
import { localize } from "@/lib/i18n/config";
import { getServerLocale } from "@/lib/i18n/server";
import { getActivePricingTiers, getSiteSettings } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = await getServerLocale();
  return buildPageMetadata({
    title:
      locale === "en"
        ? "Pricing & Services | Tattoo Atelier Brașov"
        : "Prețuri și Servicii | Tattoo Atelier Brașov",
    description:
      locale === "en"
        ? "Transparent guide for small, medium, large tattoos, custom projects, and full-day sessions."
        : "Prezentare transparentă a tarifelor orientative pentru tatuaje mici, medii, mari, proiecte personalizate și sesiuni extinse.",
    path: "/preturi",
  });
}

export default async function PricingPage() {
  const [settings, tiers, locale] = await Promise.all([
    getSiteSettings(),
    getActivePricingTiers(),
    getServerLocale(),
  ]);

  return (
    <PricingSection
      tiers={tiers}
      disclaimer={localize(
        settings.pricingDisclaimer,
        settings.pricingDisclaimerEn,
        locale
      )}
      locale={locale}
      headingLevel="h1"
    />
  );
}
