import { SlidersHorizontal } from "lucide-react";
import Link from "next/link";

const QUICK_LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/continut", label: "Conținut & Contact" },
  { href: "/admin/portofoliu", label: "Portofoliu" },
  { href: "/admin/categorii", label: "Categorii" },
  { href: "/admin/preturi", label: "Prețuri" },
  { href: "/admin/aftercare", label: "Aftercare" },
  { href: "/admin/recenzii", label: "Recenzii" },
  { href: "/admin/faq", label: "FAQ" },
] as const;

export function AdminQuickBar({ adminName }: { adminName: string }) {
  return (
    <div
      role="region"
      aria-label="Bară administrare rapidă"
      className="border-b border-metallic-800 bg-obsidian-950/95 px-4 py-2 text-[11px] text-metallic-200"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-metallic-300">
          <SlidersHorizontal className="h-3.5 w-3.5 text-metallic-400" />
          <span className="whitespace-nowrap font-semibold uppercase tracking-[0.18em] text-metallic-100">
            Mod Admin
          </span>
          <span className="hidden text-metallic-400 sm:inline">
            • {adminName}
          </span>
        </div>

        <nav
          aria-label="Editare rapidă CMS"
          className="flex flex-wrap items-center gap-x-3 gap-y-1"
        >
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap uppercase tracking-[0.14em] text-metallic-300 underline-offset-4 transition hover:text-metallic-50 hover:underline"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
