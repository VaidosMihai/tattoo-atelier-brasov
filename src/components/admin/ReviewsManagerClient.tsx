"use client";

import type { Review, ReviewInvite } from "@prisma/client";
import { Check, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { ImageUploadField } from "./ImageUploadField";
import { ReviewInvitesPanel } from "./ReviewInvitesPanel";
import { TranslateButton } from "./TranslateButton";

export function ReviewsManagerClient({
  initialReviews,
  initialInvites = [],
}: {
  initialReviews: Review[];
  initialInvites?: ReviewInvite[];
}) {
  const [reviews, setReviews] = useState(initialReviews);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [clientName, setClientName] = useState("");
  const [clientNameEn, setClientNameEn] = useState("");
  const [rating, setRating] = useState(5);
  const [styleLabel, setStyleLabel] = useState("");
  const [styleLabelEn, setStyleLabelEn] = useState("");
  const [content, setContent] = useState("");
  const [contentEn, setContentEn] = useState("");
  const [tattooImageUrl, setTattooImageUrl] = useState("");
  const [isDemoPlaceholder, setIsDemoPlaceholder] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function reportStatus(message: string, isError?: boolean) {
    if (isError) {
      setMsg(null);
      setErrorMsg(message);
    } else {
      setErrorMsg(null);
      setMsg(message);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErrorMsg(null);
    const res = await apiRequest<{
      review: Review;
      autoTranslatedCount?: number;
    }>("/api/admin/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientName,
        clientNameEn,
        rating,
        styleLabel,
        styleLabelEn,
        content,
        contentEn,
        tattooImageUrl,
        isDemoPlaceholder,
        isPublished: true,
      }),
    });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setReviews((prev) => [res.data.review, ...prev]);
    setClientName("");
    setClientNameEn("");
    setStyleLabel("");
    setStyleLabelEn("");
    setContent("");
    setContentEn("");
    setTattooImageUrl("");
    setIsDemoPlaceholder(false);
    const extra =
      res.data.autoTranslatedCount && res.data.autoTranslatedCount > 0
        ? ` (${res.data.autoTranslatedCount} câmpuri EN traduse automat.)`
        : "";
    setMsg(`Recenzia a fost adăugată.${extra}`);
  }

  async function handleUpdate(review: Review) {
    setMsg(null);
    setErrorMsg(null);
    const res = await apiRequest<{
      review: Review;
      autoTranslatedCount?: number;
    }>(`/api/admin/reviews/${review.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientName: review.clientName,
        clientNameEn: review.clientNameEn,
        rating: review.rating,
        content: review.content,
        contentEn: review.contentEn,
        tattooImageUrl: review.tattooImageUrl,
        styleLabel: review.styleLabel,
        styleLabelEn: review.styleLabelEn,
        isDemoPlaceholder: review.isDemoPlaceholder,
        isPublished: review.isPublished,
      }),
    });
    if (!res.ok) {
      setErrorMsg(res.error);
      return false;
    }
    setReviews((prev) =>
      prev.map((r) => (r.id === review.id ? res.data.review : r))
    );
    setEditingId(null);
    const extra =
      res.data.autoTranslatedCount && res.data.autoTranslatedCount > 0
        ? ` (${res.data.autoTranslatedCount} câmpuri EN traduse automat.)`
        : "";
    setMsg(`Recenzia de la „${res.data.review.clientName}” a fost actualizată.${extra}`);
    return true;
  }

  async function handleDelete(review: Review) {
    if (!window.confirm(`Ștergi recenzia de la „${review.clientName}”?`)) return;
    setErrorMsg(null);
    const res = await apiRequest<{ ok: boolean }>(
      `/api/admin/reviews/${review.id}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    if (editingId === review.id) setEditingId(null);
    setReviews((prev) => prev.filter((r) => r.id !== review.id));
  }

  async function togglePublished(review: Review) {
    setErrorMsg(null);
    const res = await apiRequest<{ review: Review }>(
      `/api/admin/reviews/${review.id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: review.clientName,
          clientNameEn: review.clientNameEn,
          rating: review.rating,
          content: review.content,
          contentEn: review.contentEn,
          tattooImageUrl: review.tattooImageUrl,
          styleLabel: review.styleLabel,
          styleLabelEn: review.styleLabelEn,
          isDemoPlaceholder: review.isDemoPlaceholder,
          isPublished: !review.isPublished,
        }),
      }
    );
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setReviews((prev) =>
      prev.map((r) => (r.id === review.id ? res.data.review : r))
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-metallic-50">
          Recenzii Clienți
        </h1>
        <p className="mt-1 text-sm text-metallic-400">
          Adaugă recenzii reale și fotografii ale tatuajelor realizate,
          editează recenziile existente sau elimină exemplele demonstrative.
          Dacă lași câmpurile EN goale la salvare, sistemul le traduce automat
          din română (când serviciul AI/DeepL este activ).
        </p>
      </div>

      <ReviewInvitesPanel initialInvites={initialInvites} />

      <form onSubmit={handleCreate} className="metallic-surface space-y-4 p-6">
        <h2 className="font-display text-xl text-metallic-50">
          Adaugă o recenzie
        </h2>
        {msg && (
          <p
            role="status"
            className="border border-metallic-700 bg-obsidian-950 px-4 py-2 text-xs text-metallic-200"
          >
            {msg}
          </p>
        )}
        {errorMsg && (
          <p
            role="alert"
            className="border border-red-900 bg-red-950/40 px-4 py-2 text-xs text-red-200"
          >
            {errorMsg}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-4">
          <input
            type="text"
            required
            aria-label="Nume client"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Nume client (RO) *"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          />
          <input
            type="text"
            aria-label="Client Name (EN)"
            value={clientNameEn}
            onChange={(e) => setClientNameEn(e.target.value)}
            placeholder="Client Name (EN - opțional)"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          />
          <select
            aria-label="Rating stele"
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} stele
              </option>
            ))}
          </select>
          <input
            type="text"
            aria-label="Stil tatuaj (RO)"
            value={styleLabel}
            onChange={(e) => setStyleLabel(e.target.value)}
            placeholder="Stil RO (ex: Realism)"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          />
        </div>

        <input
          type="text"
          aria-label="Tattoo Style (EN)"
          value={styleLabelEn}
          onChange={(e) => setStyleLabelEn(e.target.value)}
          placeholder="Style (EN - opțional, ex: Realism)"
          className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100 sm:w-1/3"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <textarea
            rows={3}
            required
            aria-label="Textul recenziei (RO)"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Textul recenziei (RO) *"
            className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          />
          <textarea
            rows={3}
            aria-label="Review text (EN)"
            value={contentEn}
            onChange={(e) => setContentEn(e.target.value)}
            placeholder="Review text (EN - opțional)"
            className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          />
        </div>

        <ImageUploadField
          label="Fotografie tatuaj realizat (opțional)"
          value={tattooImageUrl}
          onChange={setTattooImageUrl}
        />

        <label className="flex items-center gap-2 text-xs text-metallic-300">
          <input
            type="checkbox"
            checked={isDemoPlaceholder}
            onChange={(e) => setIsDemoPlaceholder(e.target.checked)}
          />
          Marchează ca exemplu demonstrativ
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <TranslateButton
            fields={{
              clientNameEn: clientName,
              contentEn: content,
              styleLabelEn: styleLabel,
            }}
            onTranslated={(t) => {
              if (t.clientNameEn) setClientNameEn(t.clientNameEn);
              if (t.contentEn) setContentEn(t.contentEn);
              if (t.styleLabelEn) setStyleLabelEn(t.styleLabelEn);
            }}
            onStatus={reportStatus}
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 border border-metallic-300 bg-metallic-50 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950"
          >
            <Plus className="h-4 w-4" />
            Adaugă Recenzie
          </button>
        </div>
      </form>

      <div className="grid gap-5 md:grid-cols-2">
        {reviews.map((review) => (
          <ReviewEditorCard
            key={review.id}
            review={review}
            isEditing={editingId === review.id}
            onStartEdit={() => setEditingId(review.id)}
            onCancelEdit={() => setEditingId(null)}
            onSave={handleUpdate}
            onTogglePublished={togglePublished}
            onDelete={handleDelete}
            onStatus={reportStatus}
          />
        ))}
      </div>
    </div>
  );
}

function ReviewEditorCard({
  review,
  isEditing,
  onStartEdit,
  onCancelEdit,
  onSave,
  onTogglePublished,
  onDelete,
  onStatus,
}: {
  review: Review;
  isEditing: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSave: (r: Review) => Promise<boolean>;
  onTogglePublished: (r: Review) => Promise<void>;
  onDelete: (r: Review) => Promise<void>;
  onStatus: (message: string, isError?: boolean) => void;
}) {
  const [draft, setDraft] = useState(review);
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    setDraft(review);
  }, [review]);

  async function submitEdit() {
    setSavingEdit(true);
    try {
      await onSave(draft);
    } finally {
      setSavingEdit(false);
    }
  }

  if (isEditing) {
    return (
      <article className="metallic-surface space-y-4 p-6 md:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-metallic-800 pb-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-metallic-400">
              Editare recenzie
            </p>
            <h3 className="mt-1 font-display text-xl text-metallic-50">
              {review.clientName}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setDraft(review);
              onCancelEdit();
            }}
            className="inline-flex items-center gap-1.5 border border-metallic-700 px-3 py-1.5 text-xs text-metallic-300"
          >
            <X className="h-3.5 w-3.5" />
            Anulează
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Nume client (RO) *
            </label>
            <input
              type="text"
              aria-label={`Editare nume client RO ${review.clientName}`}
              value={draft.clientName}
              onChange={(e) =>
                setDraft({ ...draft, clientName: e.target.value })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Client Name (EN)
            </label>
            <input
              type="text"
              aria-label={`Editare nume client EN ${review.clientName}`}
              value={draft.clientNameEn}
              onChange={(e) =>
                setDraft({ ...draft, clientNameEn: e.target.value })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Rating
            </label>
            <select
              aria-label={`Editare rating ${review.clientName}`}
              value={draft.rating}
              onChange={(e) =>
                setDraft({ ...draft, rating: Number(e.target.value) })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} stele
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Stil (RO)
            </label>
            <input
              type="text"
              aria-label={`Editare stil RO ${review.clientName}`}
              value={draft.styleLabel}
              onChange={(e) =>
                setDraft({ ...draft, styleLabel: e.target.value })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Style (EN)
            </label>
            <input
              type="text"
              aria-label={`Editare stil EN ${review.clientName}`}
              value={draft.styleLabelEn}
              onChange={(e) =>
                setDraft({ ...draft, styleLabelEn: e.target.value })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Text recenzie (RO) *
            </label>
            <textarea
              rows={3}
              aria-label={`Editare text recenzie RO ${review.clientName}`}
              value={draft.content}
              onChange={(e) => setDraft({ ...draft, content: e.target.value })}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Review Text (EN)
            </label>
            <textarea
              rows={3}
              aria-label={`Editare text recenzie EN ${review.clientName}`}
              value={draft.contentEn}
              onChange={(e) =>
                setDraft({ ...draft, contentEn: e.target.value })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>
        </div>

        <ImageUploadField
          label="Fotografie tatuaj realizat (opțional)"
          value={draft.tattooImageUrl}
          onChange={(v) => setDraft((prev) => ({ ...prev, tattooImageUrl: v }))}
        />

        <div className="flex flex-wrap gap-6 text-xs text-metallic-300">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.isPublished}
              onChange={(e) =>
                setDraft({ ...draft, isPublished: e.target.checked })
              }
            />
            Publicată pe site
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.isDemoPlaceholder}
              onChange={(e) =>
                setDraft({ ...draft, isDemoPlaceholder: e.target.checked })
              }
            />
            Exemplu demonstrativ
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-metallic-800 pt-4">
          <button
            type="button"
            onClick={() => onDelete(review)}
            className="inline-flex items-center gap-1.5 border border-metallic-800 px-3 py-2 text-xs text-red-300 hover:border-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Șterge
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <TranslateButton
              size="sm"
              fields={{
                clientNameEn: draft.clientName,
                contentEn: draft.content,
                styleLabelEn: draft.styleLabel,
              }}
              onTranslated={(t) => setDraft((prev) => ({ ...prev, ...t }))}
              onStatus={onStatus}
            />
            <button
              type="button"
              disabled={savingEdit}
              onClick={submitEdit}
              className="inline-flex items-center gap-1.5 border border-metallic-300 bg-metallic-50 px-5 py-2 text-xs font-semibold uppercase tracking-widest text-obsidian-950"
            >
              <Check className="h-3.5 w-3.5" />
              {savingEdit ? "Se salvează..." : "Salvează Recenzia"}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="metallic-surface flex flex-col justify-between p-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div
            role="img"
            aria-label={`Rating ${review.rating} din 5 stele`}
            className="flex items-center gap-1"
          >
            {Array.from({ length: review.rating }).map((_, i) => (
              <Star
                key={i}
                aria-hidden="true"
                className="h-3.5 w-3.5 fill-metallic-200 text-metallic-200"
              />
            ))}
          </div>
          {review.isDemoPlaceholder && (
            <span className="border border-metallic-700 px-2 py-0.5 text-[10px] uppercase tracking-wider text-metallic-400">
              Exemplu demonstrativ
            </span>
          )}
        </div>
        <p className="mt-3 text-sm text-metallic-200">{review.content}</p>
        <p className="mt-2 text-xs font-semibold text-metallic-400">
          {review.clientName}
          {review.styleLabel ? ` • ${review.styleLabel}` : ""}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-metallic-800 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onStartEdit}
            aria-label={`Editează recenzia ${review.clientName}`}
            className="inline-flex items-center gap-1.5 border border-metallic-700 bg-obsidian-950 px-3 py-1.5 text-xs text-metallic-200 hover:border-metallic-400"
          >
            <Pencil className="h-3.5 w-3.5" />
            Editează
          </button>
          <button
            type="button"
            onClick={() => onTogglePublished(review)}
            className="border border-metallic-700 px-3 py-1.5 text-xs text-metallic-200"
          >
            {review.isPublished ? "Publicată (Ascunde)" : "Ascunsă (Publică)"}
          </button>
        </div>
        <button
          type="button"
          onClick={() => onDelete(review)}
          aria-label={`Șterge recenzia ${review.clientName}`}
          className="border border-metallic-800 p-2 text-red-300"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
