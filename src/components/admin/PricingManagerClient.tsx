"use client";

import type { PricingTier } from "@prisma/client";
import { Check, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { apiRequest } from "@/lib/api-client";

export function PricingManagerClient({
  initialTiers,
}: {
  initialTiers: PricingTier[];
}) {
  const [tiers, setTiers] = useState(initialTiers);
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newDuration, setNewDuration] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSaveTier(tier: PricingTier) {
    setMsg(null);
    setErrorMsg(null);
    const res = await apiRequest<{ tier: PricingTier }>(
      `/api/admin/pricing/${tier.id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: tier.name,
          priceLabel: tier.priceLabel,
          durationEstimate: tier.durationEstimate,
          description: tier.description,
          includesText: tier.includesText,
          sortOrder: tier.sortOrder,
          isActive: tier.isActive,
          isDemoPlaceholder: false,
        }),
      }
    );
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setTiers((prev) => prev.map((t) => (t.id === tier.id ? res.data.tier : t)));
    setMsg(`Tariful „${tier.name}” a fost actualizat.`);
  }

  async function handleCreateTier(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErrorMsg(null);
    const res = await apiRequest<{ tier: PricingTier }>("/api/admin/pricing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        priceLabel: newPrice,
        durationEstimate: newDuration,
        description: newDescription,
        includesText: "",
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
    setNewPrice("");
    setNewDuration("");
    setNewDescription("");
    setMsg("Categorie de tarif adăugată.");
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
            placeholder="Denumire (ex: Cover-up)"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          />
          <input
            type="text"
            required
            aria-label="Etichetă preț nou"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            placeholder="Preț (ex: de la 900 RON)"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          />
          <input
            type="text"
            required
            aria-label="Durată estimată tarif nou"
            value={newDuration}
            onChange={(e) => setNewDuration(e.target.value)}
            placeholder="Durată (ex: 3 – 5 ore)"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          />
        </div>
        <textarea
          rows={2}
          required
          aria-label="Descriere tarif nou"
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
          placeholder="Descriere..."
          className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-2 border border-metallic-300 bg-metallic-50 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian-950"
        >
          <Plus className="h-4 w-4" />
          Adaugă Tarif
        </button>
      </form>
    </div>
  );
}

function TierEditorRow({
  tier,
  onSave,
  onDelete,
}: {
  tier: PricingTier;
  onSave: (tier: PricingTier) => Promise<void>;
  onDelete: (tier: PricingTier) => Promise<void>;
}) {
  const [draft, setDraft] = useState(tier);

  return (
    <div className="metallic-surface space-y-4 p-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <input
          type="text"
          aria-label="Nume tarif"
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
        <input
          type="text"
          aria-label="Etichetă preț"
          value={draft.priceLabel}
          onChange={(e) => setDraft({ ...draft, priceLabel: e.target.value })}
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
        <input
          type="text"
          aria-label="Durată estimată"
          value={draft.durationEstimate}
          onChange={(e) =>
            setDraft({ ...draft, durationEstimate: e.target.value })
          }
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
      </div>

      <textarea
        rows={2}
        aria-label="Descriere tarif"
        value={draft.description}
        onChange={(e) => setDraft({ ...draft, description: e.target.value })}
        className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
      />

      <div className="flex flex-wrap justify-between gap-3">
        <button
          type="button"
          onClick={() => onDelete(tier)}
          className="inline-flex items-center gap-1.5 border border-metallic-800 px-3 py-2 text-xs text-red-300"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Șterge
        </button>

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
  );
}
