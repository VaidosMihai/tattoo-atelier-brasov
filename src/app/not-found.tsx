import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-obsidian-900 px-6 text-center">
      <p className="font-display text-xs uppercase tracking-[0.35em] text-metallic-400">
        404
      </p>
      <h1 className="mt-4 font-display text-3xl tracking-wide text-metallic-50 sm:text-5xl">
        Pagină negăsită
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-metallic-400">
        Pagina pe care o cauți nu există sau a fost mutată. Poți reveni la
        pagina principală sau poți explora portofoliul de tatuaje.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/"
          className="border border-metallic-300 bg-metallic-50 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950 transition hover:bg-metallic-200"
        >
          Acasă
        </Link>
        <Link
          href="/portofoliu"
          className="border border-metallic-700 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-metallic-200 transition hover:border-metallic-400"
        >
          Vezi Portofoliul
        </Link>
      </div>
    </main>
  );
}
