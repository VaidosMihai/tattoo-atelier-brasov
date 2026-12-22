import { describe, expect, it } from "vitest";
import {
  ALL_OFF_MOTION_FLAGS,
  buildMapsSearchHref,
  buildWhatsAppHref,
  DEFAULT_MOTION_FLAGS,
  mergeMotionFlags,
  resolveMotionQueryOverride,
} from "@/lib/motion-pack";

describe("motion-pack helpers", () => {
  it("keeps intro curtain preloader disabled by default", () => {
    expect(DEFAULT_MOTION_FLAGS.preloader).toBe(false);
  });

  it("merges partial JSON safely into DEFAULT_MOTION_FLAGS", () => {
    expect(mergeMotionFlags(null)).toEqual(DEFAULT_MOTION_FLAGS);
    expect(mergeMotionFlags("bad")).toEqual(DEFAULT_MOTION_FLAGS);
    expect(
      mergeMotionFlags({ heroInk: false, cursor: false, unknownKey: false })
    ).toEqual({
      ...DEFAULT_MOTION_FLAGS,
      heroInk: false,
      cursor: false,
    });
    expect(mergeMotionFlags(ALL_OFF_MOTION_FLAGS)).toEqual(ALL_OFF_MOTION_FLAGS);
  });

  it("parses ?fx=on and ?fx=off query overrides", () => {
    expect(resolveMotionQueryOverride("?fx=off")).toBe("off");
    expect(resolveMotionQueryOverride("?stil=gothic&fx=0")).toBe("off");
    expect(resolveMotionQueryOverride("?fx=on")).toBe("on");
    expect(resolveMotionQueryOverride("fx=1")).toBe("on");
    expect(resolveMotionQueryOverride("?stil=gothic")).toBeNull();
  });

  it("builds WhatsApp links for real RO/international numbers and skips placeholders", () => {
    expect(buildWhatsAppHref("+40 7XX XXX XXX", "ro")).toBe("");
    expect(buildWhatsAppHref("1234", "ro")).toBe("");

    const intl = buildWhatsAppHref("+40 750 446 625", "ro");
    expect(intl.startsWith("https://wa.me/40750446625?text=")).toBe(true);

    const localMobile = buildWhatsAppHref("0750 446 625", "en");
    expect(localMobile.startsWith("https://wa.me/40750446625?text=")).toBe(true);
    expect(decodeURIComponent(localMobile)).toContain("tattoo booking");
  });

  it("builds Google Maps query URL ignoring bracketed placeholder notes", () => {
    expect(
      buildMapsSearchHref("Brașov", "[Zonă studio Brașov — Editabilă]")
    ).toBe(
      "https://www.google.com/maps/search/?api=1&query=Bra%C8%99ov%2C%20Romania"
    );

    expect(buildMapsSearchHref("Brașov", "Str. Republicii 12")).toBe(
      "https://www.google.com/maps/search/?api=1&query=Str.%20Republicii%2012%2C%20Bra%C8%99ov%2C%20Romania"
    );
  });
});
