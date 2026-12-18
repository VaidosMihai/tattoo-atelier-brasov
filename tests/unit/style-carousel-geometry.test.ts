import { describe, expect, it } from "vitest";
import {
  computeRingMetrics,
  getCardVisualRole,
  normalizeIndex,
  shortestCircularDelta,
} from "@/components/home/styleCarouselGeometry";

describe("styleCarouselGeometry", () => {
  describe("normalizeIndex", () => {
    it("handles positive, zero, negative, and wrap-around indices", () => {
      expect(normalizeIndex(0, 7)).toBe(0);
      expect(normalizeIndex(3, 7)).toBe(3);
      expect(normalizeIndex(7, 7)).toBe(0);
      expect(normalizeIndex(10, 7)).toBe(3);
      expect(normalizeIndex(-1, 7)).toBe(6);
      expect(normalizeIndex(-8, 7)).toBe(6);
      expect(normalizeIndex(-7, 7)).toBe(0);
    });

    it("returns 0 when count is zero or negative", () => {
      expect(normalizeIndex(4, 0)).toBe(0);
      expect(normalizeIndex(-2, -3)).toBe(0);
    });
  });

  describe("shortestCircularDelta", () => {
    it("chooses the shortest signed arc across boundaries", () => {
      expect(shortestCircularDelta(6, 0, 7)).toBe(1);
      expect(shortestCircularDelta(0, 6, 7)).toBe(-1);
      expect(shortestCircularDelta(5, 1, 7)).toBe(3);
      expect(shortestCircularDelta(1, 5, 7)).toBe(-3);
      expect(shortestCircularDelta(2, 2, 7)).toBe(0);
      expect(shortestCircularDelta(0, 0, 1)).toBe(0);
    });

    it("handles virtual indices via normalization", () => {
      expect(shortestCircularDelta(13, 0, 7)).toBe(1);
      expect(shortestCircularDelta(-7, 5, 7)).toBe(-2);
    });
  });

  describe("computeRingMetrics", () => {
    it("returns responsive breakpoints for mobile, tablet, and desktop", () => {
      const mobile = computeRingMetrics(7, 390);
      expect(mobile.cardWidth).toBe(220);
      expect(mobile.cardHeight).toBe(310);
      expect(mobile.stageHeight).toBe(370);
      expect(mobile.perspective).toBe(1000);
      expect(mobile.radius).toBeGreaterThanOrEqual(200);
      expect(mobile.radius).toBeLessThanOrEqual(275);
      expect(mobile.stepAngle).toBeCloseTo(360 / 7);

      const tablet = computeRingMetrics(7, 768);
      expect(tablet.cardWidth).toBe(258);
      expect(tablet.cardHeight).toBe(360);
      expect(tablet.stageHeight).toBe(425);
      expect(tablet.perspective).toBe(1150);
      expect(tablet.radius).toBeGreaterThanOrEqual(270);
      expect(tablet.radius).toBeLessThanOrEqual(360);

      const desktop = computeRingMetrics(7, 1280);
      expect(desktop.cardWidth).toBe(290);
      expect(desktop.cardHeight).toBe(404);
      expect(desktop.stageHeight).toBe(475);
      expect(desktop.perspective).toBe(1300);
      expect(desktop.radius).toBeGreaterThanOrEqual(340);
      expect(desktop.radius).toBeLessThanOrEqual(460);
    });

    it("handles small and large item counts", () => {
      const single = computeRingMetrics(1, 1280);
      expect(single.stepAngle).toBe(0);
      expect(single.radius).toBe(0);

      const pair = computeRingMetrics(2, 1280);
      expect(pair.stepAngle).toBe(52);
      expect(pair.radius).toBeGreaterThanOrEqual(340);

      const trio = computeRingMetrics(3, 1280);
      expect(trio.stepAngle).toBe(52);

      const twelve = computeRingMetrics(12, 1280);
      expect(twelve.stepAngle).toBe(30);
      expect(twelve.radius).toBe(460);
    });
  });

  describe("getCardVisualRole", () => {
    it("classifies front, near, and rear cards accurately", () => {
      expect(getCardVisualRole(0)).toBe("front");
      expect(getCardVisualRole(1)).toBe("near");
      expect(getCardVisualRole(-1)).toBe("near");
      expect(getCardVisualRole(2)).toBe("rear");
      expect(getCardVisualRole(-2)).toBe("rear");
      expect(getCardVisualRole(3)).toBe("rear");
      expect(getCardVisualRole(-3)).toBe("rear");
    });
  });
});
