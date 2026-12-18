export type CardVisualRole = "front" | "near" | "rear";

export interface RingMetrics {
  cardWidth: number;
  cardHeight: number;
  radius: number;
  stepAngle: number;
  stageHeight: number;
  perspective: number;
}

/**
 * Wraps an arbitrary integer index into `[0, count - 1]`.
 */
export function normalizeIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  const wrapped = ((index % count) + count) % count;
  return wrapped === 0 ? 0 : wrapped;
}

/**
 * Returns the shortest signed step delta along a circular ring of `count` items.
 */
export function shortestCircularDelta(
  fromIndex: number,
  toIndex: number,
  count: number
): number {
  if (count <= 1) return 0;
  const from = normalizeIndex(fromIndex, count);
  const to = normalizeIndex(toIndex, count);
  let delta = to - from;
  if (delta > count / 2) {
    delta -= count;
  } else if (delta < -count / 2) {
    delta += count;
  }
  return delta === 0 ? 0 : delta;
}

/**
 * Computes responsive 3D cylinder geometry metrics from item count and stage width.
 */
export function computeRingMetrics(
  count: number,
  stageWidth: number
): RingMetrics {
  const safeWidth = Number.isFinite(stageWidth) && stageWidth > 0 ? stageWidth : 1024;

  let cardWidth: number;
  let cardHeight: number;
  let stageHeight: number;
  let perspective: number;
  let minRadius: number;
  let maxRadius: number;

  if (safeWidth < 640) {
    cardWidth = Math.min(286, Math.max(250, Math.round(safeWidth * 0.72)));
    cardHeight = Math.round(cardWidth * 1.42);
    stageHeight = cardHeight + 48;
    perspective = 1100;
    minRadius = 245;
    maxRadius = 325;
  } else if (safeWidth < 1024) {
    cardWidth = 310;
    cardHeight = 440;
    stageHeight = 500;
    perspective = 1250;
    minRadius = 320;
    maxRadius = 420;
  } else {
    cardWidth = 350;
    cardHeight = 490;
    stageHeight = 560;
    perspective = 1450;
    minRadius = 400;
    maxRadius = 540;
  }

  const stepAngle = count <= 1 ? 0 : count < 4 ? 52 : 360 / count;

  let radius = 0;
  if (count > 1) {
    const rawRadius =
      Math.round(cardWidth / 2 / Math.tan(Math.PI / Math.max(count, 5))) +
      Math.round(cardWidth * 0.28);
    radius = Math.min(maxRadius, Math.max(minRadius, rawRadius));
  }

  return {
    cardWidth,
    cardHeight,
    radius,
    stepAngle,
    stageHeight,
    perspective,
  };
}

/**
 * Classifies a card relative to the active front position by its circular delta.
 */
export function getCardVisualRole(delta: number): CardVisualRole {
  const absDelta = Math.abs(delta);
  if (absDelta === 0) return "front";
  if (absDelta === 1) return "near";
  return "rear";
}
