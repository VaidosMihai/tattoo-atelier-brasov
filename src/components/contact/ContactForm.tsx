"use client";

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useState } from "react";

export function ContactForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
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
        setErrorMsg(data.error || "Nu am putut trimite mesajul.");
        return;
      }
      setSentMsg(data.message);
      setFullName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } catch {
      setErrorMsg("Eroare de conexiune. Te rugăm să încerci din nou.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="metallic-surface space-y-5 p-6 sm:p-8">
      <h3 className="font-display text-xl text-metallic-50">
        Trimite un mesaj direct
      </h3>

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
            Nume *
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Numele tău"
            className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 placeholder:text-metallic-400 focus:border-metallic-400 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-metallic-400"
          >
            E-mail *
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="adresa@exemplu.ro"
            className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 placeholder:text-metallic-400 focus:border-metallic-400 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="contact-phone"
            className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-metallic-400"
          >
            Telefon (opțional)
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+40 7XX XXX XXX"
            className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 placeholder:text-metallic-400 focus:border-metallic-400 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="contact-subject"
            className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-metallic-400"
          >
            Subiect (opțional)
          </label>
          <input
            id="contact-subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Consultație / Întrebare"
            className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 placeholder:text-metallic-400 focus:border-metallic-400 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-metallic-400"
        >
          Mesaj *
        </label>
        <textarea
          id="contact-message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Scrie mesajul tău aici..."
          className="w-full border border-metallic-800 bg-obsidian-950 px-4 py-3 text-sm text-metallic-100 placeholder:text-metallic-400 focus:border-metallic-400 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 border border-metallic-400 bg-obsidian-900 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-metallic-100 transition hover:border-metallic-200 hover:bg-metallic-50 hover:text-obsidian-950 disabled:opacity-60"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {submitting ? "Se trimite..." : "TRIMITE MESAJUL"}
      </button>
    </form>
  );
}
