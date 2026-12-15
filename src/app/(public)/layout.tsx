import { AdminQuickBar } from "@/components/layout/AdminQuickBar";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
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
    <div className="flex min-h-screen flex-col bg-obsidian-900 text-metallic-50">
      {adminSession && <AdminQuickBar adminName={adminSession.name} />}
      <Navbar settings={settings} locale={locale} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} locale={locale} />
    </div>
  );
}
