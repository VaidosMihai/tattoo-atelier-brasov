import { ContactSection } from "@/components/home/ContactSection";
import { getServerLocale } from "@/lib/i18n/server";
import { getSiteSettings } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = await getServerLocale();
  return buildPageMetadata({
    title:
      locale === "en"
        ? "Contact | Tattoo Atelier Brașov"
        : "Contact | Tattoo Atelier Brașov",
    description:
      locale === "en"
        ? "Contact details, phone, email, Instagram, TikTok, and contact form for the Brașov tattoo studio."
        : "Date de contact, telefon, e-mail, Instagram, TikTok și formular de contact pentru atelierul de tatuaje din Brașov.",
    path: "/contact",
  });
}

export default async function ContactPage() {
  const [settings, locale] = await Promise.all([
    getSiteSettings(),
    getServerLocale(),
  ]);
  return <ContactSection settings={settings} locale={locale} headingLevel="h1" />;
}
