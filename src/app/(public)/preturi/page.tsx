import { PricingSection } from "@/components/home/PricingSection";
import { getActivePricingTiers, getSiteSettings } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Prețuri și Servicii | Tattoo Atelier Brașov",
  description:
    "Prezentare transparentă a tarifelor orientative pentru tatuaje mici, medii, mari, proiecte personalizate și sesiuni extinse.",
  path: "/preturi",
});

export default async function PricingPage() {
  const [settings, tiers] = await Promise.all([
    getSiteSettings(),
    getActivePricingTiers(),
  ]);

  return (
    <PricingSection
      tiers={tiers}
      disclaimer={settings.pricingDisclaimer}
      headingLevel="h1"
    />
  );
}
