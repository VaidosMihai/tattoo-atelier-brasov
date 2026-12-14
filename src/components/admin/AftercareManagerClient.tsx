"use client";

import type { AftercareStep } from "@prisma/client";
import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { ImageUploadField } from "./ImageUploadField";
import { TranslateButton } from "./TranslateButton";

export function AftercareManagerClient({
  initialSteps,
}: {
  initialSteps: AftercareStep[];
}) {
  const [steps, setSteps] = useState(initialSteps);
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

  async function handleSave(step: AftercareStep) {
    setMsg(null);
    setErrorMsg(null);
    const res = await apiRequest<{
      step: AftercareStep;
      autoTranslatedCount?: number;
    }>(
      `/api/admin/aftercare/${step.id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(step),
      }
    );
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
    setMsg(`Etapa „${step.title}” a fost salvată.${extra}`);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-metallic-50">
          Ghid Aftercare
        </h1>
        <p className="mt-1 text-sm text-metallic-400">
          Editează textele, intervalele de timp și imaginile pentru cele 6 etape
          de îngrijire. Dacă lași câmpurile EN goale la salvare, sistemul le
          traduce automat din română (când serviciul AI/DeepL este activ).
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

      <div className="space-y-6">
        {steps.map((step) => (
          <StepEditor
            key={step.id}
            step={step}
            onSave={handleSave}
            onStatus={reportStatus}
          />
        ))}
      </div>
    </div>
  );
}

function StepEditor({
  step,
  onSave,
  onStatus,
}: {
  step: AftercareStep;
  onSave: (s: AftercareStep) => Promise<void>;
  onStatus: (message: string, isError?: boolean) => void;
}) {
  const [draft, setDraft] = useState(step);

  useEffect(() => {
    setDraft(step);
  }, [step]);

  return (
    <div className="metallic-surface space-y-4 p-6">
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

      <div className="flex flex-wrap items-center justify-end gap-3">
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
  );
}
