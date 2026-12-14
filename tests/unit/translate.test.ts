import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  FAQ_ITEM_EN_PAIRS,
  fillMissingEnglishFields,
  getActiveTranslationProvider,
  translateRoToEnBatch,
} from "@/lib/i18n/translate";

const ENV_KEYS = [
  "AUTO_TRANSLATE_ENABLED",
  "AI_GATEWAY_API_KEY",
  "AI_GATEWAY_MODEL",
  "AI_GATEWAY_USE_OIDC",
  "TRANSLATION_MODEL",
  "VERCEL",
  "VERCEL_OIDC_TOKEN",
  "DEEPL_API_KEY",
  "GEMINI_API_KEY",
  "GEMINI_TRANSLATION_MODEL",
] as const;

describe("RO -> EN CMS Auto-Translation Service", () => {
  const originalEnv: Partial<Record<(typeof ENV_KEYS)[number], string>> = {};

  beforeEach(() => {
    for (const key of ENV_KEYS) {
      originalEnv[key] = process.env[key];
      delete process.env[key];
    }
    vi.restoreAllMocks();
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (originalEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = originalEnv[key];
      }
    }
    vi.unstubAllGlobals();
  });

  it("ignores local VERCEL_OIDC_TOKEN when VERCEL !== '1' unless explicitly opted in", () => {
    process.env.VERCEL_OIDC_TOKEN = "stale-local-oidc-token";
    expect(getActiveTranslationProvider()).toBeNull();

    process.env.VERCEL = "1";
    expect(getActiveTranslationProvider()).toBe("vercel-ai-gateway");

    delete process.env.VERCEL;
    process.env.AI_GATEWAY_USE_OIDC = "true";
    expect(getActiveTranslationProvider()).toBe("vercel-ai-gateway");
  });

  it("returns configured: false and skips fetch when no provider is configured", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const result = await translateRoToEnBatch({ nameEn: "Realism întunecat" });
    expect(result.configured).toBe(false);
    expect(result.provider).toBeNull();
    expect(result.translations).toEqual({});
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("respects AUTO_TRANSLATE_ENABLED=false even when API keys exist", async () => {
    process.env.AUTO_TRANSLATE_ENABLED = "false";
    process.env.AI_GATEWAY_API_KEY = "gw-test-key";
    expect(getActiveTranslationProvider()).toBeNull();

    const result = await translateRoToEnBatch({ titleEn: "Lup gotic" });
    expect(result.configured).toBe(false);
    expect(result.translations).toEqual({});
  });

  it("translates via Vercel AI Gateway and parses JSON response", async () => {
    process.env.AI_GATEWAY_API_KEY = "gw-test-key";
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  questionEn: "How long does a session take?",
                  answerEn: "Between 2 and 6 hours depending on detail.",
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const res = await translateRoToEnBatch({
      questionEn: "Cât durează o sesiune?",
      answerEn: "Între 2 și 6 ore în funcție de detalii.",
    });

    expect(res.configured).toBe(true);
    expect(res.provider).toBe("vercel-ai-gateway");
    expect(res.translations).toEqual({
      questionEn: "How long does a session take?",
      answerEn: "Between 2 and 6 hours depending on detail.",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "https://ai-gateway.vercel.sh/v1/chat/completions"
    );
  });

  it("translates via DeepL free (:fx) and pro endpoints", async () => {
    process.env.DEEPL_API_KEY = "deepl-key-123:fx";
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          translations: [{ text: "Gothic Architecture" }],
        }),
        { status: 200 }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const resFree = await translateRoToEnBatch({ nameEn: "Arhitectură gotică" });
    expect(resFree.provider).toBe("deepl");
    expect(resFree.translations.nameEn).toBe("Gothic Architecture");
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "https://api-free.deepl.com/v2/translate"
    );

    process.env.DEEPL_API_KEY = "deepl-pro-key";
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          translations: [{ text: "Fine Line" }],
        }),
        { status: 200 }
      )
    );
    const resPro = await translateRoToEnBatch({ nameEn: "Linie fină" });
    expect(resPro.translations.nameEn).toBe("Fine Line");
    expect(fetchMock.mock.calls[1]?.[0]).toBe(
      "https://api.deepl.com/v2/translate"
    );
  });

  it("translates via Gemini API and strips accidental markdown fences", async () => {
    process.env.GEMINI_API_KEY = "gemini-test-key";
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: '```json\n{"titleEn": "Obsidian Raven"}\n```',
                  },
                ],
              },
            },
          ],
        }),
        { status: 200 }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const res = await translateRoToEnBatch({ titleEn: "Corb Obsidian" });
    expect(res.provider).toBe("gemini");
    expect(res.translations).toEqual({ titleEn: "Obsidian Raven" });
  });

  it("fillMissingEnglishFields translates ONLY blank EN fields and preserves manual EN edits", async () => {
    process.env.AI_GATEWAY_API_KEY = "gw-test-key";
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  answerEn: "Auto-translated answer in English.",
                }),
              },
            },
          ],
        }),
        { status: 200 }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const input = {
      question: "Pot aduce propriul design?",
      questionEn: "My custom English question",
      answer: "Desigur, adaptăm schița împreună.",
      answerEn: "",
      sortOrder: 1,
      isPublished: true,
    };

    const { data, translatedKeys } = await fillMissingEnglishFields(
      input,
      FAQ_ITEM_EN_PAIRS
    );

    expect(data.questionEn).toBe("My custom English question");
    expect(data.answerEn).toBe("Auto-translated answer in English.");
    expect(translatedKeys).toEqual(["answerEn"]);

    const sentBody = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    const sentUserPayload = JSON.parse(sentBody.messages[1].content);
    expect(sentUserPayload).toEqual({
      answerEn: "Desigur, adaptăm schița împreună.",
    });
  });

  it("fails gracefully without throwing when fetch fails or returns malformed JSON", async () => {
    process.env.AI_GATEWAY_API_KEY = "gw-test-key";
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network down")));

    const input = {
      question: "Este necesar un avans?",
      questionEn: "",
      answer: "Da, pentru confirmarea datei.",
      answerEn: "",
    };

    const { data, translatedKeys } = await fillMissingEnglishFields(
      input,
      FAQ_ITEM_EN_PAIRS
    );
    expect(data).toEqual(input);
    expect(translatedKeys).toEqual([]);
    expect(warnSpy).toHaveBeenCalled();

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            choices: [{ message: { content: "NOT VALID JSON" } }],
          }),
          { status: 200 }
        )
      )
    );

    const malformedRes = await translateRoToEnBatch({ questionEn: "Test" });
    expect(malformedRes.translations).toEqual({});
    expect(malformedRes.error).toBeDefined();
  });
});
