"use client";

import type { ReviewInvite } from "@prisma/client";
import {
  Check,
  Copy,
  Link2,
  Loader2,
  MessageCircle,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { getReviewInviteStatus } from "@/lib/validation/review-invite";

function formatInviteDate(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("ro-RO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function buildWhatsAppShareUrl(fullUrl: string, clientName?: string): string {
  const greeting = clientName?.trim()
    ? `Salut, ${clientName.trim()}!`
    : "Salut!";
  const message = `${greeting} Îți mulțumim că ai ales studioul nostru. Dacă vrei să ne lași o recenzie (poți atașa și poze cu tatuajul), folosește acest link unic: ${fullUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function ReviewInvitesPanel({
  initialInvites,
}: {
  initialInvites: ReviewInvite[];
}) {
  const [invites, setInvites] = useState<ReviewInvite[]>(initialInvites);
  const [clientName, setClientName] = useState("");
  const [styleLabel, setStyleLabel] = useState("");
  const [creating, setCreating] = useState(false);
  const [latestUrl, setLatestUrl] = useState<string | null>(null);
  const [latestClient, setLatestClient] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function buildFullUrl(token: string): string {
    if (typeof window === "undefined") return `/recenzie/${token}`;
    return `${window.location.origin}/recenzie/${token}`;
  }

  async function copyText(text: string, id: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts
    }
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setErrorMsg(null);
    try {
      const res = await apiRequest<{
        invite: ReviewInvite;
        invitePath: string;
      }>("/api/admin/review-invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: clientName.trim(),
          styleLabel: styleLabel.trim(),
          expiresInDays: 30,
        }),
      });
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }

      const fullUrl = `${window.location.origin}${res.data.invitePath}`;
      setInvites((prev) => [res.data.invite, ...prev]);
      setLatestUrl(fullUrl);
      setLatestClient(res.data.invite.clientName);
      setClientName("");
      setStyleLabel("");
      await copyText(fullUrl, "latest");
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(invite: ReviewInvite) {
    if (
      !window.confirm(
        `Ștergi / revoci link-ul unic${
          invite.clientName ? ` pentru „${invite.clientName}”` : ""
        }?`
      )
    ) {
      return;
    }
    setErrorMsg(null);
    const res = await apiRequest<{ ok: boolean }>(
      `/api/admin/review-invites/${invite.id}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setInvites((prev) => prev.filter((item) => item.id !== invite.id));
    if (latestUrl && latestUrl.endsWith(`/${invite.token}`)) {
      setLatestUrl(null);
    }
  }

  return (
    <section
      aria-label="Link-uri unice de recenzie pentru clienți"
      className="metallic-surface space-y-5 p-6"
    >
      <div>
        <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#f0a065]">
          <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Link-uri Unice de Recenzie</span>
        </div>
        <h2 className="mt-1.5 font-display text-xl text-metallic-50">
          Generează link aleatoriu pentru un client
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-metallic-400">
          Fiecare link poate fi folosit <strong className="text-metallic-200">o singură dată</strong>{" "}
          (valabil 30 zile). Clientul poate acorda stele, scrie text și atașa până la 3 poze cu tatuajul.
        </p>
      </div>

      {errorMsg && (
        <p
          role="alert"
          className="border border-red-900 bg-red-950/40 px-4 py-2 text-xs text-red-200"
        >
          {errorMsg}
        </p>
      )}

      <form onSubmit={handleGenerate} className="grid gap-3 sm:grid-cols-12">
        <input
          type="text"
          aria-label="Nume client pentru link unic"
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          placeholder="Nume client (opțional)"
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100 sm:col-span-4"
        />
        <input
          type="text"
          aria-label="Stil tatuaj pentru link unic"
          value={styleLabel}
          onChange={(e) => setStyleLabel(e.target.value)}
          placeholder="Stil tatuaj (opțional)"
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100 sm:col-span-4"
        />
        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center justify-center gap-2 border border-metallic-200 bg-metallic-50 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-obsidian-950 transition hover:bg-metallic-200 disabled:opacity-60 sm:col-span-4"
        >
          {creating ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Link2 className="h-4 w-4" aria-hidden="true" />
          )}
          Generează link unic
        </button>
      </form>

      {latestUrl && (
        <div
          data-testid="generated-review-invite"
          className="space-y-3 border border-[#d97b3e]/60 bg-obsidian-950/90 p-4"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f0a065]">
            Link unic generat (valabil 1 singură recenzie)
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="text"
              readOnly
              aria-label="Link unic generat"
              value={latestUrl}
              className="flex-1 border border-metallic-800 bg-obsidian-900 px-3 py-2 font-mono text-xs text-metallic-100"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copyText(latestUrl, "latest")}
                className="inline-flex items-center gap-1.5 border border-metallic-600 bg-obsidian-900 px-3 py-2 text-xs font-medium text-metallic-100 transition hover:border-metallic-300"
              >
                {copiedId === "latest" ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedId === "latest" ? "Copiat!" : "Copiază link"}
              </button>
              <a
                href={buildWhatsAppShareUrl(latestUrl, latestClient)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-emerald-600/70 bg-emerald-950/50 px-3 py-2 text-xs font-medium text-emerald-200 transition hover:border-emerald-400"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Trimite pe WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      {invites.length > 0 && (
        <div className="space-y-2 border-t border-metallic-800/80 pt-4">
          <p className="text-[11px] uppercase tracking-[0.2em] text-metallic-400">
            Link-uri generate recent ({invites.length})
          </p>
          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {invites.map((invite) => {
              const status = getReviewInviteStatus(invite);
              const url = buildFullUrl(invite.token);
              const badgeCls =
                status === "active"
                  ? "border-emerald-700/70 bg-emerald-950/40 text-emerald-300"
                  : status === "used"
                    ? "border-metallic-600 bg-obsidian-800 text-metallic-300"
                    : "border-amber-700/70 bg-amber-950/40 text-amber-300";
              const badgeLabel =
                status === "active"
                  ? "Activ"
                  : status === "used"
                    ? "Folosit"
                    : "Expirat";

              return (
                <div
                  key={invite.id}
                  data-invite-id={invite.id}
                  className="flex flex-wrap items-center justify-between gap-3 border border-metallic-800 bg-obsidian-950/80 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${badgeCls}`}
                      >
                        {badgeLabel}
                      </span>
                      <span className="font-medium text-metallic-100">
                        {invite.clientName || "Client fără nume"}
                      </span>
                      {invite.styleLabel && (
                        <span className="text-metallic-400">
                          • {invite.styleLabel}
                        </span>
                      )}
                      <span className="text-metallic-400">
                        • {formatInviteDate(invite.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {status === "active" && (
                      <button
                        type="button"
                        onClick={() => copyText(url, invite.id)}
                        className="inline-flex items-center gap-1 border border-metallic-700 px-2.5 py-1 text-[11px] text-metallic-200 transition hover:border-metallic-400"
                      >
                        {copiedId === invite.id ? (
                          <Check className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        {copiedId === invite.id ? "Copiat" : "Copiază"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(invite)}
                      aria-label={`Șterge link-ul pentru ${
                        invite.clientName || invite.token
                      }`}
                      className="border border-metallic-800 p-1.5 text-metallic-400 transition hover:border-red-700 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
