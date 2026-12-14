import Link from "next/link";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getServerLocale } from "@/lib/i18n/server";

export default async function NotFound() {
  const locale = await getServerLocale();
  const dict = getDictionary(locale);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-obsidian-900 px-6 text-center">
      <p className="font-display text-xs uppercase tracking-[0.35em] text-metallic-400">
        404
      </p>
      <h1 className="mt-4 font-display text-3xl tracking-wide text-metallic-50 sm:text-5xl">
        {dict.notFound.heading}
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-metallic-400">
        {dict.notFound.body}
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/"
          className="border border-metallic-300 bg-metallic-50 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950 transition hover:bg-metallic-200"
        >
          {dict.notFound.homeCta}
        </Link>
        <Link
          href="/portofoliu"
          className="border border-metallic-700 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-metallic-200 transition hover:border-metallic-400"
        >
          {dict.notFound.portfolioCta}
        </Link>
      </div>
    </main>
  );
}
