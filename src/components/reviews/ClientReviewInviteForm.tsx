"use client";

import { CheckCircle2, ImagePlus, Loader2, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { type ChangeEvent, type FormEvent, useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { MAX_REVIEW_PHOTOS } from "@/lib/validation/review-invite";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

interface SelectedPhoto {
  file: File;
  previewUrl: string;
}

export function ClientReviewInviteForm({
  token,
  locale,
  initialClientName,
  initialStyleLabel,
  studioName,
}: {
  token: string;
  locale: Locale;
  initialClientName: string;
  initialStyleLabel: string;
  studioName: string;
}) {
  const isEn = locale === "en";
  const [clientName, setClientName] = useState(initialClientName);
  const [styleLabel, setStyleLabel] = useState(initialStyleLabel);
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    return () => {
      for (const p of photos) {
        URL.revokeObjectURL(p.previewUrl);
      }
    };
  }, [photos]);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    setErrorMsg(null);
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const remainingSlots = MAX_REVIEW_PHOTOS - photos.length;
    if (remainingSlots <= 0) {
      setErrorMsg(
        isEn
          ? `You can attach up to ${MAX_REVIEW_PHOTOS} photos.`
          : `Poți atașa cel mult ${MAX_REVIEW_PHOTOS} fotografii.`
      );
      e.target.value = "";
      return;
    }

    const added: SelectedPhoto[] = [];
    for (const file of files.slice(0, remainingSlots)) {
      if (!ALLOWED_TYPES.has(file.type)) {
        setErrorMsg(
          isEn
            ? "Only JPG, PNG, or WEBP images are allowed."
            : "Sunt permise doar imagini JPG, PNG sau WEBP."
        );
        continue;
      }
      if (file.size <= 0 || file.size > MAX_PHOTO_BYTES) {
        setErrorMsg(
          isEn
            ? "Each photo must be smaller than 5 MB."
            : "Fiecare fotografie trebuie să fie sub 5 MB."
        );
        continue;
      }
      added.push({ file, previewUrl: URL.createObjectURL(file) });
    }

    if (added.length > 0) {
      setPhotos((prev) => [...prev, ...added]);
    }
    e.target.value = "";
  }

  function removePhoto(index: number) {
    setPhotos((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (clientName.trim().length < 2) {
      setErrorMsg(
        isEn
          ? "Please enter your name (at least 2 characters)."
          : "Te rugăm să introduci numele (minim 2 caractere)."
      );
      return;
    }

    if (content.trim().length < 10) {
      setErrorMsg(
        isEn
          ? "Please write at least 10 characters about your experience."
          : "Te rugăm să scrii cel puțin 10 caractere despre experiența ta."
      );
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.set("clientName", clientName.trim());
      fd.set("rating", String(rating));
      fd.set("styleLabel", styleLabel.trim());
      fd.set("content", content.trim());
      for (const p of photos) {
        fd.append("photos", p.file);
      }

      const res = await fetch(`/api/review-invites/${encodeURIComponent(token)}`, {
        method: "POST",
        body: fd,
      });
      const json = (await res.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;

      if (!res.ok) {
        setErrorMsg(
          json?.error?.message ||
            (isEn
              ? "Could not submit your review. Please try again."
              : "Nu am putut trimite recenzia. Încearcă din nou.")
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMsg(
        isEn
          ? "Network error. Please try again."
          : "Eroare de rețea. Te rugăm să încerci din nou."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div
        role="status"
        className="metallic-surface mx-auto max-w-xl p-8 text-center sm:p-10"
      >
        <CheckCircle2
          className="mx-auto h-12 w-12 text-emerald-400"
          aria-hidden="true"
        />
        <h2 className="mt-5 font-display text-3xl text-metallic-50">
          {isEn ? "Thank you for your review!" : "Mulțumim pentru recenzie!"}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-metallic-300">
          {isEn
            ? `Your feedback has been published on ${studioName}. This unique invitation link is now marked as used.`
            : `Recenzia ta a fost publicată pe ${studioName}. Acest link unic a fost marcat ca folosit.`}
        </p>
        <div className="mt-8">
          <Link
            href="/#recenzii"
            className="inline-flex min-h-[48px] items-center justify-center border border-metallic-200 bg-metallic-50 px-8 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950 transition hover:bg-metallic-200"
          >
            {isEn ? "View reviews" : "Vezi recenziile"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="metallic-surface mx-auto max-w-2xl space-y-6 p-5 sm:p-8"
      noValidate
    >
      {errorMsg && (
        <p
          role="alert"
          className="border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-200"
        >
          {errorMsg}
        </p>
      )}

      <div>
        <span className="mb-2 block text-xs uppercase tracking-[0.22em] text-metallic-300">
          {isEn ? "Your rating *" : "Rating-ul tău *"}
        </span>
        <div
          role="radiogroup"
          aria-label={isEn ? "Star rating" : "Rating cu stele"}
          className="flex flex-wrap items-center gap-1.5"
        >
          {[1, 2, 3, 4, 5].map((value) => {
            const active = value <= rating;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} / 5`}
                onClick={() => setRating(value)}
                className="flex h-11 w-11 items-center justify-center border border-metallic-800 bg-obsidian-950 transition hover:border-metallic-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e89860]"
              >
                <Star
                  aria-hidden="true"
                  className={`h-5 w-5 transition ${
                    active
                      ? "fill-[#f0a065] text-[#f0a065]"
                      : "text-metallic-600"
                  }`}
                />
              </button>
            );
          })}
          <span className="ml-2 text-xs font-medium text-metallic-300">
            {rating} / 5
          </span>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="invite-clientName"
            className="mb-1.5 block text-xs uppercase tracking-[0.2em] text-metallic-300"
          >
            {isEn ? "Your name *" : "Numele tău *"}
          </label>
          <input
            id="invite-clientName"
            type="text"
            required
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder={isEn ? "e.g. Alex M." : "Ex: Andrei M."}
            className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 placeholder:text-metallic-500 focus:border-metallic-400 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="invite-styleLabel"
            className="mb-1.5 block text-xs uppercase tracking-[0.2em] text-metallic-300"
          >
            {isEn ? "Tattoo style (optional)" : "Stil tatuaj (opțional)"}
          </label>
          <input
            id="invite-styleLabel"
            type="text"
            value={styleLabel}
            onChange={(e) => setStyleLabel(e.target.value)}
            placeholder={isEn ? "e.g. Fine Line" : "Ex: Fine Line"}
            className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 placeholder:text-metallic-500 focus:border-metallic-400 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="invite-content"
          className="mb-1.5 block text-xs uppercase tracking-[0.2em] text-metallic-300"
        >
          {isEn ? "Your experience *" : "Experiența ta *"}
        </label>
        <textarea
          id="invite-content"
          required
          rows={5}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={
            isEn
              ? "Tell us how your session went, the atmosphere, and how your tattoo turned out..."
              : "Povestește-ne cum a fost ședința, atmosfera și rezultatul final..."
          }
          className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm leading-relaxed text-metallic-100 placeholder:text-metallic-500 focus:border-metallic-400 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="invite-photos"
          className="mb-2 block text-xs uppercase tracking-[0.2em] text-metallic-300"
        >
          {isEn
            ? `Tattoo photos (optional, max ${MAX_REVIEW_PHOTOS})`
            : `Poze cu tatuajul (opțional, max ${MAX_REVIEW_PHOTOS})`}
        </label>

        <label
          htmlFor="invite-photos"
          className="flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-metallic-700 bg-obsidian-950/80 px-4 py-6 text-center transition hover:border-metallic-400"
        >
          <ImagePlus className="h-6 w-6 text-metallic-400" aria-hidden="true" />
          <span className="text-xs font-medium text-metallic-200">
            {isEn
              ? "Select JPG, PNG or WEBP photos (up to 5 MB each)"
              : "Alege poze JPG, PNG sau WEBP (max 5 MB fiecare)"}
          </span>
          <span className="text-[11px] text-metallic-400">
            {photos.length} / {MAX_REVIEW_PHOTOS}{" "}
            {isEn ? "selected" : "selectate"}
          </span>
        </label>
        <input
          id="invite-photos"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleFileChange}
          className="sr-only"
        />

        {photos.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-3">
            {photos.map((photo, index) => (
              <div
                key={photo.previewUrl}
                className="relative overflow-hidden border border-metallic-700 bg-obsidian-950"
              >
                <img
                  src={photo.previewUrl}
                  alt={
                    isEn
                      ? `Preview photo ${index + 1}`
                      : `Previzualizare poză ${index + 1}`
                  }
                  className="h-24 w-24 object-cover"
                />
                <button
                  type="button"
                  onClick={() => removePhoto(index)}
                  aria-label={
                    isEn ? `Remove photo ${index + 1}` : `Elimină poza ${index + 1}`
                  }
                  className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center bg-obsidian-950/90 text-red-300 transition hover:bg-red-950"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-metallic-200 bg-metallic-50 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-obsidian-950 transition hover:bg-metallic-200 disabled:opacity-60"
      >
        {submitting && (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        )}
        {isEn ? "Submit Review" : "Trimite Recenzia"}
      </button>
    </form>
  );
}
