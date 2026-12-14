"use client";

import { Languages, Loader2 } from "lucide-react";
import { useState } from "react";
import { apiRequest } from "@/lib/api-client";

interface TranslateApiResponse {
  translations: Record<string, string>;
  configured: boolean;
  provider: string | null;
  error?: string;
}

export function TranslateButton({
  fields,
  onTranslated,
  onStatus,
  label = "Tradu în EN",
  size = "md",
}: {
  fields: Record<string, string>;
  onTranslated: (translations: Record<string, string>) => void;
  onStatus?: (message: string, isError?: boolean) => void;
  label?: string;
  size?: "sm" | "md";
}) {
  const [loading, setLoading] = useState(false);

  async function handleTranslate() {
    const nonEmpty: Record<string, string> = {};
    for (const [key, value] of Object.entries(fields)) {
      if (value.trim().length > 0) {
        nonEmpty[key] = value;
      }
    }

    if (Object.keys(nonEmpty).length === 0) {
      onStatus?.("Completează mai întâi textul în română.", true);
      return;
    }

    setLoading(true);
    try {
      const res = await apiRequest<TranslateApiResponse>(
        "/api/admin/translate",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fields: nonEmpty }),
        }
      );

      if (!res.ok) {
        onStatus?.(res.error, true);
        return;
      }

      if (!res.data.configured) {
        onStatus?.(
          "Traducerea automată nu este configurată încă (lipsește AI_GATEWAY_API_KEY, DEEPL_API_KEY sau GEMINI_API_KEY). Poți completa manual câmpurile EN.",
          true
        );
        return;
      }

      const count = Object.keys(res.data.translations).length;
      if (count === 0) {
        onStatus?.(
          "Traducerea automată nu a returnat rezultate. Încearcă din nou sau completează manual.",
          true
        );
        return;
      }

      onTranslated(res.data.translations);
      onStatus?.(
        "Traducerea în engleză a fost completată. Verifică textele și apasă Salvează."
      );
    } finally {
      setLoading(false);
    }
  }

  const paddingClass =
    size === "sm" ? "px-3 py-1.5 text-[11px]" : "px-5 py-3 text-xs";

  return (
    <button
      type="button"
      onClick={handleTranslate}
      disabled={loading}
      className={`inline-flex items-center gap-2 border border-metallic-700 bg-obsidian-950 font-semibold uppercase tracking-[0.18em] text-metallic-200 transition hover:border-metallic-400 hover:text-metallic-50 disabled:opacity-60 ${paddingClass}`}
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Languages className="h-3.5 w-3.5" />
      )}
      {loading ? "Se traduce..." : label}
    </button>
  );
}
