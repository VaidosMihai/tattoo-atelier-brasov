import { AboutSummarySection } from "@/components/home/AboutSummarySection";
import { AftercareSection } from "@/components/home/AftercareSection";
import { BookingSection } from "@/components/home/BookingSection";
import { ContactSection } from "@/components/home/ContactSection";
import { FaqSection } from "@/components/home/FaqSection";
import { HeroSection } from "@/components/home/HeroSection";
import { PricingSection } from "@/components/home/PricingSection";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { StyleCarouselSection } from "@/components/home/StyleCarouselSection";
import { getHomePageData } from "@/lib/queries";
import { buildPageMetadata, buildTattooParlorJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Tattoo Atelier Brașov | Artă Permanentă, Portofoliu & Programări",
  description:
    "Website oficial pentru artist tatuator în Brașov — Realism, Black & Grey, Gothic, Geometric, Dotwork, Fine Line și Custom Designs.",
  path: "/",
});

export default async function HomePage() {
  const {
    settings,
    categories,
    pricingTiers,
    aftercareSteps,
    reviews,
    faqItems,
  } = await getHomePageData();

  const jsonLd = buildTattooParlorJsonLd(settings);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <HeroSection settings={settings} />
      <AboutSummarySection settings={settings} />
      <StyleCarouselSection categories={categories} />
      <PricingSection
        tiers={pricingTiers}
        disclaimer={settings.pricingDisclaimer}
      />
      <BookingSection categories={categories} />
      <AftercareSection steps={aftercareSteps} />
      <ReviewsSection reviews={reviews} />
      <FaqSection items={faqItems} />
      <ContactSection settings={settings} />
    </>
  );
}
