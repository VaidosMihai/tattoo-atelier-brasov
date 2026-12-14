"use client";

import Link from "next/link";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-obsidian-900 px-6 text-center">
      <p className="font-display text-xs uppercase tracking-[0.35em] text-metallic-400">
        Eroare neașteptată
      </p>
      <h1 className="mt-4 font-display text-3xl text-metallic-50">
        Ceva nu a funcționat corect
      </h1>
      <p className="mt-3 max-w-md text-sm text-metallic-400">
        Te rugăm să reîncerci sau să revii la pagina principală.
      </p>
      <div className="mt-8 flex gap-4">
        <button
          type="button"
          onClick={() => reset()}
          className="border border-metallic-300 bg-metallic-50 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950 transition hover:bg-metallic-200"
        >
          Reîncearcă
        </button>
        <Link
          href="/"
          className="border border-metallic-700 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-metallic-200 transition hover:border-metallic-400"
        >
          Pagina principală
        </Link>
      </div>
    </main>
  );
}
