"use client";

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useState } from "react";
import { isLocalhostHostname, sendFormSubmitAjax } from "@/lib/formsubmit";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export function ContactForm({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [honey, setHoney] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sentMsg, setSentMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSentMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || dict.contact.errorFallback);
        return;
      }

      const target =
        typeof data.formSubmitTarget === "string" ? data.formSubmitTarget : "";
      const allowHost =
        typeof window !== "undefined" &&
        (!isLocalhostHostname(window.location.hostname) ||
          process.env.NEXT_PUBLIC_FORMSUBMIT_ALLOW_LOCALHOST === "true");

      if (target && allowHost && honey.trim().length === 0) {
        const fsResult = await sendFormSubmitAjax(target, {
          Nume: fullName,
          Email: email,
          Telefon: phone || "-",
          Subiect: subject || "-",
          Mesaj: message,
          "ID Mesaj": String(data.id || ""),
          _replyto: email,
          _subject: `Mesaj nou de contact (${data.studioName || "Bobiink"}): ${subject || fullName}`,
        });
        if (!fsResult.ok) {
          console.warn(
            "FormSubmit contact delivery warning:",
            fsResult.message
          );
        }
      }

      setSentMsg(data.message);
      setFullName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
      setHoney("");
    } catch {
      setErrorMsg(dict.contact.networkError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="metallic-surface space-y-5 p-6 sm:p-8">
      <h3 className="font-display text-xl text-metallic-50">
        {dict.contact.formHeading}
      </h3>
      <input
        type="text"
        name="_honey"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={honey}
        onChange={(e) => setHoney(e.target.value)}
        className="hidden"
      />

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-3 border border-red-900/70 bg-red-950/40 px-4 py-3 text-sm text-red-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {sentMsg && (
        <div
          role="status"
          className="flex items-center gap-3 border border-metallic-600 bg-obsidian-900 px-4 py-3 text-sm text-metallic-100"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-metallic-200" />
          <span>{sentMsg}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-metallic-400"
          >
            {dict.contact.nameLabel}
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={dict.contact.namePlaceholder}
            className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 placeholder:text-metallic-400 focus:border-metallic-400 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-metallic-400"
          >
            {dict.contact.formEmailLabel}
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={dict.contact.formEmailPlaceholder}
            className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 placeholder:text-metallic-400 focus:border-metallic-400 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="contact-phone"
            className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-metallic-400"
          >
            {dict.contact.formPhoneLabel}
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={dict.contact.formPhonePlaceholder}
            className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 placeholder:text-metallic-400 focus:border-metallic-400 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="contact-subject"
            className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-metallic-400"
          >
            {dict.contact.subjectLabel}
          </label>
          <input
            id="contact-subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={dict.contact.subjectPlaceholder}
            className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 placeholder:text-metallic-400 focus:border-metallic-400 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-metallic-400"
        >
          {dict.contact.messageLabel}
        </label>
        <textarea
          id="contact-message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={dict.contact.messagePlaceholder}
          className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 placeholder:text-metallic-400 focus:border-metallic-400 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 border border-metallic-400 bg-obsidian-900 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-metallic-100 transition hover:border-metallic-200 hover:bg-metallic-50 hover:text-obsidian-950 disabled:opacity-60"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {submitting ? dict.contact.submittingCta : dict.contact.submitCta}
      </button>
    </form>
  );
}
