import { describe, expect, it } from "vitest";
import { getDictionary } from "@/lib/i18n/dictionaries";
import {
  buildLegacyBookingRedirect,
  isNavRouteActive,
  PUBLIC_NAV_ROUTES,
} from "@/lib/navigation";

describe("navigation & hub helpers", () => {
  it("defines strictly real routes without homepage hash anchors", () => {
    expect(PUBLIC_NAV_ROUTES.map((r) => r.href)).toEqual([
      "/",
      "/despre-mine",
      "/portofoliu",
      "/preturi",
      "/aftercare",
      "/contact",
    ]);
    for (const route of PUBLIC_NAV_ROUTES) {
      expect(route.href).not.toContain("#");
    }
  });

  it("computes active nav route accurately including nested style routes", () => {
    expect(isNavRouteActive("/", "/")).toBe(true);
    expect(isNavRouteActive("/portofoliu", "/")).toBe(false);
    expect(isNavRouteActive("/portofoliu", "/portofoliu")).toBe(true);
    expect(isNavRouteActive("/portofoliu/gothic", "/portofoliu")).toBe(true);
    expect(isNavRouteActive("/portofoliu-extra", "/portofoliu")).toBe(false);
    expect(isNavRouteActive("/despre-mine", "/despre-mine")).toBe(true);
    expect(isNavRouteActive("/preturi", "/preturi")).toBe(true);
    expect(isNavRouteActive("/aftercare", "/aftercare")).toBe(true);
    expect(isNavRouteActive("/contact", "/contact")).toBe(true);
  });

  it("builds legacy homepage booking redirects when query params are present", () => {
    expect(buildLegacyBookingRedirect({})).toBeNull();
    expect(
      buildLegacyBookingRedirect({ marime: "  ", stil: "", ref: undefined })
    ).toBeNull();
    expect(buildLegacyBookingRedirect({ marime: "tier-123" })).toBe(
      "/programare?marime=tier-123"
    );
    expect(
      buildLegacyBookingRedirect({
        marime: "tier-med",
        stil: "gothic",
        ref: "Cross piece",
      })
    ).toBe("/programare?marime=tier-med&stil=gothic&ref=Cross+piece");
  });

  it("populates homeHub and footer.links.contact in both RO and EN dictionaries", () => {
    for (const locale of ["ro", "en"] as const) {
      const dict = getDictionary(locale);
      expect(dict.footer.links.contact.trim().length).toBeGreaterThan(0);
      for (const value of Object.values(dict.homeHub)) {
        expect(value.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
