import { describe, expect, it } from "vitest";
import {
  computeCenteredScrollLeft,
  findClosestSlideIndex,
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

  describe("computeCenteredScrollLeft", () => {
    it("centers middle slides accurately within track bounds", () => {
      // viewport 1440, slide width 446, offset 960 -> ideal = 960 - (1440 - 446) / 2 = 463
      expect(computeCenteredScrollLeft(960, 446, 1440, 2000)).toBe(463);
    });

    it("clamps cleanly to 0 at start and maxScrollLeft at end", () => {
      expect(computeCenteredScrollLeft(24, 446, 1440, 2000)).toBe(0);
      expect(computeCenteredScrollLeft(2900, 446, 1440, 2000)).toBe(2000);
      expect(computeCenteredScrollLeft(100, 446, 1440, 0)).toBe(0);
    });
  });

  describe("findClosestSlideIndex", () => {
    const centers = [250, 720, 1190, 1660, 2130];

    it("handles empty and single-slide arrays", () => {
      expect(findClosestSlideIndex(0, 1440, 0, [])).toBe(0);
      expect(findClosestSlideIndex(200, 1440, 0, [250])).toBe(0);
    });

    it("snaps cleanly to first and last slides near boundaries", () => {
      expect(findClosestSlideIndex(0, 1440, 940, centers)).toBe(0);
      expect(findClosestSlideIndex(3, 1440, 940, centers)).toBe(0);
      expect(findClosestSlideIndex(938, 1440, 940, centers)).toBe(4);
      expect(findClosestSlideIndex(940, 1440, 940, centers)).toBe(4);
    });

    it("selects the slide whose center is closest to the viewport center", () => {
      // viewportCenter = 470 + 720 = 1190 -> index 2
      expect(findClosestSlideIndex(470, 1440, 940, centers)).toBe(2);
      // viewportCenter = 50 + 720 = 770 -> closest to 720 (index 1)
      expect(findClosestSlideIndex(50, 1440, 940, centers)).toBe(1);
    });
  });
});
