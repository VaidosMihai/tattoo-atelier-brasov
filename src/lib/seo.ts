import type { SiteSettings } from "@prisma/client";
import type { Metadata } from "next";

export function getSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL?.trim()) {
    return process.env.NEXT_PUBLIC_SITE_URL.trim().replace(/\/+$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`;
  }
  if (process.env.VERCEL_URL?.trim()) {
    return `https://${process.env.VERCEL_URL.trim()}`;
  }
  return "http://localhost:3010";
}

export function buildPageMetadata(params: {
  title: string;
  description: string;
  path?: string;
  image?: string;
}): Metadata {
  const baseUrl = getSiteUrl();
  const url = params.path ? `${baseUrl}${params.path}` : baseUrl;
  return {
    title: params.title,
    description: params.description,
    alternates: { canonical: url },
    openGraph: {
      title: params.title,
      description: params.description,
      url,
      type: "website",
      locale: "ro_RO",
      ...(params.image ? { images: [{ url: params.image }] } : {}),
    },
  };
}

function isPlaceholderValue(value: string): boolean {
  const v = value.trim();
  return (
    !v ||
    v.startsWith("[") ||
    v.includes("XXX") ||
    v.includes("exemplu-atelier")
  );
}

export function buildTattooParlorJsonLd(settings: SiteSettings) {
  const sameAs: string[] = [];
  if (settings.instagramUrl && !isPlaceholderValue(settings.instagramUrl)) {
    sameAs.push(settings.instagramUrl);
  }
  if (settings.tiktokUrl && !isPlaceholderValue(settings.tiktokUrl)) {
    sameAs.push(settings.tiktokUrl);
  }

  return {
    "@context": "https://schema.org",
    "@type": "TattooParlor",
    name: isPlaceholderValue(settings.studioName)
      ? "Tattoo Atelier Brașov"
      : settings.studioName,
    url: getSiteUrl(),
    address: {
      "@type": "PostalAddress",
      addressLocality: settings.city || "Brașov",
      addressCountry: "RO",
    },
    ...(isPlaceholderValue(settings.phone) ? {} : { telephone: settings.phone }),
    ...(isPlaceholderValue(settings.email) ? {} : { email: settings.email }),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}
