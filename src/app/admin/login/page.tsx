"use client";

import { AlertCircle, Loader2, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setReady(true);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Autentificare eșuată.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Eroare de rețea.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-obsidian-950 px-4">
      <div className="w-full max-w-md border border-metallic-800 bg-obsidian-900 p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center border border-metallic-700 bg-obsidian-950">
            <Lock className="h-4 w-4 text-metallic-300" />
          </span>
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-metallic-400">
              Panou de Administrare
            </p>
            <h1 className="font-display text-2xl text-metallic-50">
              Autentificare Atelier
            </h1>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-center gap-2.5 border border-red-900/70 bg-red-950/40 px-4 py-3 text-sm text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-metallic-300"
            >
              E-mail administrator
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@atelier-brasov.local"
              className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 focus:border-metallic-400 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-metallic-300"
            >
              Parolă
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 focus:border-metallic-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !ready}
            className="flex w-full items-center justify-center gap-2 border border-metallic-300 bg-metallic-50 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950 transition hover:bg-metallic-200 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Se verifică..." : "INTRĂ ÎN PANOU"}
          </button>
        </form>

        <div className="mt-6 border-t border-metallic-800 pt-4 text-center">
          <Link
            href="/"
            className="text-xs uppercase tracking-[0.18em] text-metallic-400 hover:text-metallic-200"
          >
            ← Înapoi la site-ul public
          </Link>
        </div>
      </div>
    </main>
  );
}
