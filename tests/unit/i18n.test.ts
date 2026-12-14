import { describe, expect, it } from "vitest";
import {
  detectLocaleFromAcceptLanguage,
  localize,
  resolveLocale,
} from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

describe("i18n Locale Detection & Dictionaries", () => {
  it("detects Romanian when ro is preferred or Accept-Language is absent", () => {
    expect(detectLocaleFromAcceptLanguage(undefined)).toBe("ro");
    expect(detectLocaleFromAcceptLanguage("")).toBe("ro");
    expect(detectLocaleFromAcceptLanguage("ro-RO,ro;q=0.9,en-US;q=0.8")).toBe(
      "ro"
    );
    expect(detectLocaleFromAcceptLanguage("ro")).toBe("ro");
  });

  it("detects English when browser/OS uses en or another non-Romanian language", () => {
    expect(detectLocaleFromAcceptLanguage("en-US,en;q=0.9")).toBe("en");
    expect(detectLocaleFromAcceptLanguage("en-GB,ro;q=0.5")).toBe("en");
    expect(detectLocaleFromAcceptLanguage("de-DE,de;q=0.9,en;q=0.8")).toBe("en");
  });

  it("lets explicit cookie override Accept-Language", () => {
    expect(resolveLocale("en", "ro-RO,ro;q=0.9")).toBe("en");
    expect(resolveLocale("ro", "en-US,en;q=0.9")).toBe("ro");
    expect(resolveLocale(undefined, "en-US,en;q=0.9")).toBe("en");
  });

  it("falls back to Romanian when English CMS field is empty", () => {
    expect(localize("Text RO", "Text EN", "en")).toBe("Text EN");
    expect(localize("Text RO", "", "en")).toBe("Text RO");
    expect(localize("Text RO", "Text EN", "ro")).toBe("Text RO");
  });

  it("keeps identical key structures between RO and EN dictionaries", () => {
    const roDict = getDictionary("ro");
    const enDict = getDictionary("en");
    expect(Object.keys(enDict)).toEqual(Object.keys(roDict));
    for (const section of Object.keys(roDict) as Array<keyof typeof roDict>) {
      expect(Object.keys(enDict[section])).toEqual(
        Object.keys(roDict[section])
      );
    }
  });
});
