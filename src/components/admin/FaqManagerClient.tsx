"use client";

import type { FaqItem } from "@prisma/client";
import { Check, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { TranslateButton } from "./TranslateButton";

export function FaqManagerClient({ initialItems }: { initialItems: FaqItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [question, setQuestion] = useState("");
  const [questionEn, setQuestionEn] = useState("");
  const [answer, setAnswer] = useState("");
  const [answerEn, setAnswerEn] = useState("");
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
    const res = await apiRequest<{
      item: FaqItem;
      autoTranslatedCount?: number;
    }>("/api/admin/faq", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question,
        questionEn,
        answer,
        answerEn,
        sortOrder: items.length + 1,
        isPublished: true,
      }),
    });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setItems((prev) => [...prev, res.data.item]);
    setQuestion("");
    setQuestionEn("");
    setAnswer("");
    setAnswerEn("");
    const extra =
      res.data.autoTranslatedCount && res.data.autoTranslatedCount > 0
        ? ` (${res.data.autoTranslatedCount} câmpuri EN traduse automat.)`
        : "";
    setMsg(`Întrebarea a fost adăugată.${extra}`);
  }

  async function handleSave(item: FaqItem) {
    setMsg(null);
    setErrorMsg(null);
    const res = await apiRequest<{
      item: FaqItem;
      autoTranslatedCount?: number;
    }>(
      `/api/admin/faq/${item.id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      }
    );
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setItems((prev) => prev.map((i) => (i.id === item.id ? res.data.item : i)));
    const extra =
      res.data.autoTranslatedCount && res.data.autoTranslatedCount > 0
        ? ` (${res.data.autoTranslatedCount} câmpuri EN traduse automat.)`
        : "";
    setMsg(`Întrebarea a fost actualizată.${extra}`);
  }

  async function handleDelete(item: FaqItem) {
    if (!window.confirm(`Ștergi întrebarea „${item.question}”?`)) return;
    setErrorMsg(null);
    const res = await apiRequest<{ ok: boolean }>(
      `/api/admin/faq/${item.id}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-metallic-50">
          Întrebări Frecvente (FAQ)
        </h1>
        <p className="mt-1 text-sm text-metallic-400">
          Editează răspunsurile sau adaugă întrebări noi. Dacă lași câmpurile EN
          goale la salvare, sistemul le traduce automat din română (când
          serviciul AI/DeepL este activ).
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
        {items.map((item) => (
          <FaqEditorRow
            key={item.id}
            item={item}
            onSave={handleSave}
            onDelete={handleDelete}
            onStatus={reportStatus}
          />
        ))}
      </div>

      <form onSubmit={handleCreate} className="metallic-surface space-y-4 p-6">
        <h2 className="font-display text-xl text-metallic-50">
          Adaugă o întrebare nouă
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            aria-label="Întrebare nouă"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Întrebarea (RO)..."
            className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          />
          <input
            type="text"
            aria-label="Întrebare nouă (EN)"
            value={questionEn}
            onChange={(e) => setQuestionEn(e.target.value)}
            placeholder="Question (EN - opțional)..."
            className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <textarea
            rows={3}
            required
            aria-label="Răspuns nou"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Răspunsul (RO)..."
            className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          />
          <textarea
            rows={3}
            aria-label="Răspuns nou (EN)"
            value={answerEn}
            onChange={(e) => setAnswerEn(e.target.value)}
            placeholder="Answer (EN - opțional)..."
            className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2.5 text-sm text-metallic-100"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <TranslateButton
            fields={{
              questionEn: question,
              answerEn: answer,
            }}
            onTranslated={(t) => {
              if (t.questionEn) setQuestionEn(t.questionEn);
              if (t.answerEn) setAnswerEn(t.answerEn);
            }}
            onStatus={reportStatus}
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 border border-metallic-300 bg-metallic-50 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-obsidian-950"
          >
            <Plus className="h-4 w-4" />
            Adaugă Întrebare
          </button>
        </div>
      </form>
    </div>
  );
}

function FaqEditorRow({
  item,
  onSave,
  onDelete,
  onStatus,
}: {
  item: FaqItem;
  onSave: (i: FaqItem) => Promise<void>;
  onDelete: (i: FaqItem) => Promise<void>;
  onStatus: (message: string, isError?: boolean) => void;
}) {
  const [draft, setDraft] = useState(item);

  useEffect(() => {
    setDraft(item);
  }, [item]);

  return (
    <div className="metallic-surface space-y-3 p-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          aria-label="Întrebare FAQ (RO)"
          value={draft.question}
          onChange={(e) => setDraft({ ...draft, question: e.target.value })}
          className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm font-medium text-metallic-100"
        />
        <input
          type="text"
          aria-label="FAQ Question (EN)"
          placeholder="Question (EN)"
          value={draft.questionEn}
          onChange={(e) => setDraft({ ...draft, questionEn: e.target.value })}
          className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm font-medium text-metallic-100"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <textarea
          rows={3}
          aria-label="Răspuns FAQ (RO)"
          value={draft.answer}
          onChange={(e) => setDraft({ ...draft, answer: e.target.value })}
          className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-200"
        />
        <textarea
          rows={3}
          aria-label="FAQ Answer (EN)"
          placeholder="Answer (EN)"
          value={draft.answerEn}
          onChange={(e) => setDraft({ ...draft, answerEn: e.target.value })}
          className="w-full border border-metallic-800 bg-obsidian-950 px-3 py-2 text-sm text-metallic-200"
        />
      </div>
      <div className="flex flex-wrap items-center gap-6 text-xs text-metallic-300">
        <label className="inline-flex items-center gap-2">
          <span>Ordine:</span>
          <input
            type="number"
            min={0}
            max={1000}
            aria-label={`Ordine întrebare ${draft.question}`}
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
            checked={draft.isPublished}
            onChange={(e) =>
              setDraft({ ...draft, isPublished: e.target.checked })
            }
          />
          Vizibilă pe site
        </label>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onDelete(item)}
          className="inline-flex items-center gap-1.5 border border-metallic-800 px-3 py-1.5 text-xs text-red-300"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Șterge
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <TranslateButton
            size="sm"
            fields={{
              questionEn: draft.question,
              answerEn: draft.answer,
            }}
            onTranslated={(t) => setDraft((prev) => ({ ...prev, ...t }))}
            onStatus={onStatus}
          />
          <button
            type="button"
            onClick={() => onSave(draft)}
            className="inline-flex items-center gap-1.5 border border-metallic-300 bg-metallic-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-obsidian-950"
          >
            <Check className="h-3.5 w-3.5" />
            Salvează
          </button>
        </div>
      </div>
    </div>
  );
}
