"use client";

import type { StyleCategory, TattooWork } from "@prisma/client";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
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
  const [activeCategoryFilter, setActiveCategoryFilter] =
    useState<string>("ALL");
  const [editingId, setEditingId] = useState<string | null>(null);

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
  const [sortOrder, setSortOrder] = useState(0);
  const [featured, setFeatured] = useState(false);
  const [isDemoPlaceholder, setIsDemoPlaceholder] = useState(false);

  const [saving, setSaving] = useState(false);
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
    setSaving(true);
    try {
      const res = await apiRequest<{
        work: WorkWithCategory;
        autoTranslatedCount?: number;
      }>("/api/admin/portfolio", {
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
          featured,
          isDemoPlaceholder,
          sortOrder,
        }),
      });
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
      setSortOrder(0);
      setFeatured(false);
      setIsDemoPlaceholder(false);
      const extra =
        res.data.autoTranslatedCount && res.data.autoTranslatedCount > 0
          ? ` (${res.data.autoTranslatedCount} câmpuri EN traduse automat.)`
          : "";
      setMsg(`Lucrarea a fost adăugată în portofoliu.${extra}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdate(work: WorkWithCategory) {
    setMsg(null);
    setErrorMsg(null);
    const res = await apiRequest<{
      work: WorkWithCategory;
      autoTranslatedCount?: number;
    }>(`/api/admin/portfolio/${work.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: work.title,
        titleEn: work.titleEn,
        categoryId: work.categoryId,
        imageUrl: work.imageUrl,
        description: work.description,
        descriptionEn: work.descriptionEn,
        bodyZone: work.bodyZone,
        bodyZoneEn: work.bodyZoneEn,
        sessionDuration: work.sessionDuration,
        sessionDurationEn: work.sessionDurationEn,
        featured: work.featured,
        isDemoPlaceholder: work.isDemoPlaceholder,
        sortOrder: work.sortOrder,
      }),
    });
    if (!res.ok) {
      setErrorMsg(res.error);
      return false;
    }
    setWorks((prev) =>
      prev.map((w) => (w.id === work.id ? res.data.work : w))
    );
    setEditingId(null);
    const extra =
      res.data.autoTranslatedCount && res.data.autoTranslatedCount > 0
        ? ` (${res.data.autoTranslatedCount} câmpuri EN traduse automat.)`
        : "";
    setMsg(`Lucrarea „${res.data.work.title}” a fost actualizată.${extra}`);
    return true;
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
    if (editingId === work.id) setEditingId(null);
    setWorks((prev) => prev.filter((w) => w.id !== work.id));
  }

  const visibleWorks =
    activeCategoryFilter === "ALL"
      ? works
      : works.filter((w) => w.categoryId === activeCategoryFilter);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-metallic-50">
          Gestionare Portofoliu
        </h1>
        <p className="mt-1 text-sm text-metallic-400">
          Adaugă fotografii noi, editează imaginile și textele postărilor
          existente sau șterge lucrări din galerie. Dacă lași câmpurile EN
          goale la salvare, sistemul le traduce automat din română (când
          serviciul AI/DeepL este activ).
        </p>
      </div>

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

      <form onSubmit={handleCreate} className="metallic-surface space-y-5 p-6">
        <h2 className="font-display text-xl text-metallic-50">
          Adaugă o lucrare nouă
        </h2>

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
              htmlFor="work-order"
              className="mb-1.5 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Ordine afișare
            </label>
            <input
              id="work-order"
              type="number"
              min={0}
              max={1000}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            />
          </div>

          <div>
            <label
              htmlFor="work-zone"
              className="mb-1.5 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Zonă corp (RO)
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

        <div className="flex flex-wrap gap-6 text-xs text-metallic-300">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            Lucrare evidențiată (Featured)
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={isDemoPlaceholder}
              onChange={(e) => setIsDemoPlaceholder(e.target.checked)}
            />
            Marchează ca exemplu demonstrativ
          </label>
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
            onStatus={reportStatus}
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

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl text-metallic-50">
            Postări existente ({visibleWorks.length})
          </h2>

          <div
            role="group"
            aria-label="Filtrează portofoliul după categorie"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              onClick={() => setActiveCategoryFilter("ALL")}
              className={`border px-3 py-1.5 text-[11px] uppercase tracking-wider transition ${
                activeCategoryFilter === "ALL"
                  ? "border-metallic-300 bg-metallic-50 font-semibold text-obsidian-950"
                  : "border-metallic-800 bg-obsidian-900 text-metallic-300 hover:border-metallic-500"
              }`}
            >
              Toate ({works.length})
            </button>
            {categories.map((cat) => {
              const count = works.filter((w) => w.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategoryFilter(cat.id)}
                  className={`border px-3 py-1.5 text-[11px] uppercase tracking-wider transition ${
                    activeCategoryFilter === cat.id
                      ? "border-metallic-300 bg-metallic-50 font-semibold text-obsidian-950"
                      : "border-metallic-800 bg-obsidian-900 text-metallic-300 hover:border-metallic-500"
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleWorks.map((work) => (
            <WorkEditorCard
              key={work.id}
              work={work}
              categories={categories}
              isEditing={editingId === work.id}
              onStartEdit={() => setEditingId(work.id)}
              onCancelEdit={() => setEditingId(null)}
              onSave={handleUpdate}
              onDelete={handleDelete}
              onStatus={reportStatus}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function WorkEditorCard({
  work,
  categories,
  isEditing,
  onStartEdit,
  onCancelEdit,
  onSave,
  onDelete,
  onStatus,
}: {
  work: WorkWithCategory;
  categories: StyleCategory[];
  isEditing: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSave: (w: WorkWithCategory) => Promise<boolean>;
  onDelete: (w: WorkWithCategory) => Promise<void>;
  onStatus: (message: string, isError?: boolean) => void;
}) {
  const [draft, setDraft] = useState(work);
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    setDraft(work);
  }, [work]);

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
      <article className="metallic-surface space-y-5 p-6 sm:col-span-2 lg:col-span-3">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-metallic-800 pb-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-metallic-400">
              Editare postare portofoliu
            </p>
            <h3 className="mt-1 font-display text-xl text-metallic-50">
              {work.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => {
              setDraft(work);
              onCancelEdit();
            }}
            className="inline-flex items-center gap-1.5 border border-metallic-700 px-3 py-1.5 text-xs text-metallic-300 hover:border-metallic-400"
          >
            <X className="h-3.5 w-3.5" />
            Anulează
          </button>
        </div>

        <ImageUploadField
          label="Fotografie lucrare *"
          value={draft.imageUrl}
          onChange={(v) => setDraft((prev) => ({ ...prev, imageUrl: v }))}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Titlu lucrare (RO) *
            </label>
            <input
              type="text"
              aria-label={`Editare titlu RO ${work.title}`}
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Work Title (EN)
            </label>
            <input
              type="text"
              aria-label={`Editare titlu EN ${work.title}`}
              value={draft.titleEn}
              onChange={(e) => setDraft({ ...draft, titleEn: e.target.value })}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Categorie stil *
            </label>
            <select
              aria-label={`Editare categorie ${work.title}`}
              value={draft.categoryId}
              onChange={(e) =>
                setDraft({ ...draft, categoryId: e.target.value })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Ordine afișare
            </label>
            <input
              type="number"
              min={0}
              max={1000}
              aria-label={`Editare ordine ${work.title}`}
              value={draft.sortOrder}
              onChange={(e) =>
                setDraft({ ...draft, sortOrder: Number(e.target.value) || 0 })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Zonă corp (RO)
            </label>
            <input
              type="text"
              aria-label={`Editare zonă corp RO ${work.title}`}
              value={draft.bodyZone}
              onChange={(e) => setDraft({ ...draft, bodyZone: e.target.value })}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Body Zone (EN)
            </label>
            <input
              type="text"
              aria-label={`Editare zonă corp EN ${work.title}`}
              value={draft.bodyZoneEn}
              onChange={(e) =>
                setDraft({ ...draft, bodyZoneEn: e.target.value })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Durată sesiune (RO)
            </label>
            <input
              type="text"
              aria-label={`Editare durată RO ${work.title}`}
              value={draft.sessionDuration}
              onChange={(e) =>
                setDraft({ ...draft, sessionDuration: e.target.value })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Session Duration (EN)
            </label>
            <input
              type="text"
              aria-label={`Editare durată EN ${work.title}`}
              value={draft.sessionDurationEn}
              onChange={(e) =>
                setDraft({ ...draft, sessionDurationEn: e.target.value })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Descriere (RO)
            </label>
            <textarea
              rows={3}
              aria-label={`Editare descriere RO ${work.title}`}
              value={draft.description}
              onChange={(e) =>
                setDraft({ ...draft, description: e.target.value })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Description (EN)
            </label>
            <textarea
              rows={3}
              aria-label={`Editare descriere EN ${work.title}`}
              value={draft.descriptionEn}
              onChange={(e) =>
                setDraft({ ...draft, descriptionEn: e.target.value })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-xs text-metallic-300">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.featured}
              onChange={(e) =>
                setDraft({ ...draft, featured: e.target.checked })
              }
            />
            Evidențiată (Featured)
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
            onClick={() => onDelete(work)}
            className="inline-flex items-center gap-1.5 border border-metallic-800 px-3 py-2 text-xs text-red-300 hover:border-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Șterge lucrarea
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <TranslateButton
              size="sm"
              fields={{
                titleEn: draft.title,
                descriptionEn: draft.description,
                bodyZoneEn: draft.bodyZone,
                sessionDurationEn: draft.sessionDuration,
              }}
              onTranslated={(t) => setDraft((prev) => ({ ...prev, ...t }))}
              onStatus={onStatus}
            />
            <button
              type="button"
              disabled={savingEdit}
              onClick={submitEdit}
              className="inline-flex items-center gap-1.5 border border-metallic-300 bg-metallic-50 px-5 py-2 text-xs font-semibold uppercase tracking-widest text-obsidian-950 hover:bg-metallic-200 disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" />
              {savingEdit ? "Se salvează..." : "Salvează Modificările"}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="metallic-surface flex flex-col justify-between overflow-hidden">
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
            {work.featured ? " • Featured" : ""}
            {work.isDemoPlaceholder ? " • Demo" : ""}
          </p>
          <h3 className="mt-1 font-display text-base text-metallic-50">
            {work.title}
          </h3>
          {work.bodyZone && (
            <p className="mt-1 text-xs text-metallic-400">
              {work.bodyZone}
              {work.sessionDuration ? ` • ${work.sessionDuration}` : ""}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-metallic-800 p-3">
        <button
          type="button"
          onClick={onStartEdit}
          aria-label={`Editează lucrarea ${work.title}`}
          className="inline-flex items-center gap-1.5 border border-metallic-700 bg-obsidian-950 px-3 py-1.5 text-xs text-metallic-200 transition hover:border-metallic-400 hover:text-metallic-50"
        >
          <Pencil className="h-3.5 w-3.5" />
          Editează
        </button>

        <button
          type="button"
          onClick={() => onDelete(work)}
          aria-label={`Șterge lucrarea ${work.title}`}
          className="inline-flex items-center gap-1.5 border border-metallic-800 px-3 py-1.5 text-xs text-red-300 transition hover:border-red-700"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Șterge
        </button>
      </div>
    </article>
  );
}
