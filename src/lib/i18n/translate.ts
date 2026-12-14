export type TranslationProviderName = "vercel-ai-gateway" | "deepl" | "gemini";

export interface TranslateBatchResult {
  translations: Record<string, string>;
  provider: TranslationProviderName | null;
  configured: boolean;
  error?: string;
}

export type FieldPair<T> = readonly [
  roKey: keyof T & string,
  enKey: keyof T & string,
];

const TRANSLATION_TIMEOUT_MS = 8000;

const SYSTEM_PROMPT = [
  "You are a professional Romanian-to-English translator for a dark gothic minimalist tattoo studio in Brașov, Romania.",
  "Translate every value in the input JSON object from Romanian into natural, idiomatic English while preserving the refined, concise tone.",
  "Strict rules:",
  "- Return ONLY a valid JSON object containing the exact same keys as the input JSON.",
  "- Preserve line breaks, bullet lists, markdown formatting, proper names, artist/brand names, 'Brașov', currency units ('RON', 'EUR'), URLs, and email addresses.",
  "- Do not add commentary, notes, explanations, or invented information.",
].join("\n");

function envTrim(key: string): string {
  return (process.env[key] ?? "").trim();
}

function getVercelGatewayToken(): string {
  const apiKey = envTrim("AI_GATEWAY_API_KEY");
  if (apiKey) return apiKey;
  const allowOidc =
    process.env.VERCEL === "1" || process.env.AI_GATEWAY_USE_OIDC === "true";
  if (allowOidc) {
    return envTrim("VERCEL_OIDC_TOKEN");
  }
  return "";
}

export function getActiveTranslationProvider(): TranslationProviderName | null {
  if (envTrim("AUTO_TRANSLATE_ENABLED").toLowerCase() === "false") {
    return null;
  }
  if (getVercelGatewayToken()) {
    return "vercel-ai-gateway";
  }
  if (envTrim("DEEPL_API_KEY")) {
    return "deepl";
  }
  if (envTrim("GEMINI_API_KEY")) {
    return "gemini";
  }
  return null;
}

export function isAutoTranslationConfigured(): boolean {
  return getActiveTranslationProvider() !== null;
}

function stripJsonCodeFence(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

function extractValidatedTranslations(
  rawJsonText: string,
  expectedKeys: string[]
): Record<string, string> {
  const cleaned = stripJsonCodeFence(rawJsonText);
  const parsed: unknown = JSON.parse(cleaned);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Translation response is not a JSON object.");
  }
  const obj = parsed as Record<string, unknown>;
  const result: Record<string, string> = {};
  for (const key of expectedKeys) {
    const val = obj[key];
    if (typeof val === "string" && val.trim().length > 0) {
      result[key] = val.trim();
    }
  }
  return result;
}

async function translateViaVercelAiGateway(
  entries: Array<[string, string]>
): Promise<Record<string, string>> {
  const token = getVercelGatewayToken();
  const model =
    envTrim("AI_GATEWAY_MODEL") ||
    envTrim("TRANSLATION_MODEL") ||
    "google/gemini-2.5-flash";
  const payloadInput = Object.fromEntries(entries);

  const response = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: JSON.stringify(payloadInput),
        },
      ],
    }),
    signal: AbortSignal.timeout(TRANSLATION_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`AI Gateway responded with status ${response.status}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string | null } }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new Error("AI Gateway returned an empty completion.");
  }

  return extractValidatedTranslations(
    content,
    entries.map(([k]) => k)
  );
}

async function translateViaDeepL(
  entries: Array<[string, string]>
): Promise<Record<string, string>> {
  const apiKey = envTrim("DEEPL_API_KEY");
  const isFree = apiKey.endsWith(":fx");
  const endpoint = isFree
    ? "https://api-free.deepl.com/v2/translate"
    : "https://api.deepl.com/v2/translate";

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `DeepL-Auth-Key ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: entries.map(([, val]) => val),
      source_lang: "RO",
      target_lang: "EN-US",
    }),
    signal: AbortSignal.timeout(TRANSLATION_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`DeepL responded with status ${response.status}`);
  }

  const data = (await response.json()) as {
    translations?: Array<{ text?: string }>;
  };
  const list = data.translations;
  if (!Array.isArray(list)) {
    throw new Error("DeepL response missing translations array.");
  }

  const result: Record<string, string> = {};
  entries.forEach(([key], idx) => {
    const text = list[idx]?.text;
    if (typeof text === "string" && text.trim().length > 0) {
      result[key] = text.trim();
    }
  });
  return result;
}

async function translateViaGemini(
  entries: Array<[string, string]>
): Promise<Record<string, string>> {
  const apiKey = envTrim("GEMINI_API_KEY");
  const model = envTrim("GEMINI_TRANSLATION_MODEL") || "gemini-2.5-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const payloadInput = Object.fromEntries(entries);

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `${SYSTEM_PROMPT}\n\nInput JSON:\n${JSON.stringify(payloadInput)}`,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
      },
    }),
    signal: AbortSignal.timeout(TRANSLATION_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`Gemini responded with status ${response.status}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (typeof content !== "string" || !content.trim()) {
    throw new Error("Gemini returned an empty response.");
  }

  return extractValidatedTranslations(
    content,
    entries.map(([k]) => k)
  );
}

export async function translateRoToEnBatch(
  fields: Record<string, string>
): Promise<TranslateBatchResult> {
  const provider = getActiveTranslationProvider();
  const entries = Object.entries(fields).filter(
    ([key, value]) => key.trim().length > 0 && value.trim().length > 0
  );

  if (entries.length === 0) {
    return {
      translations: {},
      provider,
      configured: provider !== null,
    };
  }

  if (!provider) {
    return {
      translations: {},
      provider: null,
      configured: false,
    };
  }

  try {
    let translations: Record<string, string> = {};
    if (provider === "vercel-ai-gateway") {
      translations = await translateViaVercelAiGateway(entries);
    } else if (provider === "deepl") {
      translations = await translateViaDeepL(entries);
    } else {
      translations = await translateViaGemini(entries);
    }

    return {
      translations,
      provider,
      configured: true,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown translation error";
    console.warn(`[i18n/translate] ${provider} failed: ${message}`);
    return {
      translations: {},
      provider,
      configured: true,
      error: message,
    };
  }
}

export async function fillMissingEnglishFields<T extends Record<string, unknown>>(
  data: T,
  pairs: readonly FieldPair<T>[]
): Promise<{ data: T; translatedKeys: string[] }> {
  const toTranslate: Record<string, string> = {};

  for (const [roKey, enKey] of pairs) {
    const roVal = data[roKey];
    const enVal = data[enKey];
    const hasRo = typeof roVal === "string" && roVal.trim().length > 0;
    const isEnBlank =
      typeof enVal === "string" ? enVal.trim().length === 0 : !enVal;

    if (hasRo && isEnBlank) {
      toTranslate[enKey] = roVal;
    }
  }

  if (Object.keys(toTranslate).length === 0) {
    return { data, translatedKeys: [] };
  }

  const result = await translateRoToEnBatch(toTranslate);
  const translatedEntries = Object.entries(result.translations).filter(
    ([, val]) => val.trim().length > 0
  );

  if (translatedEntries.length === 0) {
    return { data, translatedKeys: [] };
  }

  const next = { ...data } as Record<string, unknown>;
  const translatedKeys: string[] = [];
  for (const [enKey, translated] of translatedEntries) {
    next[enKey] = translated;
    translatedKeys.push(enKey);
  }

  return {
    data: next as T,
    translatedKeys,
  };
}

export const SITE_SETTINGS_EN_PAIRS = [
  ["artistName", "artistNameEn"],
  ["studioName", "studioNameEn"],
  ["heroTagline", "heroTaglineEn"],
  ["heroSubtitle", "heroSubtitleEn"],
  ["aboutShortTitle", "aboutShortTitleEn"],
  ["aboutShortText", "aboutShortTextEn"],
  ["aboutPassionText", "aboutPassionTextEn"],
  ["aboutStylesSummary", "aboutStylesSummaryEn"],
  ["aboutLongBio", "aboutLongBioEn"],
  ["aboutExperience", "aboutExperienceEn"],
  ["aboutTechniques", "aboutTechniquesEn"],
  ["aboutPhilosophy", "aboutPhilosophyEn"],
  ["aboutWorkflow", "aboutWorkflowEn"],
  ["pricingDisclaimer", "pricingDisclaimerEn"],
  ["addressNote", "addressNoteEn"],
] as const;

export const CATEGORY_EN_PAIRS = [
  ["name", "nameEn"],
  ["shortDescription", "shortDescriptionEn"],
  ["techniquesDescription", "techniquesDescriptionEn"],
  ["processDescription", "processDescriptionEn"],
] as const;

export const TATTOO_WORK_EN_PAIRS = [
  ["title", "titleEn"],
  ["description", "descriptionEn"],
  ["bodyZone", "bodyZoneEn"],
  ["sessionDuration", "sessionDurationEn"],
] as const;

export const PRICING_TIER_EN_PAIRS = [
  ["name", "nameEn"],
  ["priceLabel", "priceLabelEn"],
  ["durationEstimate", "durationEstimateEn"],
  ["description", "descriptionEn"],
  ["includesText", "includesTextEn"],
] as const;

export const AFTERCARE_STEP_EN_PAIRS = [
  ["title", "titleEn"],
  ["timeframe", "timeframeEn"],
  ["summary", "summaryEn"],
  ["details", "detailsEn"],
  ["doList", "doListEn"],
  ["dontList", "dontListEn"],
] as const;

export const REVIEW_EN_PAIRS = [
  ["clientName", "clientNameEn"],
  ["content", "contentEn"],
  ["styleLabel", "styleLabelEn"],
] as const;

export const FAQ_ITEM_EN_PAIRS = [
  ["question", "questionEn"],
  ["answer", "answerEn"],
] as const;
