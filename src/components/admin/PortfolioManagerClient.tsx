"use client";

import type { StyleCategory, TattooWork } from "@prisma/client";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { ImageUploadField } from "./ImageUploadField";
import { TranslateButton } from "./TranslateButton";

interface WorkWithCategory extends TattooWork {
  category: { id: string; name: string; slug: string };
}

export function PortfolioManagerClient({
  initialWorks,
  categories,
}: {
  initialWorks: WorkWithCategory[];
  categories: StyleCategory[];
}) {
  const [works, setWorks] = useState(initialWorks);
  const [title, setTitle] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [bodyZone, setBodyZone] = useState("");
  const [bodyZoneEn, setBodyZoneEn] = useState("");
  const [sessionDuration, setSessionDuration] = useState("");
  const [sessionDurationEn, setSessionDurationEn] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErrorMsg(null);
    setSaving(true);
    try {
      const res = await apiRequest<{
        work: WorkWithCategory;
        autoTranslatedCount?: number;
      }>(
        "/api/admin/portfolio",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            titleEn,
            categoryId,
            imageUrl,
            description,
            descriptionEn,
            bodyZone,
            bodyZoneEn,
            sessionDuration,
            sessionDurationEn,
            featured: false,
            isDemoPlaceholder: false,
            sortOrder: 0,
          }),
        }
      );
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      setWorks((prev) => [res.data.work, ...prev]);
      setTitle("");
      setTitleEn("");
      setImageUrl("");
      setDescription("");
      setDescriptionEn("");
      setBodyZone("");
      setBodyZoneEn("");
      setSessionDuration("");
      setSessionDurationEn("");
      const extra =
        res.data.autoTranslatedCount && res.data.autoTranslatedCount > 0
          ? ` (${res.data.autoTranslatedCount} câmpuri EN traduse automat.)`
          : "";
      setMsg(`Lucrarea a fost adăugată în portofoliu.${extra}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(work: WorkWithCategory) {
    if (!window.confirm(`Ștergi lucrarea „${work.title}”?`)) return;
    setErrorMsg(null);
    const res = await apiRequest<{ ok: boolean }>(
      `/api/admin/portfolio/${work.id}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setWorks((prev) => prev.filter((w) => w.id !== work.id));
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-metallic-50">
          Gestionare Portofoliu
        </h1>
        <p className="mt-1 text-sm text-metallic-400">
          Adaugă fotografii noi sau șterge lucrări demonstrative din galerie.
          Dacă lași câmpurile EN goale la salvare, sistemul le traduce automat
          din română (când serviciul AI/DeepL este activ).
        </p>
      </div>

      <form onSubmit={handleCreate} className="metallic-surface space-y-5 p-6">
        <h2 className="font-display text-xl text-metallic-50">
          Adaugă o lucrare nouă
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="work-title"
              className="mb-1.5 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Titlu lucrare *
            </label>
            <input
              id="work-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Portret Black & Grey pe antebraț"
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            />
          </div>

          <div>
            <label
              htmlFor="work-title-en"
              className="mb-1.5 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Work Title (EN - opțional)
            </label>
            <input
              id="work-title-en"
              type="text"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              placeholder="e.g. Black & Grey Forearm Portrait"
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            />
          </div>

          <div>
            <label
              htmlFor="work-category"
              className="mb-1.5 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Categorie stil *
            </label>
            <select
              id="work-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="work-zone"
              className="mb-1.5 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Zonă corp
            </label>
            <input
              id="work-zone"
              type="text"
              value={bodyZone}
              onChange={(e) => setBodyZone(e.target.value)}
              placeholder="Antebraț"
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            />
          </div>

          <div>
            <label
              htmlFor="work-zone-en"
              className="mb-1.5 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Body Zone (EN - opțional)
            </label>
            <input
              id="work-zone-en"
              type="text"
              value={bodyZoneEn}
              onChange={(e) => setBodyZoneEn(e.target.value)}
              placeholder="Forearm"
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            />
          </div>

          <div>
            <label
              htmlFor="work-duration"
              className="mb-1.5 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Durată sesiune (RO)
            </label>
            <input
              id="work-duration"
              type="text"
              value={sessionDuration}
              onChange={(e) => setSessionDuration(e.target.value)}
              placeholder="4 ore"
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            />
          </div>

          <div>
            <label
              htmlFor="work-duration-en"
              className="mb-1.5 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Session Duration (EN - opțional)
            </label>
            <input
              id="work-duration-en"
              type="text"
              value={sessionDurationEn}
              onChange={(e) => setSessionDurationEn(e.target.value)}
              placeholder="4 hours"
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            />
          </div>
        </div>

        <ImageUploadField
          label="Fotografie tatuaj *"
          value={imageUrl}
          onChange={setImageUrl}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="work-desc"
              className="mb-1.5 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Descriere (RO - opțional)
            </label>
            <textarea
              id="work-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            />
          </div>
          <div>
            <label
              htmlFor="work-desc-en"
              className="mb-1.5 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Description (EN - opțional)
            </label>
            <textarea
              id="work-desc-en"
              rows={2}
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <TranslateButton
            fields={{
              titleEn: title,
              descriptionEn: description,
              bodyZoneEn: bodyZone,
              sessionDurationEn: sessionDuration,
            }}
            onTranslated={(t) => {
              if (t.titleEn) setTitleEn(t.titleEn);
              if (t.descriptionEn) setDescriptionEn(t.descriptionEn);
              if (t.bodyZoneEn) setBodyZoneEn(t.bodyZoneEn);
              if (t.sessionDurationEn) setSessionDurationEn(t.sessionDurationEn);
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
            disabled={saving}
            className="inline-flex items-center gap-2 border border-metallic-300 bg-metallic-50 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950 hover:bg-metallic-200 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {saving ? "Se adaugă..." : "Adaugă în Portofoliu"}
          </button>
        </div>
      </form>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {works.map((work) => (
          <article
            key={work.id}
            className="metallic-surface flex flex-col justify-between overflow-hidden"
          >
            <div>
              <div className="aspect-[4/3] bg-obsidian-950">
                <img
                  src={work.imageUrl}
                  alt={work.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4">
                <p className="text-[10px] uppercase tracking-widest text-metallic-400">
                  {work.category.name}
                  {work.isDemoPlaceholder ? " • Demo" : ""}
                </p>
                <h3 className="mt-1 font-display text-base text-metallic-50">
                  {work.title}
                </h3>
              </div>
            </div>

            <div className="border-t border-metallic-800 p-3 text-right">
              <button
                type="button"
                onClick={() => handleDelete(work)}
                aria-label={`Șterge lucrarea ${work.title}`}
                className="inline-flex items-center gap-1.5 border border-metallic-800 px-3 py-1.5 text-xs text-red-300 transition hover:border-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Șterge
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
