import { ContactSection } from "@/components/home/ContactSection";
import { FaqSection } from "@/components/home/FaqSection";
import { getServerLocale } from "@/lib/i18n/server";
import { getPublishedFaqItems, getSiteSettings } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = await getServerLocale();
  return buildPageMetadata({
    title:
      locale === "en"
        ? "Contact & FAQ | Tattoo Atelier Brașov"
        : "Contact & FAQ | Tattoo Atelier Brașov",
    description:
      locale === "en"
        ? "Contact details, phone, email, Instagram, TikTok, contact form, and frequently asked questions for the Brașov tattoo studio."
        : "Date de contact, telefon, e-mail, Instagram, TikTok, formular de contact și întrebări frecvente pentru atelierul de tatuaje din Brașov.",
    path: "/contact",
  });
}

export default async function ContactPage() {
  const [settings, faqItems, locale] = await Promise.all([
    getSiteSettings(),
    getPublishedFaqItems(),
    getServerLocale(),
  ]);
  return (
    <>
      <ContactSection settings={settings} locale={locale} headingLevel="h1" />
      {faqItems.length > 0 && <FaqSection items={faqItems} locale={locale} />}
    </>
  );
}
