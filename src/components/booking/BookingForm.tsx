"use client";

import { AlertCircle, CheckCircle2, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BOOKING_SIZE_SELECT_EVENT,
  type BookingSizeSelectDetail,
} from "@/components/home/PricingEstimateLink";
import { isLocalhostHostname, sendFormSubmitAjax } from "@/lib/formsubmit";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { BOOKING_ANYTIME_DATE } from "@/lib/validation/booking";

interface StyleOption {
  id: string;
  name: string;
  slug: string;
}

export interface SizeOption {
  id: string;
  name: string;
  label: string;
}

const EMPTY_SIZE_OPTIONS: SizeOption[] = [];

interface BookingFormProps {
  categories: StyleOption[];
  locale: Locale;
  sizeOptions?: SizeOption[];
  initialStyleSlug?: string;
  initialReferenceNote?: string;
  initialSizeId?: string;
}

interface PreviewFile {
  file: File;
  previewUrl: string;
}

export function BookingForm({
  categories,
  locale,
  sizeOptions = EMPTY_SIZE_OPTIONS,
  initialStyleSlug = "",
  initialReferenceNote = "",
  initialSizeId = "",
}: BookingFormProps) {
  const dict = getDictionary(locale);

  const defaultStyleName = useMemo(() => {
    if (initialStyleSlug) {
      const match = categories.find(
        (c) =>
          c.slug.toLowerCase() === initialStyleSlug.toLowerCase() ||
          c.name.toLowerCase() === initialStyleSlug.toLowerCase()
      );
      if (match) return match.name;
    }
    return "";
  }, [categories, initialStyleSlug]);

  const initialMatchedSize = useMemo(() => {
    if (!initialSizeId) return null;
    const needle = initialSizeId.trim().toLowerCase();
    return (
      sizeOptions.find(
        (opt) =>
          opt.id.toLowerCase() === needle ||
          opt.name.toLowerCase() === needle ||
          opt.label.toLowerCase() === needle
      ) ?? null
    );
  }, [sizeOptions, initialSizeId]);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [desiredStyle, setDesiredStyle] = useState(defaultStyleName);
  const [bodyZone, setBodyZone] = useState("");
  const [selectedSizeId, setSelectedSizeId] = useState(
    initialMatchedSize?.id ?? ""
  );
  const [approxSize, setApproxSize] = useState(initialMatchedSize?.label ?? "");
  const [sizeHighlighted, setSizeHighlighted] = useState(false);
  const [projectDescription, setProjectDescription] = useState(
    initialReferenceNote
      ? `${dict.booking.inspiredByPrefix} ${initialReferenceNote}. `
      : ""
  );
  const [preferredDate, setPreferredDate] = useState("");
  const [anytimeDate, setAnytimeDate] = useState(false);
  const [files, setFiles] = useState<PreviewFile[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<{
    id: string;
    message: string;
  } | null>(null);
  const filesRef = useRef<PreviewFile[]>([]);

  useEffect(() => {
    setDesiredStyle(defaultStyleName);
  }, [defaultStyleName]);

  useEffect(() => {
    if (initialMatchedSize) {
      setSelectedSizeId(initialMatchedSize.id);
      setApproxSize(initialMatchedSize.label);
    }
  }, [initialMatchedSize]);

  useEffect(() => {
    let highlightTimer: number | null = null;
    function handleSizeSelect(event: Event) {
      const customEvent = event as CustomEvent<BookingSizeSelectDetail>;
      const detail = customEvent.detail;
      if (!detail) return;

      const matched =
        sizeOptions.find(
          (opt) =>
            opt.id === detail.tierId ||
            opt.label.toLowerCase() === detail.sizeLabel.toLowerCase()
        ) ?? null;

      setSelectedSizeId(matched?.id ?? detail.tierId);
      setApproxSize(matched?.label ?? detail.sizeLabel);
      setSuccessResult(null);
      setSizeHighlighted(true);

      if (highlightTimer !== null) {
        window.clearTimeout(highlightTimer);
      }
      highlightTimer = window.setTimeout(() => {
        setSizeHighlighted(false);
      }, 1800);
    }

    window.addEventListener(BOOKING_SIZE_SELECT_EVENT, handleSizeSelect);
    return () => {
      window.removeEventListener(BOOKING_SIZE_SELECT_EVENT, handleSizeSelect);
      if (highlightTimer !== null) {
        window.clearTimeout(highlightTimer);
      }
    };
  }, [sizeOptions]);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    return () => {
      filesRef.current.forEach((f) => URL.revokeObjectURL(f.previewUrl));
    };
  }, []);

  const minDate = useMemo(() => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }, []);

  function handleFileChange(fileList: FileList | null) {
    if (!fileList) return;
    setErrorMsg(null);
    const incoming = Array.from(fileList);
    const combined = [...files];
    for (const file of incoming) {
      if (combined.length >= 5) {
        setErrorMsg(dict.booking.maxFilesError);
        break;
      }
      if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) {
        setErrorMsg(dict.booking.fileTypeError);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg(dict.booking.fileSizeError);
        continue;
      }
      combined.push({
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }
    setFiles(combined);
  }

  function removeFile(index: number) {
    setFiles((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, idx) => idx !== index);
    });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const effectivePreferredDate = anytimeDate
        ? BOOKING_ANYTIME_DATE
        : preferredDate;

      const formData = new FormData();
      formData.set("fullName", fullName);
      formData.set("phone", phone);
      formData.set("email", email);
      formData.set("desiredStyle", desiredStyle);
      formData.set("bodyZone", bodyZone);
      formData.set("approxSize", approxSize);
      formData.set("projectDescription", projectDescription);
      formData.set("preferredDate", effectivePreferredDate);

      for (const entry of files) {
        formData.append("referenceImages", entry.file);
      }

      const res = await fetch("/api/bookings", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || dict.booking.submitErrorFallback);
        return;
      }

      const target =
        typeof data.formSubmitTarget === "string" ? data.formSubmitTarget : "";
      const allowHost =
        typeof window !== "undefined" &&
        (!isLocalhostHostname(window.location.hostname) ||
          process.env.NEXT_PUBLIC_FORMSUBMIT_ALLOW_LOCALHOST === "true");

      if (target && allowHost) {
        const fsResult = await sendFormSubmitAjax(target, {
          Client: fullName,
          Telefon: phone,
          Email: email,
          Stil: desiredStyle || "Nespecificat",
          "Zonă corp": bodyZone,
          Dimensiune: approxSize,
          "Data preferată": effectivePreferredDate,
          "Descriere proiect": projectDescription,
          "Imagini referință":
            files.length > 0
              ? `${files.length} fișiere (vezi în /admin/programari)`
              : "Niciuna",
          Status: "În așteptarea confirmării (PENDING_REVIEW)",
          "Cod solicitare": String(data.id || ""),
          _replyto: email,
          _subject: desiredStyle
            ? `Solicitare nouă de programare (${desiredStyle}) — ${fullName}`
            : `Solicitare nouă de programare — ${fullName}`,
        });
        if (!fsResult.ok) {
          console.warn(
            "FormSubmit booking notification warning:",
            fsResult.message
          );
        }
      }

      setSuccessResult({
        id: data.id,
        message: data.message,
      });
      setFullName("");
      setPhone("");
      setEmail("");
      setBodyZone("");
      setSelectedSizeId("");
      setApproxSize("");
      setProjectDescription("");
      setPreferredDate("");
      setAnytimeDate(false);
      files.forEach((f) => URL.revokeObjectURL(f.previewUrl));
      setFiles([]);
    } catch {
      setErrorMsg(dict.booking.networkError);
    } finally {
      setSubmitting(false);
    }
  }

  if (successResult) {
    return (
      <div
        role="status"
        className="border border-metallic-600 bg-obsidian-850 p-8 sm:p-10"
      >
        <div className="flex items-start gap-4">
          <CheckCircle2 className="mt-1 h-7 w-7 shrink-0 text-metallic-200" />
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-metallic-400">
              {dict.booking.successStatusBadge}
            </p>
            <h3 className="mt-2 font-display text-2xl text-metallic-50">
              {dict.booking.successHeading}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-metallic-300">
              {successResult.message}
            </p>
            <p className="mt-3 text-xs text-metallic-400">
              {dict.booking.successCodeLabel}{" "}
              <span className="font-mono text-metallic-200">{successResult.id}</span>
            </p>
            <button
              type="button"
              onClick={() => setSuccessResult(null)}
              className="mt-6 border border-metallic-700 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-metallic-200 transition hover:border-metallic-400"
            >
              {dict.booking.sendAnotherCta}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="metallic-surface space-y-6 p-6 sm:p-10"
    >
      <div className="border-b border-metallic-800 pb-4">
        <p className="text-xs leading-relaxed text-metallic-400">
          {dict.booking.importantNoteLabel} {dict.booking.importantNoteBefore}{" "}
          <strong className="text-metallic-200">
            {dict.booking.importantNoteStrong}
          </strong>
          {dict.booking.importantNoteAfter}
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-3 border border-red-900/70 bg-red-950/40 px-4 py-3 text-sm text-red-200"
        >
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="booking-fullName"
            className="mb-2 block text-xs uppercase tracking-[0.18em] text-metallic-300"
          >
            {dict.booking.fullNameLabel}
          </label>
          <input
            id="booking-fullName"
            name="fullName"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={dict.booking.fullNamePlaceholder}
            className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 placeholder:text-metallic-400 focus:border-metallic-400 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="booking-phone"
            className="mb-2 block text-xs uppercase tracking-[0.18em] text-metallic-300"
          >
            {dict.booking.phoneLabel}
          </label>
          <input
            id="booking-phone"
            name="phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={dict.booking.phonePlaceholder}
            className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 placeholder:text-metallic-400 focus:border-metallic-400 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="booking-email"
            className="mb-2 block text-xs uppercase tracking-[0.18em] text-metallic-300"
          >
            {dict.booking.emailLabel}
          </label>
          <input
            id="booking-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={dict.booking.emailPlaceholder}
            className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 placeholder:text-metallic-400 focus:border-metallic-400 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="booking-style"
            className="mb-2 block text-xs uppercase tracking-[0.18em] text-metallic-300"
          >
            {dict.booking.styleLabel}
          </label>
          <select
            id="booking-style"
            name="desiredStyle"
            value={desiredStyle}
            onChange={(e) => setDesiredStyle(e.target.value)}
            className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 focus:border-metallic-400 focus:outline-none"
          >
            <option value="">{dict.booking.styleOptionalPlaceholder}</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="booking-bodyZone"
            className="mb-2 block text-xs uppercase tracking-[0.18em] text-metallic-300"
          >
            {dict.booking.bodyZoneLabel}
          </label>
          <input
            id="booking-bodyZone"
            name="bodyZone"
            type="text"
            required
            value={bodyZone}
            onChange={(e) => setBodyZone(e.target.value)}
            placeholder={dict.booking.bodyZonePlaceholder}
            className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 placeholder:text-metallic-400 focus:border-metallic-400 focus:outline-none"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label
              htmlFor="booking-preferredDate"
              className="block text-xs uppercase tracking-[0.18em] text-metallic-300"
            >
              {dict.booking.preferredDateLabel}
            </label>
            <label
              htmlFor="booking-preferredDate-anytime"
              className="inline-flex cursor-pointer items-center gap-2 text-xs uppercase tracking-[0.14em] text-metallic-200"
            >
              <input
                id="booking-preferredDate-anytime"
                type="checkbox"
                checked={anytimeDate}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setAnytimeDate(checked);
                  if (checked) {
                    setPreferredDate("");
                  }
                }}
                className="h-4 w-4 cursor-pointer accent-metallic-200"
              />
              <span>{dict.booking.preferredDateAnytimeLabel}</span>
            </label>
          </div>
          <input
            id="booking-preferredDate"
            name="preferredDate"
            type="date"
            required={!anytimeDate}
            disabled={anytimeDate}
            min={minDate}
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 focus:border-metallic-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="booking-approxSize"
            className="mb-2 block text-xs uppercase tracking-[0.18em] text-metallic-300"
          >
            {dict.booking.approxSizeLabel}
          </label>
          {sizeOptions.length > 0 && (
            <div
              role="group"
              aria-label={dict.booking.sizePresetsLabel}
              className="mb-3 flex flex-wrap gap-2"
            >
              {sizeOptions.map((opt) => {
                const isSelected = selectedSizeId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-size-option-id={opt.id}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedSizeId(opt.id);
                      setApproxSize(opt.label);
                    }}
                    className={
                      isSelected
                        ? "border border-metallic-200 bg-metallic-100 px-3 py-1.5 text-xs font-semibold text-obsidian-950 transition"
                        : "border border-metallic-800 bg-obsidian-950 px-3 py-1.5 text-xs text-metallic-200 transition hover:border-metallic-500 hover:text-metallic-50"
                    }
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}
          <input
            id="booking-approxSize"
            name="approxSize"
            type="text"
            required
            value={approxSize}
            onChange={(e) => {
              const nextValue = e.target.value;
              setApproxSize(nextValue);
              const matched = sizeOptions.find((o) => o.label === nextValue);
              setSelectedSizeId(matched?.id ?? "");
            }}
            placeholder={dict.booking.approxSizePlaceholder}
            className={`w-full border bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 placeholder:text-metallic-400 focus:border-metallic-400 focus:outline-none ${
              sizeHighlighted
                ? "border-metallic-200 ring-1 ring-metallic-300/60"
                : "border-metallic-800"
            }`}
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="booking-description"
            className="mb-2 block text-xs uppercase tracking-[0.18em] text-metallic-300"
          >
            {dict.booking.descriptionLabel}
          </label>
          <textarea
            id="booking-description"
            name="projectDescription"
            required
            rows={4}
            value={projectDescription}
            onChange={(e) => setProjectDescription(e.target.value)}
            placeholder={dict.booking.descriptionPlaceholder}
            className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 placeholder:text-metallic-400 focus:border-metallic-400 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <span
            id="booking-references-label"
            className="mb-2 block text-xs uppercase tracking-[0.18em] text-metallic-300"
          >
            {dict.booking.referencesLabel}
          </span>
          <label
            htmlFor="booking-references"
            className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-metallic-700 bg-obsidian-950/70 px-6 py-7 text-center transition focus-within:border-metallic-300 focus-within:ring-1 focus-within:ring-metallic-300 hover:border-metallic-400"
          >
            <ImagePlus className="h-6 w-6 text-metallic-400" />
            <span className="mt-2 text-sm text-metallic-300">
              {dict.booking.referencesDropTitle}
            </span>
            <span className="mt-1 text-xs text-metallic-400">
              {dict.booking.referencesDropSub}
            </span>
            <input
              id="booking-references"
              aria-labelledby="booking-references-label"
              name="referenceImages"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              onChange={(e) => handleFileChange(e.target.files)}
              className="sr-only"
            />
          </label>

          {files.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {files.map((item, idx) => (
                <div
                  key={`${item.file.name}-${idx}`}
                  className="group relative border border-metallic-800 bg-obsidian-950 p-1.5"
                >
                  <img
                    src={item.previewUrl}
                    alt={`${dict.booking.referenceAltPrefix} ${idx + 1}`}
                    className="h-24 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    aria-label={`${dict.booking.removeFilePrefix} ${item.file.name}`}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center bg-obsidian-950/90 text-metallic-200 transition hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 border border-metallic-300 bg-metallic-50 px-8 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-obsidian-950 transition hover:bg-metallic-200 disabled:opacity-60 sm:w-auto"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? dict.booking.submittingCta : dict.booking.submitCta}
        </button>
      </div>
    </form>
  );
}
