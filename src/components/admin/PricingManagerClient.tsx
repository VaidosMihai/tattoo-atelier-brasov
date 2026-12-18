"use client";

import type { PricingTier } from "@prisma/client";
import { Check, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { TranslateButton } from "./TranslateButton";

function appendBulletLine(current: string): string {
  if (!current.trim()) return "• ";
  return current.endsWith("\n") ? `${current}• ` : `${current}\n• `;
}

function handleBulletTextareaKeyDown(
  e: React.KeyboardEvent<HTMLTextAreaElement>,
  value: string,
  onChange: (next: string) => void
) {
  if (e.key !== "Enter" || e.shiftKey) return;
  const el = e.currentTarget;
  const start = el.selectionStart;
  const end = el.selectionEnd;
  if (start !== end) return;

  const lineStart = value.lastIndexOf("\n", start - 1) + 1;
  const currentLineBeforeCursor = value.slice(lineStart, start);
  const match = currentLineBeforeCursor.match(/^(?:•|-|\*)\s*/);
  if (!match) return;

  e.preventDefault();
  const afterBullet = currentLineBeforeCursor.slice(match[0].length).trim();

  if (!afterBullet) {
    const nextValue = value.slice(0, lineStart) + value.slice(start);
    onChange(nextValue);
    window.requestAnimationFrame(() => {
      el.setSelectionRange(lineStart, lineStart);
    });
    return;
  }

  const insert = "\n• ";
  const nextValue = value.slice(0, start) + insert + value.slice(end);
  onChange(nextValue);
  const nextPos = start + insert.length;
  window.requestAnimationFrame(() => {
    el.setSelectionRange(nextPos, nextPos);
  });
}

export function PricingManagerClient({
  initialTiers,
}: {
  initialTiers: PricingTier[];
}) {
  const [tiers, setTiers] = useState(initialTiers);
  const [newName, setNewName] = useState("");
  const [newNameEn, setNewNameEn] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newPriceEn, setNewPriceEn] = useState("");
  const [newDuration, setNewDuration] = useState("");
  const [newDurationEn, setNewDurationEn] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newDescriptionEn, setNewDescriptionEn] = useState("");
  const [newIncludesText, setNewIncludesText] = useState("");
  const [newIncludesTextEn, setNewIncludesTextEn] = useState("");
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

  async function handleSaveTier(tier: PricingTier) {
    setMsg(null);
    setErrorMsg(null);
    const res = await apiRequest<{
      tier: PricingTier;
      autoTranslatedCount?: number;
    }>(
      `/api/admin/pricing/${tier.id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: tier.name,
          nameEn: tier.nameEn,
          priceLabel: tier.priceLabel,
          priceLabelEn: tier.priceLabelEn,
          durationEstimate: tier.durationEstimate,
          durationEstimateEn: tier.durationEstimateEn,
          description: tier.description,
          descriptionEn: tier.descriptionEn,
          includesText: tier.includesText,
          includesTextEn: tier.includesTextEn,
          sortOrder: tier.sortOrder,
          isActive: tier.isActive,
          isDemoPlaceholder: tier.isDemoPlaceholder,
        }),
      }
    );
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setTiers((prev) => prev.map((t) => (t.id === tier.id ? res.data.tier : t)));
    const extra =
      res.data.autoTranslatedCount && res.data.autoTranslatedCount > 0
        ? ` (${res.data.autoTranslatedCount} câmpuri EN traduse automat.)`
        : "";
    setMsg(`Tariful „${tier.name}” a fost actualizat.${extra}`);
  }

  async function handleCreateTier(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErrorMsg(null);
    const res = await apiRequest<{
      tier: PricingTier;
      autoTranslatedCount?: number;
    }>("/api/admin/pricing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        nameEn: newNameEn,
        priceLabel: newPrice,
        priceLabelEn: newPriceEn,
        durationEstimate: newDuration,
        durationEstimateEn: newDurationEn,
        description: newDescription,
        descriptionEn: newDescriptionEn,
        includesText: newIncludesText,
        includesTextEn: newIncludesTextEn,
        sortOrder: tiers.length + 1,
        isActive: true,
        isDemoPlaceholder: false,
      }),
    });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setTiers((prev) => [...prev, res.data.tier]);
    setNewName("");
    setNewNameEn("");
    setNewPrice("");
    setNewPriceEn("");
    setNewDuration("");
    setNewDurationEn("");
    setNewDescription("");
    setNewDescriptionEn("");
    setNewIncludesText("");
    setNewIncludesTextEn("");
    const extra =
      res.data.autoTranslatedCount && res.data.autoTranslatedCount > 0
        ? ` (${res.data.autoTranslatedCount} câmpuri EN traduse automat.)`
        : "";
    setMsg(`Categorie de tarif adăugată.${extra}`);
  }

  async function handleDeleteTier(tier: PricingTier) {
    if (!window.confirm(`Ștergi tariful „${tier.name}”?`)) return;
    setErrorMsg(null);
    const res = await apiRequest<{ ok: boolean }>(
      `/api/admin/pricing/${tier.id}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setTiers((prev) => prev.filter((t) => t.id !== tier.id));
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-metallic-50">
          Prețuri și Servicii
        </h1>
        <p className="mt-1 text-sm text-metallic-400">
          Modifică tarifele afișate public sau adaugă categorii noi de prețuri.
          Dacă lași câmpurile EN goale la salvare, sistemul le traduce automat
          din română (când serviciul AI/DeepL este activ).
        </p>
      </div>

      {msg && (
        <p role="status" className="border border-metallic-700 bg-obsidian-900 px-4 py-2 text-xs text-metallic-200">
          {msg}
        </p>
      )}
      {errorMsg && (
        <p role="alert" className="border border-red-900 bg-red-950/40 px-4 py-2 text-xs text-red-200">
          {errorMsg}
        </p>
      )}

      <div className="space-y-4">
        {tiers.map((tier) => (
          <TierEditorRow
            key={tier.id}
            tier={tier}
            onSave={handleSaveTier}
            onDelete={handleDeleteTier}
            onStatus={reportStatus}
          />
        ))}
      </div>

      <form onSubmit={handleCreateTier} className="metallic-surface space-y-4 p-6">
        <h2 className="font-display text-xl text-metallic-50">
          Adaugă o categorie nouă de preț
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            required
            aria-label="Denumire tarif nou"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Denumire RO (ex: Cover-up)"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          />
          <input
            type="text"
            required
            aria-label="Etichetă preț nou"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            placeholder="Preț RO (ex: de la 900 RON)"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          />
          <input
            type="text"
            required
            aria-label="Durată estimată tarif nou"
            value={newDuration}
            onChange={(e) => setNewDuration(e.target.value)}
            placeholder="Durată RO (ex: 3 – 5 ore)"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            aria-label="Denumire tarif nou (EN)"
            value={newNameEn}
            onChange={(e) => setNewNameEn(e.target.value)}
            placeholder="Name (EN - opțional)"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          />
          <input
            type="text"
            aria-label="Etichetă preț nou (EN)"
            value={newPriceEn}
            onChange={(e) => setNewPriceEn(e.target.value)}
            placeholder="Price (EN - opțional)"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          />
          <input
            type="text"
            aria-label="Durată estimată tarif nou (EN)"
            value={newDurationEn}
            onChange={(e) => setNewDurationEn(e.target.value)}
            placeholder="Duration (EN - opțional)"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-wider text-metallic-300">
                Descriere (RO) * — poți adăuga și cu • bulină
              </span>
              <button
                type="button"
                onClick={() => setNewDescription((prev) => appendBulletLine(prev))}
                className="border border-metallic-700 bg-obsidian-900 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-metallic-200 hover:border-metallic-400"
              >
                + • Bulină
              </button>
            </div>
            <textarea
              rows={3}
              required
              aria-label="Descriere tarif nou"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              onKeyDown={(e) =>
                handleBulletTextareaKeyDown(e, newDescription, setNewDescription)
              }
              placeholder={"Descriere (RO) sau listă:\n• Dimensiune recomandată\n• Stiluri potrivite"}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-wider text-metallic-300">
                Description (EN - opțional)
              </span>
              <button
                type="button"
                onClick={() =>
                  setNewDescriptionEn((prev) => appendBulletLine(prev))
                }
                className="border border-metallic-700 bg-obsidian-900 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-metallic-200 hover:border-metallic-400"
              >
                + • Bulină
              </button>
            </div>
            <textarea
              rows={3}
              aria-label="Descriere tarif nou (EN)"
              value={newDescriptionEn}
              onChange={(e) => setNewDescriptionEn(e.target.value)}
              onKeyDown={(e) =>
                handleBulletTextareaKeyDown(
                  e,
                  newDescriptionEn,
                  setNewDescriptionEn
                )
              }
              placeholder={"Description (EN - opțional) or list:\n• Recommended size"}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-wider text-metallic-300">
                Servicii incluse / Subpuncte (RO) — câte un subpunct pe rând
              </span>
              <button
                type="button"
                onClick={() => setNewIncludesText((prev) => appendBulletLine(prev))}
                className="border border-metallic-700 bg-obsidian-900 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-metallic-200 hover:border-metallic-400"
              >
                + • Bulină
              </button>
            </div>
            <textarea
              rows={4}
              aria-label="Include (RO)"
              value={newIncludesText}
              onChange={(e) => setNewIncludesText(e.target.value)}
              onKeyDown={(e) =>
                handleBulletTextareaKeyDown(
                  e,
                  newIncludesText,
                  setNewIncludesText
                )
              }
              placeholder={"Servicii incluse:\n• Consultație și design\n• Materiale sterile de unică folosință"}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-wider text-metallic-300">
                Included Services / Bullets (EN) — one item per line
              </span>
              <button
                type="button"
                onClick={() => setNewIncludesTextEn((prev) => appendBulletLine(prev))}
                className="border border-metallic-700 bg-obsidian-900 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-metallic-200 hover:border-metallic-400"
              >
                + • Bulină
              </button>
            </div>
            <textarea
              rows={4}
              aria-label="Includes (EN)"
              value={newIncludesTextEn}
              onChange={(e) => setNewIncludesTextEn(e.target.value)}
              onKeyDown={(e) =>
                handleBulletTextareaKeyDown(
                  e,
                  newIncludesTextEn,
                  setNewIncludesTextEn
                )
              }
              placeholder={"Included:\n• Design consultation\n• Single-use sterile supplies"}
              className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <TranslateButton
            fields={{
              nameEn: newName,
              priceLabelEn: newPrice,
              durationEstimateEn: newDuration,
              descriptionEn: newDescription,
              includesTextEn: newIncludesText,
            }}
            onTranslated={(t) => {
              if (t.nameEn) setNewNameEn(t.nameEn);
              if (t.priceLabelEn) setNewPriceEn(t.priceLabelEn);
              if (t.durationEstimateEn) setNewDurationEn(t.durationEstimateEn);
              if (t.descriptionEn) setNewDescriptionEn(t.descriptionEn);
              if (t.includesTextEn) setNewIncludesTextEn(t.includesTextEn);
            }}
            onStatus={reportStatus}
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 border border-metallic-300 bg-metallic-50 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950"
          >
            <Plus className="h-4 w-4" />
            Adaugă Tarif
          </button>
        </div>
      </form>
    </div>
  );
}

function TierEditorRow({
  tier,
  onSave,
  onDelete,
  onStatus,
}: {
  tier: PricingTier;
  onSave: (tier: PricingTier) => Promise<void>;
  onDelete: (tier: PricingTier) => Promise<void>;
  onStatus: (message: string, isError?: boolean) => void;
}) {
  const [draft, setDraft] = useState(tier);

  useEffect(() => {
    setDraft(tier);
  }, [tier]);

  return (
    <div className="metallic-surface space-y-4 p-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <input
          type="text"
          aria-label="Nume tarif (RO)"
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
        <input
          type="text"
          aria-label="Etichetă preț (RO)"
          value={draft.priceLabel}
          onChange={(e) => setDraft({ ...draft, priceLabel: e.target.value })}
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
        <input
          type="text"
          aria-label="Durată estimată (RO)"
          value={draft.durationEstimate}
          onChange={(e) =>
            setDraft({ ...draft, durationEstimate: e.target.value })
          }
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <input
          type="text"
          aria-label="Tier Name (EN)"
          placeholder="Name (EN)"
          value={draft.nameEn}
          onChange={(e) => setDraft({ ...draft, nameEn: e.target.value })}
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
        <input
          type="text"
          aria-label="Price Label (EN)"
          placeholder="Price (EN)"
          value={draft.priceLabelEn}
          onChange={(e) => setDraft({ ...draft, priceLabelEn: e.target.value })}
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
        <input
          type="text"
          aria-label="Duration Estimate (EN)"
          placeholder="Duration (EN)"
          value={draft.durationEstimateEn}
          onChange={(e) =>
            setDraft({ ...draft, durationEstimateEn: e.target.value })
          }
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-wider text-metallic-300">
              Descriere (RO) — apasă + • Bulină pentru listă
            </span>
            <button
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  description: appendBulletLine(prev.description),
                }))
              }
              className="border border-metallic-700 bg-obsidian-900 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-metallic-200 hover:border-metallic-400"
            >
              + • Bulină
            </button>
          </div>
          <textarea
            rows={3}
            aria-label="Descriere tarif (RO)"
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            onKeyDown={(e) =>
              handleBulletTextareaKeyDown(e, draft.description, (next) =>
                setDraft((prev) => ({ ...prev, description: next }))
              )
            }
            className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-wider text-metallic-300">
              Tier Description (EN)
            </span>
            <button
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  descriptionEn: appendBulletLine(prev.descriptionEn),
                }))
              }
              className="border border-metallic-700 bg-obsidian-900 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-metallic-200 hover:border-metallic-400"
            >
              + • Bulină
            </button>
          </div>
          <textarea
            rows={3}
            aria-label="Tier Description (EN)"
            placeholder="Description (EN)"
            value={draft.descriptionEn}
            onChange={(e) =>
              setDraft({ ...draft, descriptionEn: e.target.value })
            }
            onKeyDown={(e) =>
              handleBulletTextareaKeyDown(e, draft.descriptionEn, (next) =>
                setDraft((prev) => ({ ...prev, descriptionEn: next }))
              )
            }
            className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-wider text-metallic-300">
              Servicii incluse / Subpuncte (RO) — câte un subpunct pe rând
            </span>
            <button
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  includesText: appendBulletLine(prev.includesText),
                }))
              }
              className="border border-metallic-700 bg-obsidian-900 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-metallic-200 hover:border-metallic-400"
            >
              + • Bulină
            </button>
          </div>
          <textarea
            rows={4}
            aria-label={`Include tarif ${draft.name} (RO)`}
            placeholder={"Servicii incluse:\n• Consultație și design\n• Materiale sterile\n• Ghid aftercare"}
            value={draft.includesText}
            onChange={(e) => setDraft({ ...draft, includesText: e.target.value })}
            onKeyDown={(e) =>
              handleBulletTextareaKeyDown(e, draft.includesText, (next) =>
                setDraft((prev) => ({ ...prev, includesText: next }))
              )
            }
            className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-wider text-metallic-300">
              Included Services / Bullets (EN) — one item per line
            </span>
            <button
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  includesTextEn: appendBulletLine(prev.includesTextEn),
                }))
              }
              className="border border-metallic-700 bg-obsidian-900 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-metallic-200 hover:border-metallic-400"
            >
              + • Bulină
            </button>
          </div>
          <textarea
            rows={4}
            aria-label={`Includes ${draft.name} (EN)`}
            placeholder={"Included:\n• Design consultation\n• Sterile single-use supplies\n• Aftercare guide"}
            value={draft.includesTextEn}
            onChange={(e) =>
              setDraft({ ...draft, includesTextEn: e.target.value })
            }
            onKeyDown={(e) =>
              handleBulletTextareaKeyDown(e, draft.includesTextEn, (next) =>
                setDraft((prev) => ({ ...prev, includesTextEn: next }))
              )
            }
            className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-6 text-xs text-metallic-300">
        <label className="inline-flex items-center gap-2">
          <span>Ordine:</span>
          <input
            type="number"
            min={0}
            max={1000}
            aria-label={`Ordine tarif ${draft.name}`}
            value={draft.sortOrder}
            onChange={(e) =>
              setDraft({ ...draft, sortOrder: Number(e.target.value) || 0 })
            }
            className="w-20 border border-metallic-800 bg-obsidian-950 px-2.5 py-1 text-sm text-metallic-100"
          />
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={draft.isActive}
            onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
          />
          Activ pe site
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={draft.isDemoPlaceholder}
            onChange={(e) =>
              setDraft({ ...draft, isDemoPlaceholder: e.target.checked })
            }
          />
          Exemplu editabil
        </label>
      </div>

      <div className="flex flex-wrap justify-between gap-3">
        <button
          type="button"
          onClick={() => onDelete(tier)}
          className="inline-flex items-center gap-1.5 border border-metallic-800 px-3 py-2 text-xs text-red-300"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Șterge
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <TranslateButton
            size="sm"
            fields={{
              nameEn: draft.name,
              priceLabelEn: draft.priceLabel,
              durationEstimateEn: draft.durationEstimate,
              descriptionEn: draft.description,
              includesTextEn: draft.includesText,
            }}
            onTranslated={(t) =>
              setDraft((prev) => ({ ...prev, ...t }))
            }
            onStatus={onStatus}
          />
          <button
            type="button"
            onClick={() => onSave(draft)}
            className="inline-flex items-center gap-1.5 border border-metallic-300 bg-metallic-50 px-5 py-2 text-xs font-semibold uppercase tracking-widest text-obsidian-950"
          >
            <Check className="h-3.5 w-3.5" />
            Salvează Modificările
          </button>
        </div>
      </div>
    </div>
  );
}
