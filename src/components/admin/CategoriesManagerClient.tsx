"use client";

import type { StyleCategory } from "@prisma/client";
import { Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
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
      }>(
        "/api/admin/categories",
        {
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
        }
      );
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
    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-metallic-50">
          Categorii de Tatuaje
        </h1>
        <p className="mt-1 text-sm text-metallic-400">
          Adaugă noi stiluri în carouselul principal — fiecare categorie primește
          automat o pagină dedicată la /portofoliu/[slug]. Dacă lași câmpurile
          EN goale la salvare, sistemul le traduce automat din română (când
          serviciul AI/DeepL este activ).
        </p>
      </div>

      <form onSubmit={handleCreate} className="metallic-surface space-y-5 p-6">
        <h2 className="font-display text-xl text-metallic-50">
          Adaugă o categorie nouă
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
              if (t.shortDescriptionEn) setShortDescriptionEn(t.shortDescriptionEn);
              if (t.techniquesDescriptionEn)
                setTechniquesDescriptionEn(t.techniquesDescriptionEn);
              if (t.processDescriptionEn)
                setProcessDescriptionEn(t.processDescriptionEn);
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
            {saving ? "Se salvează..." : "Creează Categorie"}
          </button>
        </div>
      </form>

      <div className="grid gap-5 md:grid-cols-2">
        {categories.map((cat) => (
          <article
            key={cat.id}
            className="metallic-surface flex items-center justify-between gap-4 p-4"
          >
            <div className="flex items-center gap-4">
              <img
                src={cat.coverImageUrl}
                alt={cat.name}
                className="h-16 w-16 border border-metallic-800 object-cover"
              />
              <div>
                <h3 className="font-display text-lg text-metallic-50">
                  {cat.name}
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

            <button
              type="button"
              onClick={() => handleDelete(cat)}
              aria-label={`Șterge categoria ${cat.name}`}
              className="border border-metallic-800 p-2 text-red-300 hover:border-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
