import type { Metadata } from "next";
import localFont from "next/font/local";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import { RouteTransitionLoader } from "@/components/motion/RouteTransitionLoader";
import { getServerLocale } from "@/lib/i18n/server";
import { getSiteUrl } from "@/lib/seo";

const blacksword = localFont({
  src: "./fonts/Blacksword.otf",
  weight: "400",
  style: "normal",
  variable: "--font-display",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Tattoo Atelier Brașov | Artă Permanentă & Portofoliu",
    template: "%s | Tattoo Atelier Brașov",
  },
  description:
    "Atelier de tatuaje în Brașov — Realism, Black & Grey, Gothic, Geometric, Dotwork, Fine Line și proiecte personalizate.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getServerLocale();

  return (
    <html
      lang={locale}
      className={`${blacksword.variable} ${cormorant.variable} ${jakarta.variable}`}
    >
      <body className="min-h-screen bg-obsidian-900 font-sans text-metallic-50 antialiased">
        <Suspense fallback={null}>
          <RouteTransitionLoader locale={locale} />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
