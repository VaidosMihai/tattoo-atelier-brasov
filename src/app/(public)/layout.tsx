import { AdminQuickBar } from "@/components/layout/AdminQuickBar";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { InkCursor } from "@/components/motion/InkCursor";
import { InkCurtainPreloader } from "@/components/motion/InkCurtainPreloader";
import { MotionPackProvider } from "@/components/motion/MotionPackProvider";
import { MotionPreviewDock } from "@/components/motion/MotionPreviewDock";
import { SpotlightTracker } from "@/components/motion/SpotlightTracker";
import { WhatsAppFloat } from "@/components/motion/WhatsAppFloat";
import { FontStyleSwitcher } from "@/components/ui/FontStyleSwitcher";
import { getAdminSession } from "@/lib/auth";
import { getServerLocale } from "@/lib/i18n/server";
import { getSiteSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, locale, adminSession] = await Promise.all([
    getSiteSettings(),
    getServerLocale(),
    getAdminSession().catch(() => null),
  ]);

  return (
    <MotionPackProvider>
      <div className="flex min-h-screen flex-col bg-obsidian-900 text-metallic-50">
        {adminSession && (
          <InkCurtainPreloader studioName={settings.logoText || "BOBIINK"} />
        )}
        <SpotlightTracker />
        <InkCursor locale={locale} />
        {adminSession && <AdminQuickBar adminName={adminSession.name} />}
        <Navbar settings={settings} locale={locale} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} locale={locale} />
        <WhatsAppFloat phone={settings.phone} locale={locale} />
        {adminSession && <FontStyleSwitcher locale={locale} />}
        {adminSession && <MotionPreviewDock locale={locale} />}
      </div>
    </MotionPackProvider>
  );
}
