"use client";

import type { StyleCategory } from "@prisma/client";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { ImageUploadField } from "./ImageUploadField";
import { TranslateButton } from "./TranslateButton";

interface CategoryRow extends StyleCategory {
  _count: { works: number };
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function CategoriesManagerClient({
  initialCategories,
}: {
  initialCategories: CategoryRow[];
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [coverImageUrl, setCoverImageUrl] = useState(
    "/images/demo/cat-custom-designs.jpg"
  );
  const [shortDescription, setShortDescription] = useState("");
  const [shortDescriptionEn, setShortDescriptionEn] = useState("");
  const [techniquesDescription, setTechniquesDescription] = useState("");
  const [techniquesDescriptionEn, setTechniquesDescriptionEn] = useState("");
  const [processDescription, setProcessDescription] = useState("");
  const [processDescriptionEn, setProcessDescriptionEn] = useState("");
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
      const cleanSlug = slugify(slug || name);
      const res = await apiRequest<{
        category: StyleCategory;
        autoTranslatedCount?: number;
      }>("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          nameEn,
          slug: cleanSlug,
          coverImageUrl,
          shortDescription,
          shortDescriptionEn,
          techniquesDescription,
          techniquesDescriptionEn,
          processDescription,
          processDescriptionEn,
          sortOrder: categories.length + 1,
          isActive: true,
          isDemoPlaceholder: false,
        }),
      });
      if (!res.ok) {
        setErrorMsg(res.error);
        return;
      }
      setCategories((prev) => [
        ...prev,
        { ...res.data.category, _count: { works: 0 } },
      ]);
      setName("");
      setNameEn("");
      setSlug("");
      setSlugTouched(false);
      setShortDescription("");
      setShortDescriptionEn("");
      setTechniquesDescription("");
      setTechniquesDescriptionEn("");
      setProcessDescription("");
      setProcessDescriptionEn("");
      const extra =
        res.data.autoTranslatedCount && res.data.autoTranslatedCount > 0
          ? ` (${res.data.autoTranslatedCount} câmpuri EN traduse automat.)`
          : "";
      setMsg(`Categoria a fost adăugată și pagina ei este activă.${extra}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdate(cat: CategoryRow) {
    setMsg(null);
    setErrorMsg(null);
    const res = await apiRequest<{
      category: CategoryRow;
      autoTranslatedCount?: number;
    }>(`/api/admin/categories/${cat.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: cat.name,
        nameEn: cat.nameEn,
        slug: slugify(cat.slug || cat.name),
        coverImageUrl: cat.coverImageUrl,
        shortDescription: cat.shortDescription,
        shortDescriptionEn: cat.shortDescriptionEn,
        techniquesDescription: cat.techniquesDescription,
        techniquesDescriptionEn: cat.techniquesDescriptionEn,
        processDescription: cat.processDescription,
        processDescriptionEn: cat.processDescriptionEn,
        sortOrder: cat.sortOrder,
        isActive: cat.isActive,
        isDemoPlaceholder: cat.isDemoPlaceholder,
      }),
    });
    if (!res.ok) {
      setErrorMsg(res.error);
      return false;
    }
    setCategories((prev) =>
      prev.map((c) =>
        c.id === cat.id
          ? {
              ...res.data.category,
              _count: res.data.category._count ?? cat._count,
            }
          : c
      )
    );
    setEditingId(null);
    const extra =
      res.data.autoTranslatedCount && res.data.autoTranslatedCount > 0
        ? ` (${res.data.autoTranslatedCount} câmpuri EN traduse automat.)`
        : "";
    setMsg(`Categoria „${res.data.category.name}” a fost actualizată.${extra}`);
    return true;
  }

  async function handleDelete(cat: CategoryRow) {
    if (
      !window.confirm(
        `Ștergi categoria „${cat.name}” și toate lucrările asociate?`
      )
    ) {
      return;
    }
    setErrorMsg(null);
    const res = await apiRequest<{ ok: boolean }>(
      `/api/admin/categories/${cat.id}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    if (editingId === cat.id) setEditingId(null);
    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-metallic-50">
          Categorii de Tatuaje
        </h1>
        <p className="mt-1 text-sm text-metallic-400">
          Adaugă noi stiluri în carouselul principal sau modifică imaginile,
          descrierile, tehnicile și procesul pentru stilurile existente. Dacă
          lași câmpurile EN goale la salvare, sistemul le traduce automat din
          română (când serviciul AI/DeepL este activ).
        </p>
      </div>

      <form onSubmit={handleCreate} className="metallic-surface space-y-5 p-6">
        <h2 className="font-display text-xl text-metallic-50">
          Adaugă o categorie nouă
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="cat-name"
              className="mb-1 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Nume stil *
            </label>
            <input
              id="cat-name"
              type="text"
              required
              value={name}
              onChange={(e) => {
                const nextName = e.target.value;
                setName(nextName);
                if (!slugTouched) setSlug(slugify(nextName));
              }}
              placeholder="Ex: Neo-Traditional"
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            />
          </div>

          <div>
            <label
              htmlFor="cat-name-en"
              className="mb-1 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Style Name (EN - opțional)
            </label>
            <input
              id="cat-name-en"
              type="text"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              placeholder="e.g. Neo-Traditional"
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            />
          </div>

          <div>
            <label
              htmlFor="cat-slug"
              className="mb-1 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Slug URL *
            </label>
            <input
              id="cat-slug"
              type="text"
              required
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(
                  e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "")
                );
              }}
              onBlur={() => setSlug((s) => s.replace(/^-+|-+$/g, ""))}
              placeholder="neo-traditional"
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            />
          </div>
        </div>

        <ImageUploadField
          label="Imagine reprezentativă *"
          value={coverImageUrl}
          onChange={setCoverImageUrl}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="cat-short"
              className="mb-1 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Prezentare scurtă a stilului (RO) *
            </label>
            <textarea
              id="cat-short"
              rows={2}
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            />
          </div>
          <div>
            <label
              htmlFor="cat-short-en"
              className="mb-1 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Short Style Intro (EN - opțional)
            </label>
            <textarea
              id="cat-short-en"
              rows={2}
              value={shortDescriptionEn}
              onChange={(e) => setShortDescriptionEn(e.target.value)}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="cat-tech"
              className="mb-1 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Tehnici utilizate (RO) *
            </label>
            <textarea
              id="cat-tech"
              rows={3}
              required
              value={techniquesDescription}
              onChange={(e) => setTechniquesDescription(e.target.value)}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            />
          </div>
          <div>
            <label
              htmlFor="cat-process"
              className="mb-1 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Procesul de execuție (RO) *
            </label>
            <textarea
              id="cat-process"
              rows={3}
              required
              value={processDescription}
              onChange={(e) => setProcessDescription(e.target.value)}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            />
          </div>
          <div>
            <label
              htmlFor="cat-tech-en"
              className="mb-1 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Techniques Used (EN - opțional)
            </label>
            <textarea
              id="cat-tech-en"
              rows={3}
              value={techniquesDescriptionEn}
              onChange={(e) => setTechniquesDescriptionEn(e.target.value)}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            />
          </div>
          <div>
            <label
              htmlFor="cat-process-en"
              className="mb-1 block text-xs uppercase tracking-wider text-metallic-300"
            >
              Execution Process (EN - opțional)
            </label>
            <textarea
              id="cat-process-en"
              rows={3}
              value={processDescriptionEn}
              onChange={(e) => setProcessDescriptionEn(e.target.value)}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3.5 py-2.5 text-sm text-metallic-100"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <TranslateButton
            fields={{
              nameEn: name,
              shortDescriptionEn: shortDescription,
              techniquesDescriptionEn: techniquesDescription,
              processDescriptionEn: processDescription,
            }}
            onTranslated={(t) => {
              if (t.nameEn) setNameEn(t.nameEn);
              if (t.shortDescriptionEn)
                setShortDescriptionEn(t.shortDescriptionEn);
              if (t.techniquesDescriptionEn)
                setTechniquesDescriptionEn(t.techniquesDescriptionEn);
              if (t.processDescriptionEn)
                setProcessDescriptionEn(t.processDescriptionEn);
            }}
            onStatus={reportStatus}
          />

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 border border-metallic-300 bg-metallic-50 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950 hover:bg-metallic-200 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {saving ? "Se salvează..." : "Creează Categorie"}
          </button>
        </div>
      </form>

      <div className="grid gap-5 md:grid-cols-2">
        {categories.map((cat) => (
          <CategoryEditorCard
            key={cat.id}
            cat={cat}
            isEditing={editingId === cat.id}
            onStartEdit={() => setEditingId(cat.id)}
            onCancelEdit={() => setEditingId(null)}
            onSave={handleUpdate}
            onDelete={handleDelete}
            onStatus={reportStatus}
          />
        ))}
      </div>
    </div>
  );
}

function CategoryEditorCard({
  cat,
  isEditing,
  onStartEdit,
  onCancelEdit,
  onSave,
  onDelete,
  onStatus,
}: {
  cat: CategoryRow;
  isEditing: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSave: (c: CategoryRow) => Promise<boolean>;
  onDelete: (c: CategoryRow) => Promise<void>;
  onStatus: (message: string, isError?: boolean) => void;
}) {
  const [draft, setDraft] = useState(cat);
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    setDraft(cat);
  }, [cat]);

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
      <article className="metallic-surface space-y-5 p-6 md:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-metallic-800 pb-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-metallic-400">
              Editare categorie stil
            </p>
            <h3 className="mt-1 font-display text-xl text-metallic-50">
              {cat.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setDraft(cat);
              onCancelEdit();
            }}
            className="inline-flex items-center gap-1.5 border border-metallic-700 px-3 py-1.5 text-xs text-metallic-300 hover:border-metallic-400"
          >
            <X className="h-3.5 w-3.5" />
            Anulează
          </button>
        </div>

        <ImageUploadField
          label="Imagine reprezentativă categorie *"
          value={draft.coverImageUrl}
          onChange={(v) => setDraft((prev) => ({ ...prev, coverImageUrl: v }))}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Nume stil (RO) *
            </label>
            <input
              type="text"
              aria-label={`Editare nume categorie RO ${cat.name}`}
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Style Name (EN)
            </label>
            <input
              type="text"
              aria-label={`Editare nume categorie EN ${cat.name}`}
              value={draft.nameEn}
              onChange={(e) => setDraft({ ...draft, nameEn: e.target.value })}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Slug URL *
            </label>
            <input
              type="text"
              aria-label={`Editare slug categorie ${cat.name}`}
              value={draft.slug}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Ordine afișare
            </label>
            <input
              type="number"
              min={0}
              max={1000}
              aria-label={`Editare ordine categorie ${cat.name}`}
              value={draft.sortOrder}
              onChange={(e) =>
                setDraft({ ...draft, sortOrder: Number(e.target.value) || 0 })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Prezentare scurtă (RO) *
            </label>
            <textarea
              rows={2}
              aria-label={`Editare prezentare RO ${cat.name}`}
              value={draft.shortDescription}
              onChange={(e) =>
                setDraft({ ...draft, shortDescription: e.target.value })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Short Intro (EN)
            </label>
            <textarea
              rows={2}
              aria-label={`Editare prezentare EN ${cat.name}`}
              value={draft.shortDescriptionEn}
              onChange={(e) =>
                setDraft({ ...draft, shortDescriptionEn: e.target.value })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Tehnici utilizate (RO) *
            </label>
            <textarea
              rows={3}
              aria-label={`Editare tehnici RO ${cat.name}`}
              value={draft.techniquesDescription}
              onChange={(e) =>
                setDraft({ ...draft, techniquesDescription: e.target.value })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Techniques Used (EN)
            </label>
            <textarea
              rows={3}
              aria-label={`Editare tehnici EN ${cat.name}`}
              value={draft.techniquesDescriptionEn}
              onChange={(e) =>
                setDraft({ ...draft, techniquesDescriptionEn: e.target.value })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Procesul de execuție (RO) *
            </label>
            <textarea
              rows={3}
              aria-label={`Editare proces RO ${cat.name}`}
              value={draft.processDescription}
              onChange={(e) =>
                setDraft({ ...draft, processDescription: e.target.value })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-metallic-300">
              Execution Process (EN)
            </label>
            <textarea
              rows={3}
              aria-label={`Editare proces EN ${cat.name}`}
              value={draft.processDescriptionEn}
              onChange={(e) =>
                setDraft({ ...draft, processDescriptionEn: e.target.value })
              }
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-xs text-metallic-300">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={draft.isActive}
              onChange={(e) =>
                setDraft({ ...draft, isActive: e.target.checked })
              }
            />
            Vizibilă pe site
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
            onClick={() => onDelete(cat)}
            className="inline-flex items-center gap-1.5 border border-metallic-800 px-3 py-2 text-xs text-red-300 hover:border-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Șterge categoria
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <TranslateButton
              size="sm"
              fields={{
                nameEn: draft.name,
                shortDescriptionEn: draft.shortDescription,
                techniquesDescriptionEn: draft.techniquesDescription,
                processDescriptionEn: draft.processDescription,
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
              {savingEdit ? "Se salvează..." : "Salvează Categoria"}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="metallic-surface flex items-center justify-between gap-4 p-4">
      <div className="flex items-center gap-4">
        <img
          src={cat.coverImageUrl}
          alt={cat.name}
          className="h-16 w-16 border border-metallic-800 object-cover"
        />
        <div>
          <h3 className="font-display text-lg text-metallic-50">
            {cat.name}
            {!cat.isActive ? " (Ascunsă)" : ""}
          </h3>
          <p className="text-xs text-metallic-400">
            /portofoliu/{cat.slug} • {cat._count.works} lucrări
          </p>
          <Link
            href={`/portofoliu/${cat.slug}`}
            target="_blank"
            className="mt-1 inline-block text-[11px] uppercase tracking-wider text-metallic-300 underline"
          >
            Deschide pagina
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onStartEdit}
          aria-label={`Editează categoria ${cat.name}`}
          className="inline-flex items-center gap-1.5 border border-metallic-700 bg-obsidian-950 px-3 py-2 text-xs text-metallic-200 transition hover:border-metallic-400 hover:text-metallic-50"
        >
          <Pencil className="h-3.5 w-3.5" />
          Editează
        </button>

        <button
          type="button"
          onClick={() => onDelete(cat)}
          aria-label={`Șterge categoria ${cat.name}`}
          className="border border-metallic-800 p-2 text-red-300 hover:border-red-700"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
