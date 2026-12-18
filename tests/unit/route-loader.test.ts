import { describe, expect, it } from "vitest";
import {
  type RouteClickOptions,
  shouldTriggerRouteLoader,
} from "@/lib/route-loader";

const baseOpts: RouteClickOptions = {
  skipLoader: false,
  button: 0,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  targetAttr: null,
  hasDownload: false,
};

describe("shouldTriggerRouteLoader", () => {
  it("triggers for cross-route internal navigation", () => {
    expect(
      shouldTriggerRouteLoader(
        "https://tattoo-atelier-brasov.vercel.app/",
        "/despre-mine",
        baseOpts
      )
    ).toBe(true);
    expect(
      shouldTriggerRouteLoader(
        "https://tattoo-atelier-brasov.vercel.app/",
        "/portofoliu/gothic",
        baseOpts
      )
    ).toBe(true);
    expect(
      shouldTriggerRouteLoader(
        "https://tattoo-atelier-brasov.vercel.app/preturi",
        "/programare?marime=small",
        baseOpts
      )
    ).toBe(true);
  });

  it("triggers when only query string changes on the same pathname", () => {
    expect(
      shouldTriggerRouteLoader(
        "https://tattoo-atelier-brasov.vercel.app/programare",
        "/programare?stil=gothic",
        baseOpts
      )
    ).toBe(true);
  });

  it("skips same-page hashes and identical routes", () => {
    expect(
      shouldTriggerRouteLoader(
        "https://tattoo-atelier-brasov.vercel.app/",
        "/#programare",
        baseOpts
      )
    ).toBe(false);
    expect(
      shouldTriggerRouteLoader(
        "https://tattoo-atelier-brasov.vercel.app/portofoliu",
        "#top",
        baseOpts
      )
    ).toBe(false);
    expect(
      shouldTriggerRouteLoader(
        "https://tattoo-atelier-brasov.vercel.app/",
        "/",
        baseOpts
      )
    ).toBe(false);
  });

  it("skips external links and non-navigation protocols", () => {
    expect(
      shouldTriggerRouteLoader(
        "https://tattoo-atelier-brasov.vercel.app/",
        "https://instagram.com/bobiink",
        baseOpts
      )
    ).toBe(false);
    expect(
      shouldTriggerRouteLoader(
        "https://tattoo-atelier-brasov.vercel.app/",
        "tel:+40750446625",
        baseOpts
      )
    ).toBe(false);
    expect(
      shouldTriggerRouteLoader(
        "https://tattoo-atelier-brasov.vercel.app/",
        "mailto:contact@bobiink.ro",
        baseOpts
      )
    ).toBe(false);
    expect(
      shouldTriggerRouteLoader(
        "https://tattoo-atelier-brasov.vercel.app/",
        "javascript:void(0)",
        baseOpts
      )
    ).toBe(false);
  });

  it("skips opted-out clicks, modified clicks, non-left buttons, blank targets, and downloads", () => {
    const url = "https://tattoo-atelier-brasov.vercel.app/";
    expect(
      shouldTriggerRouteLoader(url, "/portofoliu", {
        ...baseOpts,
        skipLoader: true,
      })
    ).toBe(false);
    expect(
      shouldTriggerRouteLoader(url, "/portofoliu", {
        ...baseOpts,
        skipLoader: false,
      })
    ).toBe(true);
    expect(
      shouldTriggerRouteLoader(url, "/portofoliu", { ...baseOpts, button: 1 })
    ).toBe(false);
    expect(
      shouldTriggerRouteLoader(url, "/portofoliu", { ...baseOpts, ctrlKey: true })
    ).toBe(false);
    expect(
      shouldTriggerRouteLoader(url, "/portofoliu", { ...baseOpts, metaKey: true })
    ).toBe(false);
    expect(
      shouldTriggerRouteLoader(url, "/portofoliu", {
        ...baseOpts,
        shiftKey: true,
      })
    ).toBe(false);
    expect(
      shouldTriggerRouteLoader(url, "/portofoliu", { ...baseOpts, altKey: true })
    ).toBe(false);
    expect(
      shouldTriggerRouteLoader(url, "/portofoliu", {
        ...baseOpts,
        targetAttr: "_blank",
      })
    ).toBe(false);
    expect(
      shouldTriggerRouteLoader(url, "/portofoliu", {
        ...baseOpts,
        hasDownload: true,
      })
    ).toBe(false);
  });
});
