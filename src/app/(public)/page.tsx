import { AboutSummarySection } from "@/components/home/AboutSummarySection";
import { AftercareSummarySection } from "@/components/home/AftercareSummarySection";
import { BookingSection } from "@/components/home/BookingSection";
import { ContactSection } from "@/components/home/ContactSection";
import { FaqSection } from "@/components/home/FaqSection";
import { HeroSection } from "@/components/home/HeroSection";
import { PricingSection } from "@/components/home/PricingSection";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { StyleCarouselSection } from "@/components/home/StyleCarouselSection";
import { KineticMarquee } from "@/components/motion/KineticMarquee";
import { ScrollInkDivider } from "@/components/motion/ScrollInkDivider";
import { localize } from "@/lib/i18n/config";
import { getServerLocale } from "@/lib/i18n/server";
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
  const [data, locale, query] = await Promise.all([
    getHomePageData(),
    getServerLocale(),
    searchParams ??
      Promise.resolve<{ marime?: string; stil?: string; ref?: string }>({}),
  ]);

  const {
    settings,
    categories,
    pricingTiers,
    aftercareSteps,
    reviews,
    faqItems,
  } = data;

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
      <AboutSummarySection settings={settings} locale={locale} />
      <ScrollInkDivider />
      <StyleCarouselSection categories={categories} locale={locale} />
      <ScrollInkDivider />
      <PricingSection
        tiers={pricingTiers}
        disclaimer={pricingDisclaimer}
        locale={locale}
      />
      <BookingSection
        categories={categories}
        pricingTiers={pricingTiers}
        locale={locale}
        initialStyleSlug={query.stil}
        initialReferenceNote={query.ref}
        initialSizeId={query.marime}
      />
      <AftercareSummarySection steps={aftercareSteps} locale={locale} />
      <ReviewsSection reviews={reviews} locale={locale} />
      <FaqSection items={faqItems} locale={locale} />
      <ContactSection settings={settings} locale={locale} />
    </>
  );
}
