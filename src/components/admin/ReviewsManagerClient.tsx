"use client";

import type { Review } from "@prisma/client";
import { Plus, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { ImageUploadField } from "./ImageUploadField";
import { TranslateButton } from "./TranslateButton";

export function ReviewsManagerClient({
  initialReviews,
}: {
  initialReviews: Review[];
}) {
  const [reviews, setReviews] = useState(initialReviews);
  const [clientName, setClientName] = useState("");
  const [rating, setRating] = useState(5);
  const [styleLabel, setStyleLabel] = useState("");
  const [styleLabelEn, setStyleLabelEn] = useState("");
  const [content, setContent] = useState("");
  const [contentEn, setContentEn] = useState("");
  const [tattooImageUrl, setTattooImageUrl] = useState("");
  const [isDemoPlaceholder, setIsDemoPlaceholder] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
          Adaugă recenzii reale și fotografii ale tatuajelor realizate sau
          elimină exemplele demonstrative. Dacă lași câmpurile EN goale la
          salvare, sistemul le traduce automat din română (când serviciul
          AI/DeepL este activ).
        </p>
      </div>

      <form onSubmit={handleCreate} className="metallic-surface space-y-4 p-6">
        <h2 className="font-display text-xl text-metallic-50">
          Adaugă o recenzie
        </h2>
        {msg && (
          <p role="status" className="border border-metallic-700 bg-obsidian-950 px-4 py-2 text-xs text-metallic-200">
            {msg}
          </p>
        )}
        {errorMsg && (
          <p role="alert" className="border border-red-900 bg-red-950/40 px-4 py-2 text-xs text-red-200">
            {errorMsg}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            required
            aria-label="Nume client"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Nume client *"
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
              contentEn: content,
              styleLabelEn: styleLabel,
            }}
            onTranslated={(t) => {
              if (t.contentEn) setContentEn(t.contentEn);
              if (t.styleLabelEn) setStyleLabelEn(t.styleLabelEn);
            }}
            onStatus={(message, isError) => {
              if (isError) {
                setMsg(null);
                setErrorMsg(message);
              } else {
                setErrorMsg(null);
                setMsg(message);
              }
            }}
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
          <article
            key={review.id}
            className="metallic-surface flex flex-col justify-between p-5"
          >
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
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-metallic-800 pt-3">
              <button
                type="button"
                onClick={() => togglePublished(review)}
                className="border border-metallic-700 px-3 py-1.5 text-xs text-metallic-200"
              >
                {review.isPublished ? "Publicată (Ascunde)" : "Ascunsă (Publică)"}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(review)}
                aria-label={`Șterge recenzia ${review.clientName}`}
                className="border border-metallic-800 p-2 text-red-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
