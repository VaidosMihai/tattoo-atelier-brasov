import { redirect } from "next/navigation";
import { ClosingCtaSection } from "@/components/home/ClosingCtaSection";
import { HeroSection } from "@/components/home/HeroSection";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { StudioPreviewStrip } from "@/components/home/StudioPreviewStrip";
import { StyleCarouselSection } from "@/components/home/StyleCarouselSection";
import { KineticMarquee } from "@/components/motion/KineticMarquee";
import { ScrollInkDivider } from "@/components/motion/ScrollInkDivider";
import { localize } from "@/lib/i18n/config";
import { getServerLocale } from "@/lib/i18n/server";
import { buildLegacyBookingRedirect } from "@/lib/navigation";
import { getHomePageData } from "@/lib/queries";
import { buildPageMetadata, buildTattooParlorJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = await getServerLocale();
  return buildPageMetadata({
    title:
      locale === "en"
        ? "Tattoo Atelier Brașov | Permanent Art, Portfolio & Bookings"
        : "Tattoo Atelier Brașov | Artă Permanentă, Portofoliu & Programări",
    description:
      locale === "en"
        ? "Tattoo studio in Brașov, Romania — Realism, Black & Grey, Gothic, Geometric, Dotwork, Fine Line, and Custom Designs."
        : "Website oficial pentru artist tatuator în Brașov — Realism, Black & Grey, Gothic, Geometric, Dotwork, Fine Line și Custom Designs.",
    path: "/",
  });
}

export default async function HomePage({
  searchParams,
}: {
  searchParams?: Promise<{ marime?: string; stil?: string; ref?: string }>;
}) {
  const query =
    (await (searchParams ??
      Promise.resolve<{ marime?: string; stil?: string; ref?: string }>({}))) ??
    {};
  const legacyRedirect = buildLegacyBookingRedirect(query);
  if (legacyRedirect) {
    redirect(legacyRedirect);
  }

  const [data, locale] = await Promise.all([
    getHomePageData(),
    getServerLocale(),
  ]);

  const { settings, categories, pricingTiers, reviews } = data;

  const jsonLd = buildTattooParlorJsonLd(settings);
  const pricingDisclaimer = localize(
    settings.pricingDisclaimer,
    settings.pricingDisclaimerEn,
    locale
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <HeroSection settings={settings} locale={locale} />
      <KineticMarquee locale={locale} />
      <StyleCarouselSection categories={categories} locale={locale} />
      <ScrollInkDivider />
      <StudioPreviewStrip
        settings={settings}
        pricingTiers={pricingTiers}
        pricingDisclaimer={pricingDisclaimer}
        locale={locale}
      />
      <ReviewsSection reviews={reviews} locale={locale} compact />
      <ClosingCtaSection settings={settings} locale={locale} />
    </>
  );
}
