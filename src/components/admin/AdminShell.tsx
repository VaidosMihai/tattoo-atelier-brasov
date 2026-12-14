"use client";

import {
  CalendarCheck,
  ExternalLink,
  FileText,
  FolderKanban,
  HelpCircle,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquareQuote,
  ShieldPlus,
  Tags,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/programari", label: "Programări", icon: CalendarCheck },
  { href: "/admin/portofoliu", label: "Portofoliu", icon: Images },
  { href: "/admin/categorii", label: "Categorii", icon: FolderKanban },
  { href: "/admin/preturi", label: "Prețuri", icon: Tags },
  { href: "/admin/continut", label: "Conținut & Contact", icon: FileText },
  { href: "/admin/aftercare", label: "Aftercare", icon: ShieldPlus },
  { href: "/admin/recenzii", label: "Recenzii", icon: MessageSquareQuote },
  { href: "/admin/faq", label: "Întrebări (FAQ)", icon: HelpCircle },
  { href: "/admin/mesaje", label: "Mesaje Contact", icon: Mail },
];

export function AdminShell({
  adminName,
  children,
}: {
  adminName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-obsidian-950 text-metallic-100 lg:flex">
      <aside className="border-b border-metallic-800 bg-obsidian-900 lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between border-b border-metallic-800 px-5 py-4">
          <div>
            <p className="font-display text-sm tracking-[0.2em] text-metallic-50">
              ADMIN ATELIER
            </p>
            <p className="text-[11px] text-metallic-400">{adminName}</p>
          </div>
          <Link
            href="/"
            target="_blank"
            title="Deschide site-ul public"
            className="border border-metallic-700 p-2 text-metallic-300 transition hover:border-metallic-400"
          >
            <ExternalLink className="h-4 w-4" />
          </Link>
        </div>

        <nav
          aria-label="Navigație Admin"
          className="flex flex-wrap gap-1.5 p-3 lg:flex-col lg:gap-1"
        >
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2 text-xs font-medium tracking-wider transition ${
                  active
                    ? "border border-metallic-600 bg-obsidian-800 text-metallic-50"
                    : "text-metallic-400 hover:bg-obsidian-850 hover:text-metallic-100"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-metallic-800 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 px-3 py-2 text-xs font-medium tracking-wider text-metallic-400 transition hover:bg-obsidian-850 hover:text-red-300"
          >
            <LogOut className="h-4 w-4" />
            <span>Deconectare</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-5 sm:p-8 lg:p-10">{children}</main>
    </div>
  );
}
