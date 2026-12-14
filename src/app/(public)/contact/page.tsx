import { ContactSection } from "@/components/home/ContactSection";
import { getSiteSettings } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Contact | Tattoo Atelier Brașov",
  description:
    "Date de contact, telefon, e-mail, Instagram, TikTok și formular de contact pentru atelierul de tatuaje din Brașov.",
  path: "/contact",
});

export default async function ContactPage() {
  const settings = await getSiteSettings();
  return <ContactSection settings={settings} headingLevel="h1" />;
}
