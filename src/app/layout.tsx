import type { Metadata } from "next";
import localFont from "next/font/local";
import {
  Alex_Brush,
  Cormorant_Garamond,
  Inter,
  Italianno,
  Pirata_One,
} from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import { RouteTransitionLoader } from "@/components/motion/RouteTransitionLoader";
import { getServerLocale } from "@/lib/i18n/server";
import { getSiteUrl } from "@/lib/seo";

const pirata = Pirata_One({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-pirata",
  display: "swap",
});

const italianno = Italianno({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-italianno",
  display: "swap",
});

const alexBrush = Alex_Brush({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-alex-brush",
  display: "swap",
});

const blacksword = localFont({
  src: "./fonts/Blacksword.otf",
  weight: "400",
  style: "normal",
  variable: "--font-blacksword",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "latin-ext"],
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
      data-font-style="pirata"
      className={`${pirata.variable} ${italianno.variable} ${alexBrush.variable} ${blacksword.variable} ${cormorant.variable} ${inter.variable}`}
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
