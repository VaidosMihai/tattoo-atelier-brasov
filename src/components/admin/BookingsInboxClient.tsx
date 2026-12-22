"use client";

import type { BookingRequest } from "@prisma/client";
import {
  Check,
  Copy,
  Link2,
  Loader2,
  Mail,
  MessageCircle,
  Send,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { sendFormSubmitAjax } from "@/lib/formsubmit";
import type { EmailNotificationConfig } from "@/lib/notifications";
import {
  BOOKING_STATUS_LABELS,
  BOOKING_STATUSES,
  type BookingStatus,
} from "@/lib/validation/booking";

export function BookingsInboxClient({
  initialBookings,
  emailConfig,
}: {
  initialBookings: BookingRequest[];
  emailConfig: EmailNotificationConfig;
}) {
  const [bookings, setBookings] = useState(initialBookings);
  const [filter, setFilter] = useState<string>("ALL");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [testingEmail, setTestingEmail] = useState(false);
  const [emailTestMsg, setEmailTestMsg] = useState<{
    text: string;
    isError?: boolean;
  } | null>(null);

  async function handleTestEmail() {
    setTestingEmail(true);
    setEmailTestMsg(null);
    try {
      const res = await apiRequest<{
        ok: boolean;
        mode: EmailNotificationConfig["mode"];
        targetEmail: string;
        message: string;
      }>("/api/admin/test-email", { method: "POST" });

      if (!res.ok) {
        setEmailTestMsg({ text: res.error, isError: true });
        return;
      }

      if (res.data.mode === "formsubmit") {
        const fsRes = await sendFormSubmitAjax(res.data.targetEmail, {
          Mesaj:
            "Acesta este un e-mail de test / activare din panoul Admin /admin/programari.",
          Status: "TEST ACTIVARE",
          _subject: "Test / Activare notificări programări — Bobiink",
        });
        if (!fsRes.ok) {
          setEmailTestMsg({
            text:
              fsRes.message ||
              `FormSubmit nu a confirmat trimiterea către ${res.data.targetEmail}. Verifică dacă ai dat click pe „Activate Form” în e-mailul de la noreply@formsubmit.co (Inbox / Spam / All Mail).`,
            isError: true,
          });
          return;
        }
        setEmailTestMsg({
          text: fsRes.message
            ? `FormSubmit: ${fsRes.message} (verifică Inbox, Spam și All Mail pentru ${res.data.targetEmail}).`
            : `Cererea de test / activare a fost trimisă prin FormSubmit către ${res.data.targetEmail}. Verifică Inbox, Spam și All Mail (caută „formsubmit”).`,
        });
        return;
      }

      setEmailTestMsg({ text: res.data.message });
    } finally {
      setTestingEmail(false);
    }
  }

  const visible =
    filter === "ALL" ? bookings : bookings.filter((b) => b.status === filter);

  async function updateBooking(
    id: string,
    status: BookingStatus,
    artistNotes: string
  ) {
    setSavingId(id);
    setFeedback(null);
    setErrorMsg(null);
    try {
      const res = await apiRequest<{ booking: BookingRequest }>(
        `/api/admin/bookings/${id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status, artistNotes }),
        }
      );
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? res.data.booking : b))
      );
      setFeedback("Solicitarea a fost actualizată.");
    } finally {
      setSavingId(null);
    }
  }

  async function deleteBooking(booking: BookingRequest) {
    if (
      !window.confirm(
        `Ștergi definitiv solicitarea de la ${booking.fullName}?`
      )
    ) {
      return;
    }
    setErrorMsg(null);
    const res = await apiRequest<{ ok: boolean }>(
      `/api/admin/bookings/${booking.id}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setBookings((prev) => prev.filter((b) => b.id !== booking.id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-metallic-50">
            Solicitări de Programare
          </h1>
          <p className="mt-1 text-sm text-metallic-400">
            Analizează proiectele, vizualizează imaginile de referință și
            actualizează statusul după verificarea disponibilității.
          </p>
        </div>

        <select
          aria-label="Filtrează după status"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border border-metallic-800 bg-obsidian-900 px-4 py-2 text-xs uppercase tracking-wider text-metallic-200"
        >
          <option value="ALL">Toate ({bookings.length})</option>
          {BOOKING_STATUSES.map((st) => (
            <option key={st} value={st}>
              {BOOKING_STATUS_LABELS[st]}
            </option>
          ))}
        </select>
      </div>

      {feedback && (
        <p role="status" className="border border-metallic-700 bg-obsidian-900 px-4 py-2.5 text-xs text-metallic-200">
          {feedback}
        </p>
      )}
      {errorMsg && (
        <p role="alert" className="border border-red-900 bg-red-950/40 px-4 py-2.5 text-xs text-red-200">
          {errorMsg}
        </p>
      )}

      <section
        aria-label="Status notificări e-mail"
        data-testid="email-diagnostics-bar"
        className="metallic-surface flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <Mail className="h-4 w-4 text-[#f0a065]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-metallic-100">
              Notificări pe E-mail
            </h2>
            <span
              className={`border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                emailConfig.mode === "unconfigured"
                  ? "border-amber-700/80 bg-amber-950/40 text-amber-200"
                  : emailConfig.mode === "formsubmit"
                    ? "border-[#d97b3e]/70 bg-obsidian-950 text-[#f0a065]"
                    : "border-emerald-700/70 bg-emerald-950/40 text-emerald-200"
              }`}
            >
              {emailConfig.mode === "resend"
                ? "Resend Server"
                : emailConfig.mode === "smtp"
                  ? "SMTP Server"
                  : emailConfig.mode === "formsubmit"
                    ? "FormSubmit"
                    : "Neconfigurat"}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-metallic-300">
            Destinație:{" "}
            {emailConfig.targetEmail ? (
              <strong className="font-mono text-metallic-100">
                {emailConfig.targetEmail}
              </strong>
            ) : (
              <span className="text-amber-300">nesetată</span>
            )}{" "}
            •{" "}
            <Link
              href="/admin/continut"
              className="underline underline-offset-4 transition hover:text-metallic-50"
            >
              Editează în Conținut
            </Link>
          </p>

          {emailConfig.mode === "formsubmit" && (
            <p className="text-xs leading-relaxed text-metallic-400">
              FormSubmit cere o singură activare inițială: apasă butonul de test,
              caută în Gmail mesajul de la{" "}
              <span className="text-metallic-200">noreply@formsubmit.co</span>{" "}
              (inclusiv în <strong className="text-metallic-200">Spam / Junk / All Mail</strong>)
              și dă click pe <strong className="text-metallic-200">„Activate Form”</strong>.
              Toate solicitările rămân salvate permanent și aici în listă.
            </p>
          )}

          {emailTestMsg && (
            <p
              role={emailTestMsg.isError ? "alert" : "status"}
              className={`mt-2 border px-3 py-2 text-xs ${
                emailTestMsg.isError
                  ? "border-red-900 bg-red-950/40 text-red-200"
                  : "border-emerald-800 bg-emerald-950/30 text-emerald-200"
              }`}
            >
              {emailTestMsg.text}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleTestEmail}
          disabled={testingEmail || emailConfig.mode === "unconfigured"}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 border border-metallic-300 bg-metallic-50 px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-obsidian-950 transition hover:bg-metallic-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {testingEmail ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          Trimite e-mail de test / Activare
        </button>
      </section>

      {visible.length === 0 ? (
        <div className="metallic-surface p-8 text-center text-sm text-metallic-400">
          Nu există solicitări pentru filtrul selectat.
        </div>
      ) : (
        <div className="space-y-5">
          {visible.map((booking) => {
            let refs: string[] = [];
            try {
              refs = JSON.parse(booking.referenceImages || "[]") as string[];
            } catch {
              refs = [];
            }

            return (
              <BookingCard
                key={booking.id}
                booking={booking}
                refs={refs}
                saving={savingId === booking.id}
                onSave={updateBooking}
                onDelete={deleteBooking}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function BookingCard({
  booking,
  refs,
  saving,
  onSave,
  onDelete,
}: {
  booking: BookingRequest;
  refs: string[];
  saving: boolean;
  onSave: (id: string, status: BookingStatus, notes: string) => Promise<void>;
  onDelete: (booking: BookingRequest) => Promise<void>;
}) {
  const statusId = useId();
  const notesId = useId();
  const [status, setStatus] = useState<BookingStatus>(
    (BOOKING_STATUSES.includes(booking.status as BookingStatus)
      ? booking.status
      : "PENDING_REVIEW") as BookingStatus
  );
  const [notes, setNotes] = useState(booking.artistNotes || "");
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [creatingInvite, setCreatingInvite] = useState(false);
  const [inviteCopied, setInviteCopied] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);

  async function generateReviewLink() {
    setCreatingInvite(true);
    setInviteError(null);
    try {
      const res = await apiRequest<{ invitePath: string }>(
        "/api/admin/review-invites",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            clientName: booking.fullName,
            styleLabel: booking.desiredStyle,
            bookingId: booking.id,
            expiresInDays: 30,
          }),
        }
      );
      if (!res.ok) {
        setInviteError(res.error);
        return;
      }
      const fullUrl = `${window.location.origin}${res.data.invitePath}`;
      setInviteUrl(fullUrl);
      try {
        await navigator.clipboard.writeText(fullUrl);
        setInviteCopied(true);
        window.setTimeout(() => setInviteCopied(false), 2000);
      } catch {
        // Ignore clipboard errors
      }
    } finally {
      setCreatingInvite(false);
    }
  }

  function buildBookingWhatsAppUrl(fullUrl: string): string {
    let digits = (booking.phone || "").replace(/\D+/g, "");
    if (digits.startsWith("00")) digits = digits.slice(2);
    else if (digits.length === 10 && digits.startsWith("07")) digits = `4${digits}`;
    const msg = `Salut, ${booking.fullName}! Îți mulțumim că ai trecut pe la noi. Poți lăsa o recenzie unică (cu poze și text) pe acest link: ${fullUrl}`;
    return digits.length >= 9
      ? `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
  }

  return (
    <article className="metallic-surface space-y-5 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-metallic-800 pb-4">
        <div>
          <span className="inline-block border border-metallic-700 bg-obsidian-950 px-2.5 py-0.5 text-[10px] uppercase tracking-widest text-metallic-300">
            {BOOKING_STATUS_LABELS[status]}
          </span>
          <h2 className="mt-2 font-display text-xl text-metallic-50">
            {booking.fullName}
          </h2>
          <p className="mt-1 text-xs text-metallic-400">
            {booking.phone} • {booking.email} • Data preferată:{" "}
            <strong className="text-metallic-200">{booking.preferredDate}</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={() => onDelete(booking)}
          aria-label={`Șterge solicitarea ${booking.fullName}`}
          className="border border-metallic-800 p-2 text-metallic-400 transition hover:border-red-700 hover:text-red-300"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="grid gap-4 text-sm sm:grid-cols-3">
        <div>
          <span className="block text-[10px] uppercase tracking-widest text-metallic-400">
            Stil dorit
          </span>
          <span className="text-metallic-100">
            {booking.desiredStyle || "Nespecificat"}
          </span>
        </div>
        <div>
          <span className="block text-[10px] uppercase tracking-widest text-metallic-400">
            Zonă corp
          </span>
          <span className="text-metallic-100">{booking.bodyZone}</span>
        </div>
        <div>
          <span className="block text-[10px] uppercase tracking-widest text-metallic-400">
            Dimensiune
          </span>
          <span className="text-metallic-100">{booking.approxSize}</span>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-metallic-300">
        {booking.projectDescription}
      </p>

      {refs.length > 0 && (
        <div>
          <p className="mb-2 text-[10px] uppercase tracking-widest text-metallic-400">
            Imagini de referință încărcate de client ({refs.length})
          </p>
          <div className="flex flex-wrap gap-3">
            {refs.map((fname) => (
              <a
                key={fname}
                href={`/api/admin/uploads/${fname}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block border border-metallic-700 bg-obsidian-950 p-1 transition hover:border-metallic-400"
              >
                <img
                  src={`/api/admin/uploads/${fname}`}
                  alt={`Referință ${booking.fullName}`}
                  className="h-24 w-24 object-cover"
                />
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4 border-t border-metallic-800 pt-4 sm:grid-cols-12">
        <div className="sm:col-span-4">
          <label
            htmlFor={statusId}
            className="mb-1 block text-[10px] uppercase tracking-widest text-metallic-400"
          >
            Status programare
          </label>
          <select
            id={statusId}
            value={status}
            onChange={(e) => setStatus(e.target.value as BookingStatus)}
            className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          >
            {BOOKING_STATUSES.map((st) => (
              <option key={st} value={st}>
                {BOOKING_STATUS_LABELS[st]}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-5">
          <label
            htmlFor={notesId}
            className="mb-1 block text-[10px] uppercase tracking-widest text-metallic-400"
          >
            Note private artist
          </label>
          <input
            id={notesId}
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex: Estimat 4 ore, confirmat prin telefon..."
            className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          />
        </div>

        <div className="flex items-end sm:col-span-3">
          <button
            type="button"
            disabled={saving}
            onClick={() => onSave(booking.id, status, notes)}
            className="inline-flex w-full items-center justify-center gap-2 border border-metallic-300 bg-metallic-50 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-obsidian-950 transition hover:bg-metallic-200 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4" />
            )}
            Salvează
          </button>
        </div>
      </div>

      <div className="space-y-2 border-t border-metallic-800/80 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={creatingInvite}
            onClick={generateReviewLink}
            className="inline-flex items-center gap-2 border border-[#d97b3e]/70 bg-[#c86b32]/15 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#f0a065] transition hover:border-[#e89860] hover:text-[#ffd0a8] disabled:opacity-60"
          >
            {creatingInvite ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Link2 className="h-3.5 w-3.5" />
            )}
            Generează link recenzie
          </button>
          {inviteError && (
            <span className="text-xs text-red-300">{inviteError}</span>
          )}
        </div>

        {inviteUrl && (
          <div className="flex flex-col gap-2 border border-metallic-800 bg-obsidian-950/90 p-3 sm:flex-row sm:items-center">
            <input
              type="text"
              readOnly
              value={inviteUrl}
              aria-label={`Link recenzie pentru ${booking.fullName}`}
              className="flex-1 border border-metallic-800 bg-obsidian-900 px-2.5 py-1.5 font-mono text-xs text-metallic-100"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(inviteUrl);
                    setInviteCopied(true);
                    window.setTimeout(() => setInviteCopied(false), 2000);
                  } catch {
                    // Ignore clipboard errors
                  }
                }}
                className="inline-flex items-center gap-1.5 border border-metallic-600 px-3 py-1.5 text-xs text-metallic-100 transition hover:border-metallic-300"
              >
                {inviteCopied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {inviteCopied ? "Copiat!" : "Copiază link"}
              </button>
              <a
                href={buildBookingWhatsAppUrl(inviteUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-emerald-600/70 bg-emerald-950/50 px-3 py-1.5 text-xs text-emerald-200 transition hover:border-emerald-400"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Trimite pe WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
