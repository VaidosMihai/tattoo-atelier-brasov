import {
  AlertTriangle,
  CalendarCheck,
  FolderKanban,
  Images,
  Mail,
} from "lucide-react";
import Link from "next/link";
import { requireAdminPageSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  await requireAdminPageSession();
  const [
    pendingBookings,
    totalBookings,
    unreadMessages,
    totalWorks,
    totalCategories,
    demoReviewsCount,
    settings,
  ] = await Promise.all([
    prisma.bookingRequest.count({ where: { status: "PENDING_REVIEW" } }),
    prisma.bookingRequest.count(),
    prisma.contactMessage.count({ where: { isRead: false, isArchived: false } }),
    prisma.tattooWork.count(),
    prisma.styleCategory.count({ where: { isActive: true } }),
    prisma.review.count({ where: { isDemoPlaceholder: true } }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);

  const placeholderReminders: string[] = [];
  if (settings?.artistName.includes("[")) {
    placeholderReminders.push("Numele artistului și al atelierului sunt încă placeholder.");
  }
  if (settings?.phone.includes("X")) {
    placeholderReminders.push("Numărul de telefon este încă placeholder (+40 7XX XXX XXX).");
  }
  if (settings?.email.includes("exemplu-atelier")) {
    placeholderReminders.push("Adresa de e-mail publică este încă placeholder.");
  }
  if (demoReviewsCount > 0) {
    placeholderReminders.push(
      `Există ${demoReviewsCount} recenzii demonstrative marcate ca exemplu.`
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.26em] text-metallic-400">
          Panou de Control
        </p>
        <h1 className="mt-2 font-display text-3xl text-metallic-50">
          Administrare Atelier
        </h1>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          href="/admin/programari"
          className="metallic-surface p-6 transition hover:border-metallic-500"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-[0.2em] text-metallic-400">
              Programări în așteptare
            </span>
            <CalendarCheck className="h-5 w-5 text-metallic-300" />
          </div>
          <p className="mt-4 font-display text-4xl text-metallic-50">
            {pendingBookings}
          </p>
          <p className="mt-1 text-xs text-metallic-400">
            Total solicitări: {totalBookings}
          </p>
        </Link>

        <Link
          href="/admin/portofoliu"
          className="metallic-surface p-6 transition hover:border-metallic-500"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-[0.2em] text-metallic-400">
              Lucrări Portofoliu
            </span>
            <Images className="h-5 w-5 text-metallic-300" />
          </div>
          <p className="mt-4 font-display text-4xl text-metallic-50">
            {totalWorks}
          </p>
          <p className="mt-1 text-xs text-metallic-400">
            Organizate pe {totalCategories} categorii active
          </p>
        </Link>

        <Link
          href="/admin/categorii"
          className="metallic-surface p-6 transition hover:border-metallic-500"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-[0.2em] text-metallic-400">
              Categorii Stil
            </span>
            <FolderKanban className="h-5 w-5 text-metallic-300" />
          </div>
          <p className="mt-4 font-display text-4xl text-metallic-50">
            {totalCategories}
          </p>
          <p className="mt-1 text-xs text-metallic-400">
            Fiecare generează pagină dedicată
          </p>
        </Link>

        <Link
          href="/admin/mesaje"
          className="metallic-surface p-6 transition hover:border-metallic-500"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-[0.2em] text-metallic-400">
              Mesaje Necitite
            </span>
            <Mail className="h-5 w-5 text-metallic-300" />
          </div>
          <p className="mt-4 font-display text-4xl text-metallic-50">
            {unreadMessages}
          </p>
          <p className="mt-1 text-xs text-metallic-400">
            Primite din formularul de contact
          </p>
        </Link>
      </div>

      {placeholderReminders.length > 0 && (
        <div className="border border-metallic-700 bg-obsidian-900 p-6">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-metallic-300" />
            <h2 className="font-display text-lg text-metallic-100">
              Câmpuri demonstrative de personalizat
            </h2>
          </div>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-metallic-300">
            {placeholderReminders.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/admin/continut"
              className="border border-metallic-400 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-metallic-100 hover:bg-metallic-50 hover:text-obsidian-950"
            >
              Editează Conținut & Contact
            </Link>
            <Link
              href="/admin/recenzii"
              className="border border-metallic-700 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-metallic-300 hover:border-metallic-400"
            >
              Gestionează Recenziile
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
