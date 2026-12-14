import { AboutSummarySection } from "@/components/home/AboutSummarySection";
import { AftercareSection } from "@/components/home/AftercareSection";
import { BookingSection } from "@/components/home/BookingSection";
import { ContactSection } from "@/components/home/ContactSection";
import { FaqSection } from "@/components/home/FaqSection";
import { HeroSection } from "@/components/home/HeroSection";
import { PricingSection } from "@/components/home/PricingSection";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { StyleCarouselSection } from "@/components/home/StyleCarouselSection";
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

export default async function HomePage() {
  const [data, locale] = await Promise.all([
    getHomePageData(),
    getServerLocale(),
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
      <AboutSummarySection settings={settings} locale={locale} />
      <StyleCarouselSection categories={categories} locale={locale} />
      <PricingSection
        tiers={pricingTiers}
        disclaimer={pricingDisclaimer}
        locale={locale}
      />
      <BookingSection categories={categories} locale={locale} />
      <AftercareSection steps={aftercareSteps} locale={locale} />
      <ReviewsSection reviews={reviews} locale={locale} />
      <FaqSection items={faqItems} locale={locale} />
      <ContactSection settings={settings} locale={locale} />
    </>
  );
}
