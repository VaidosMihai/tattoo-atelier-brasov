"use client";

import type { SiteSettings } from "@prisma/client";
import { Check, Loader2 } from "lucide-react";
import { useId, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { ImageUploadField } from "./ImageUploadField";
import { TranslateButton } from "./TranslateButton";

export function ContentManagerClient({
  initialSettings,
}: {
  initialSettings: SiteSettings;
}) {
  const [form, setForm] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErrorMsg(null);
    setSaving(true);
    try {
      const res = await apiRequest<{
        settings: SiteSettings;
        autoTranslatedCount?: number;
      }>(
        "/api/admin/settings",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      setForm(res.data.settings);
      const extra =
        res.data.autoTranslatedCount && res.data.autoTranslatedCount > 0
          ? ` (${res.data.autoTranslatedCount} câmpuri EN traduse automat.)`
          : "";
      setMsg(`Conținutul, imaginile și datele de contact au fost salvate.${extra}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-metallic-50">
            Conținut, Identitate & Contact
          </h1>
          <p className="mt-1 text-sm text-metallic-400">
            Actualizează numele artistului, logo-ul, fotografiile principale,
            textele de prezentare, telefonul și rețelele sociale. Dacă lași
            câmpurile EN goale la salvare, sistemul le traduce automat din
            română (când serviciul AI/DeepL este activ).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <TranslateButton
            fields={{
              artistNameEn: form.artistName,
              studioNameEn: form.studioName,
              heroTaglineEn: form.heroTagline,
              heroSubtitleEn: form.heroSubtitle,
              aboutShortTitleEn: form.aboutShortTitle,
              aboutShortTextEn: form.aboutShortText,
              aboutPassionTextEn: form.aboutPassionText,
              aboutStylesSummaryEn: form.aboutStylesSummary,
              aboutLongBioEn: form.aboutLongBio,
              aboutExperienceEn: form.aboutExperience,
              aboutTechniquesEn: form.aboutTechniques,
              aboutPhilosophyEn: form.aboutPhilosophy,
              aboutWorkflowEn: form.aboutWorkflow,
              pricingDisclaimerEn: form.pricingDisclaimer,
              addressNoteEn: form.addressNote,
            }}
            onTranslated={(translations) =>
              setForm((prev) => ({ ...prev, ...translations }))
            }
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
            disabled={saving}
            className="inline-flex items-center gap-2 border border-metallic-200 bg-metallic-50 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4" />
            )}
            Salvează Tot
          </button>
        </div>
      </div>

      {msg && (
        <p role="status" className="border border-metallic-700 bg-obsidian-900 px-4 py-3 text-xs text-metallic-200">
          {msg}
        </p>
      )}
      {errorMsg && (
        <p role="alert" className="border border-red-900 bg-red-950/40 px-4 py-3 text-xs text-red-200">
          {errorMsg}
        </p>
      )}

      <section className="metallic-surface space-y-5 p-6">
        <h2 className="font-display text-xl text-metallic-50">
          Identitate & Contact
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Nume Artist (RO)"
            value={form.artistName}
            onChange={(v) => setForm({ ...form, artistName: v })}
          />
          <Field
            label="Artist Name (EN)"
            value={form.artistNameEn}
            onChange={(v) => setForm({ ...form, artistNameEn: v })}
          />
          <Field
            label="Nume Studio (RO)"
            value={form.studioName}
            onChange={(v) => setForm({ ...form, studioName: v })}
          />
          <Field
            label="Studio Name (EN)"
            value={form.studioNameEn}
            onChange={(v) => setForm({ ...form, studioNameEn: v })}
          />
          <Field
            label="Text Logo"
            value={form.logoText}
            onChange={(v) => setForm({ ...form, logoText: v })}
          />
          <Field
            label="Oraș"
            value={form.city}
            onChange={(v) => setForm({ ...form, city: v })}
          />
          <Field
            label="Număr de telefon"
            value={form.phone}
            onChange={(v) => setForm({ ...form, phone: v })}
          />
          <Field
            label="Adresă de e-mail"
            value={form.email}
            onChange={(v) => setForm({ ...form, email: v })}
          />
          <Field
            label="Link Instagram"
            value={form.instagramUrl}
            onChange={(v) => setForm({ ...form, instagramUrl: v })}
          />
          <Field
            label="Link TikTok"
            value={form.tiktokUrl}
            onChange={(v) => setForm({ ...form, tiktokUrl: v })}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Adresă / Zonă studio (RO - opțional)"
            value={form.addressNote}
            onChange={(v) => setForm({ ...form, addressNote: v })}
          />
          <Field
            label="Address / Studio Area (EN - optional)"
            value={form.addressNoteEn}
            onChange={(v) => setForm({ ...form, addressNoteEn: v })}
          />
        </div>
        <ImageUploadField
          label="Logo imagine (opțional)"
          value={form.logoUrl}
          onChange={(v) => setForm({ ...form, logoUrl: v })}
        />
      </section>

      <section className="metallic-surface space-y-5 p-6">
        <h2 className="font-display text-xl text-metallic-50">Hero Section</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Slogan principal (RO)"
            value={form.heroTagline}
            onChange={(v) => setForm({ ...form, heroTagline: v })}
          />
          <Field
            label="Main Tagline (EN)"
            value={form.heroTaglineEn}
            onChange={(v) => setForm({ ...form, heroTaglineEn: v })}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextAreaField
            label="Subtitlu prezentare (RO)"
            value={form.heroSubtitle}
            onChange={(v) => setForm({ ...form, heroSubtitle: v })}
          />
          <TextAreaField
            label="Hero Subtitle (EN)"
            value={form.heroSubtitleEn}
            onChange={(v) => setForm({ ...form, heroSubtitleEn: v })}
          />
        </div>
        <ImageUploadField
          label="Imagine fundal Hero"
          value={form.heroBackgroundUrl}
          onChange={(v) => setForm({ ...form, heroBackgroundUrl: v })}
        />
      </section>

      <section className="metallic-surface space-y-5 p-6">
        <h2 className="font-display text-xl text-metallic-50">Despre Mine (RO / EN)</h2>
        <ImageUploadField
          label="Fotografie artist"
          value={form.artistPortraitUrl}
          onChange={(v) => setForm({ ...form, artistPortraitUrl: v })}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Titlu secțiune Despre Mine (RO)"
            value={form.aboutShortTitle}
            onChange={(v) => setForm({ ...form, aboutShortTitle: v })}
          />
          <Field
            label="About Section Title (EN)"
            value={form.aboutShortTitleEn}
            onChange={(v) => setForm({ ...form, aboutShortTitleEn: v })}
          />
          <TextAreaField
            label="Text scurt experiență (RO)"
            value={form.aboutShortText}
            onChange={(v) => setForm({ ...form, aboutShortText: v })}
          />
          <TextAreaField
            label="Short Experience Text (EN)"
            value={form.aboutShortTextEn}
            onChange={(v) => setForm({ ...form, aboutShortTextEn: v })}
          />
          <TextAreaField
            label="Text pasiune pentru artă (RO)"
            value={form.aboutPassionText}
            onChange={(v) => setForm({ ...form, aboutPassionText: v })}
          />
          <TextAreaField
            label="Passion Text (EN)"
            value={form.aboutPassionTextEn}
            onChange={(v) => setForm({ ...form, aboutPassionTextEn: v })}
          />
          <Field
            label="Rezumat stiluri (RO)"
            value={form.aboutStylesSummary}
            onChange={(v) => setForm({ ...form, aboutStylesSummary: v })}
          />
          <Field
            label="Styles Summary (EN)"
            value={form.aboutStylesSummaryEn}
            onChange={(v) => setForm({ ...form, aboutStylesSummaryEn: v })}
          />
          <TextAreaField
            label="Biografie detaliată (RO)"
            rows={4}
            value={form.aboutLongBio}
            onChange={(v) => setForm({ ...form, aboutLongBio: v })}
          />
          <TextAreaField
            label="Detailed Biography (EN)"
            rows={4}
            value={form.aboutLongBioEn}
            onChange={(v) => setForm({ ...form, aboutLongBioEn: v })}
          />
          <TextAreaField
            label="Experiență (RO)"
            value={form.aboutExperience}
            onChange={(v) => setForm({ ...form, aboutExperience: v })}
          />
          <TextAreaField
            label="Experience (EN)"
            value={form.aboutExperienceEn}
            onChange={(v) => setForm({ ...form, aboutExperienceEn: v })}
          />
          <TextAreaField
            label="Tehnici utilizate (RO)"
            value={form.aboutTechniques}
            onChange={(v) => setForm({ ...form, aboutTechniques: v })}
          />
          <TextAreaField
            label="Techniques Used (EN)"
            value={form.aboutTechniquesEn}
            onChange={(v) => setForm({ ...form, aboutTechniquesEn: v })}
          />
          <TextAreaField
            label="Filosofia artistică (RO)"
            value={form.aboutPhilosophy}
            onChange={(v) => setForm({ ...form, aboutPhilosophy: v })}
          />
          <TextAreaField
            label="Artistic Philosophy (EN)"
            value={form.aboutPhilosophyEn}
            onChange={(v) => setForm({ ...form, aboutPhilosophyEn: v })}
          />
          <TextAreaField
            label="Modul de lucru (RO)"
            value={form.aboutWorkflow}
            onChange={(v) => setForm({ ...form, aboutWorkflow: v })}
          />
          <TextAreaField
            label="Workflow (EN)"
            value={form.aboutWorkflowEn}
            onChange={(v) => setForm({ ...form, aboutWorkflowEn: v })}
          />
          <TextAreaField
            label="Mențiune calcul preț final (RO)"
            value={form.pricingDisclaimer}
            onChange={(v) => setForm({ ...form, pricingDisclaimer: v })}
          />
          <TextAreaField
            label="Pricing Disclaimer (EN)"
            value={form.pricingDisclaimerEn}
            onChange={(v) => setForm({ ...form, pricingDisclaimerEn: v })}
          />
        </div>
      </section>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs uppercase tracking-wider text-metallic-300"
      >
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  const id = useId();
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs uppercase tracking-wider text-metallic-300"
      >
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
      />
    </div>
  );
}
