"use client";

import type { BookingRequest } from "@prisma/client";
import { Check, Loader2, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import {
  BOOKING_STATUS_LABELS,
  BOOKING_STATUSES,
  type BookingStatus,
} from "@/lib/validation/booking";

export function BookingsInboxClient({
  initialBookings,
}: {
  initialBookings: BookingRequest[];
}) {
  const [bookings, setBookings] = useState(initialBookings);
  const [filter, setFilter] = useState<string>("ALL");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
    </article>
  );
}
