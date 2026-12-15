"use client";

import type { AftercareStep } from "@prisma/client";
import { Check, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { ImageUploadField } from "./ImageUploadField";
import { TranslateButton } from "./TranslateButton";

const ICON_OPTIONS = [
  { value: "shield", label: "Scut protecție (shield)" },
  { value: "droplets", label: "Picături apă / spălare (droplets)" },
  { value: "sparkles", label: "Îngrijire / hidratare (sparkles)" },
  { value: "clock", label: "Cronometru / vindecare (clock)" },
  { value: "ban", label: "Interdicții / de evitat (ban)" },
  { value: "sun", label: "Protecție solară / termen lung (sun)" },
] as const;

export function AftercareManagerClient({
  initialSteps,
}: {
  initialSteps: AftercareStep[];
}) {
  const [steps, setSteps] = useState(initialSteps);
  const [msg, setMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newTitleEn, setNewTitleEn] = useState("");
  const [newTimeframe, setNewTimeframe] = useState("");
  const [newTimeframeEn, setNewTimeframeEn] = useState("");
  const [newIconKey, setNewIconKey] = useState<string>("sparkles");
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newSummary, setNewSummary] = useState("");
  const [newSummaryEn, setNewSummaryEn] = useState("");
  const [newDetails, setNewDetails] = useState("");
  const [newDetailsEn, setNewDetailsEn] = useState("");
  const [newDoList, setNewDoList] = useState("");
  const [newDoListEn, setNewDoListEn] = useState("");
  const [newDontList, setNewDontList] = useState("");
  const [newDontListEn, setNewDontListEn] = useState("");

  function reportStatus(message: string, isError?: boolean) {
    if (isError) {
      setMsg(null);
      setErrorMsg(message);
    } else {
      setErrorMsg(null);
      setMsg(message);
    }
  }

  async function handleSave(step: AftercareStep) {
    setMsg(null);
    setErrorMsg(null);
    const res = await apiRequest<{
      step: AftercareStep;
      autoTranslatedCount?: number;
    }>(`/api/admin/aftercare/${step.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(step),
    });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setSteps((prev) =>
      prev.map((s) => (s.id === step.id ? res.data.step : s))
    );
    const extra =
      res.data.autoTranslatedCount && res.data.autoTranslatedCount > 0
        ? ` (${res.data.autoTranslatedCount} câmpuri EN traduse automat.)`
        : "";
    setMsg(`Etapa „${res.data.step.title}” a fost salvată.${extra}`);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErrorMsg(null);
    const nextNumber = steps.length + 1;
    const res = await apiRequest<{
      step: AftercareStep;
      autoTranslatedCount?: number;
    }>("/api/admin/aftercare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stepNumber: nextNumber,
        sortOrder: nextNumber,
        title: newTitle,
        titleEn: newTitleEn,
        timeframe: newTimeframe,
        timeframeEn: newTimeframeEn,
        iconKey: newIconKey,
        imageUrl: newImageUrl,
        summary: newSummary,
        summaryEn: newSummaryEn,
        details: newDetails,
        detailsEn: newDetailsEn,
        doList: newDoList,
        doListEn: newDoListEn,
        dontList: newDontList,
        dontListEn: newDontListEn,
      }),
    });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setSteps((prev) => [...prev, res.data.step]);
    setNewTitle("");
    setNewTitleEn("");
    setNewTimeframe("");
    setNewTimeframeEn("");
    setNewIconKey("sparkles");
    setNewImageUrl("");
    setNewSummary("");
    setNewSummaryEn("");
    setNewDetails("");
    setNewDetailsEn("");
    setNewDoList("");
    setNewDoListEn("");
    setNewDontList("");
    setNewDontListEn("");
    const extra =
      res.data.autoTranslatedCount && res.data.autoTranslatedCount > 0
        ? ` (${res.data.autoTranslatedCount} câmpuri EN traduse automat.)`
        : "";
    setMsg(`Etapa „${res.data.step.title}” a fost adăugată.${extra}`);
  }

  async function handleDelete(step: AftercareStep) {
    if (!window.confirm(`Ștergi etapa „${step.title}”?`)) return;
    setErrorMsg(null);
    const res = await apiRequest<{ ok: boolean }>(
      `/api/admin/aftercare/${step.id}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setSteps((prev) => prev.filter((s) => s.id !== step.id));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-metallic-50">
          Ghid Aftercare
        </h1>
        <p className="mt-1 text-sm text-metallic-400">
          Editează textele, pictogramele, ordinea, intervalele de timp și
          imaginile pentru etapele de îngrijire sau adaugă etape noi. Dacă
          lași câmpurile EN goale la salvare, sistemul le traduce automat din
          română (când serviciul AI/DeepL este activ).
        </p>
      </div>

      {msg && (
        <p
          role="status"
          className="border border-metallic-700 bg-obsidian-900 px-4 py-2 text-xs text-metallic-200"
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

      <div className="space-y-6">
        {steps.map((step) => (
          <StepEditor
            key={step.id}
            step={step}
            onSave={handleSave}
            onDelete={handleDelete}
            onStatus={reportStatus}
          />
        ))}
      </div>

      <form onSubmit={handleCreate} className="metallic-surface space-y-4 p-6">
        <h2 className="font-display text-xl text-metallic-50">
          Adaugă o etapă nouă
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            aria-label="Titlu etapă nouă (RO)"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Titlu (RO) *"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          />
          <input
            type="text"
            aria-label="Titlu etapă nouă (EN)"
            value={newTitleEn}
            onChange={(e) => setNewTitleEn(e.target.value)}
            placeholder="Title (EN - opțional)"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          />
          <input
            type="text"
            required
            aria-label="Interval timp etapă nouă (RO)"
            value={newTimeframe}
            onChange={(e) => setNewTimeframe(e.target.value)}
            placeholder="Interval timp (RO) *"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          />
          <input
            type="text"
            aria-label="Interval timp etapă nouă (EN)"
            value={newTimeframeEn}
            onChange={(e) => setNewTimeframeEn(e.target.value)}
            placeholder="Timeframe (EN - opțional)"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          />
        </div>

        <div>
          <label
            htmlFor="new-step-icon"
            className="mb-1 block text-xs uppercase tracking-wider text-metallic-300"
          >
            Pictogramă etapă
          </label>
          <select
            id="new-step-icon"
            value={newIconKey}
            onChange={(e) => setNewIconKey(e.target.value)}
            className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100 sm:w-1/2"
          >
            {ICON_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            aria-label="Rezumat etapă nouă (RO)"
            value={newSummary}
            onChange={(e) => setNewSummary(e.target.value)}
            placeholder="Rezumat (RO) *"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          />
          <input
            type="text"
            aria-label="Rezumat etapă nouă (EN)"
            value={newSummaryEn}
            onChange={(e) => setNewSummaryEn(e.target.value)}
            placeholder="Summary (EN - opțional)"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          />
          <textarea
            rows={2}
            required
            aria-label="Detalii etapă nouă (RO)"
            value={newDetails}
            onChange={(e) => setNewDetails(e.target.value)}
            placeholder="Detalii (RO) *"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          />
          <textarea
            rows={2}
            aria-label="Detalii etapă nouă (EN)"
            value={newDetailsEn}
            onChange={(e) => setNewDetailsEn(e.target.value)}
            placeholder="Details (EN - opțional)"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          />
          <textarea
            rows={2}
            aria-label="Recomandări etapă nouă (RO)"
            value={newDoList}
            onChange={(e) => setNewDoList(e.target.value)}
            placeholder="Recomandat (RO - opțional)"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          />
          <textarea
            rows={2}
            aria-label="De evitat etapă nouă (RO)"
            value={newDontList}
            onChange={(e) => setNewDontList(e.target.value)}
            placeholder="De evitat (RO - opțional)"
            className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          />
        </div>

        <ImageUploadField
          label="Imagine sugestivă etapă (opțional)"
          value={newImageUrl}
          onChange={setNewImageUrl}
        />

        <div className="flex flex-wrap items-center gap-3">
          <TranslateButton
            fields={{
              titleEn: newTitle,
              timeframeEn: newTimeframe,
              summaryEn: newSummary,
              detailsEn: newDetails,
              doListEn: newDoList,
              dontListEn: newDontList,
            }}
            onTranslated={(t) => {
              if (t.titleEn) setNewTitleEn(t.titleEn);
              if (t.timeframeEn) setNewTimeframeEn(t.timeframeEn);
              if (t.summaryEn) setNewSummaryEn(t.summaryEn);
              if (t.detailsEn) setNewDetailsEn(t.detailsEn);
              if (t.doListEn) setNewDoListEn(t.doListEn);
              if (t.dontListEn) setNewDontListEn(t.dontListEn);
            }}
            onStatus={reportStatus}
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 border border-metallic-300 bg-metallic-50 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-obsidian-950"
          >
            <Plus className="h-4 w-4" />
            Adaugă Etapă
          </button>
        </div>
      </form>
    </div>
  );
}

function StepEditor({
  step,
  onSave,
  onDelete,
  onStatus,
}: {
  step: AftercareStep;
  onSave: (s: AftercareStep) => Promise<void>;
  onDelete: (s: AftercareStep) => Promise<void>;
  onStatus: (message: string, isError?: boolean) => void;
}) {
  const [draft, setDraft] = useState(step);

  useEffect(() => {
    setDraft(step);
  }, [step]);

  return (
    <div className="metallic-surface space-y-4 p-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-xs text-metallic-300">
          <span className="mb-1 block uppercase tracking-wider">Număr etapă</span>
          <input
            type="number"
            min={1}
            max={20}
            aria-label={`Număr etapă ${draft.stepNumber}`}
            value={draft.stepNumber}
            onChange={(e) =>
              setDraft({ ...draft, stepNumber: Number(e.target.value) || 1 })
            }
            className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          />
        </label>

        <label className="text-xs text-metallic-300">
          <span className="mb-1 block uppercase tracking-wider">Ordine afișare</span>
          <input
            type="number"
            min={0}
            max={1000}
            aria-label={`Ordine etapă ${draft.stepNumber}`}
            value={draft.sortOrder}
            onChange={(e) =>
              setDraft({ ...draft, sortOrder: Number(e.target.value) || 0 })
            }
            className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          />
        </label>

        <label className="text-xs text-metallic-300">
          <span className="mb-1 block uppercase tracking-wider">Pictogramă</span>
          <select
            aria-label={`Pictogramă etapa ${draft.stepNumber}`}
            value={draft.iconKey}
            onChange={(e) => setDraft({ ...draft, iconKey: e.target.value })}
            className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
          >
            {ICON_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <input
          type="text"
          aria-label={`Titlu etapa ${draft.stepNumber} (RO)`}
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
        <input
          type="text"
          aria-label={`Interval timp etapa ${draft.stepNumber} (RO)`}
          value={draft.timeframe}
          onChange={(e) => setDraft({ ...draft, timeframe: e.target.value })}
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
        <input
          type="text"
          aria-label={`Stage ${draft.stepNumber} Title (EN)`}
          placeholder="Title (EN)"
          value={draft.titleEn}
          onChange={(e) => setDraft({ ...draft, titleEn: e.target.value })}
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
        <input
          type="text"
          aria-label={`Stage ${draft.stepNumber} Timeframe (EN)`}
          placeholder="Timeframe (EN)"
          value={draft.timeframeEn}
          onChange={(e) => setDraft({ ...draft, timeframeEn: e.target.value })}
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <input
          type="text"
          aria-label={`Rezumat etapa ${draft.stepNumber} (RO)`}
          value={draft.summary}
          onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
          className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
        <input
          type="text"
          aria-label={`Stage ${draft.stepNumber} Summary (EN)`}
          placeholder="Summary (EN)"
          value={draft.summaryEn}
          onChange={(e) => setDraft({ ...draft, summaryEn: e.target.value })}
          className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <textarea
          rows={2}
          aria-label={`Detalii etapa ${draft.stepNumber} (RO)`}
          value={draft.details}
          onChange={(e) => setDraft({ ...draft, details: e.target.value })}
          className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
        <textarea
          rows={2}
          aria-label={`Stage ${draft.stepNumber} Details (EN)`}
          placeholder="Details (EN)"
          value={draft.detailsEn}
          onChange={(e) => setDraft({ ...draft, detailsEn: e.target.value })}
          className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <textarea
          rows={2}
          aria-label={`Recomandat etapa ${draft.stepNumber} (RO)`}
          value={draft.doList}
          onChange={(e) => setDraft({ ...draft, doList: e.target.value })}
          placeholder="Recomandări (RO)..."
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
        <textarea
          rows={2}
          aria-label={`De evitat etapa ${draft.stepNumber} (RO)`}
          value={draft.dontList}
          onChange={(e) => setDraft({ ...draft, dontList: e.target.value })}
          placeholder="Ce trebuie evitat (RO)..."
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
        <textarea
          rows={2}
          aria-label={`Stage ${draft.stepNumber} Do list (EN)`}
          value={draft.doListEn}
          onChange={(e) => setDraft({ ...draft, doListEn: e.target.value })}
          placeholder="Recommended (EN)..."
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
        <textarea
          rows={2}
          aria-label={`Stage ${draft.stepNumber} Avoid list (EN)`}
          value={draft.dontListEn}
          onChange={(e) => setDraft({ ...draft, dontListEn: e.target.value })}
          placeholder="Avoid (EN)..."
          className="border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-100"
        />
      </div>

      <ImageUploadField
        label="Imagine sugestivă etapă"
        value={draft.imageUrl}
        onChange={(v) => setDraft({ ...draft, imageUrl: v })}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onDelete(step)}
          className="inline-flex items-center gap-1.5 border border-metallic-800 px-3 py-2 text-xs text-red-300 hover:border-red-700"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Șterge Etapa
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <TranslateButton
            size="sm"
            fields={{
              titleEn: draft.title,
              timeframeEn: draft.timeframe,
              summaryEn: draft.summary,
              detailsEn: draft.details,
              doListEn: draft.doList,
              dontListEn: draft.dontList,
            }}
            onTranslated={(t) => setDraft((prev) => ({ ...prev, ...t }))}
            onStatus={onStatus}
          />
          <button
            type="button"
            onClick={() => onSave(draft)}
            className="inline-flex items-center gap-2 border border-metallic-300 bg-metallic-50 px-5 py-2 text-xs font-semibold uppercase tracking-widest text-obsidian-950"
          >
            <Check className="h-3.5 w-3.5" />
            Salvează Etapa {draft.stepNumber}
          </button>
        </div>
      </div>
    </div>
  );
}
