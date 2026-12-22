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
 * Computes the horizontal `scrollLeft` that centers a slide inside a scrollable track,
 * clamped safely to `[0, maxScrollLeft]`.
 */
export function computeCenteredScrollLeft(
  slideOffsetLeft: number,
  slideWidth: number,
  viewportWidth: number,
  maxScrollLeft: number
): number {
  const safeMax = Number.isFinite(maxScrollLeft) && maxScrollLeft > 0 ? maxScrollLeft : 0;
  const ideal = slideOffsetLeft - (viewportWidth - slideWidth) / 2;
  return Math.max(0, Math.min(safeMax, Math.round(ideal)));
}

/**
 * Finds the slide index closest to the horizontal center of the visible track viewport,
 * snapping cleanly to the first or last slide when near either boundary.
 */
export function findClosestSlideIndex(
  scrollLeft: number,
  viewportWidth: number,
  maxScrollLeft: number,
  slideCenters: number[]
): number {
  if (slideCenters.length <= 1) return 0;
  if (scrollLeft <= 4) return 0;
  if (maxScrollLeft > 0 && scrollLeft >= maxScrollLeft - 4) {
    return slideCenters.length - 1;
  }

  const viewportCenter = scrollLeft + viewportWidth / 2;
  let closestIndex = 0;
  let closestDistance = Number.POSITIVE_INFINITY;

  for (let i = 0; i < slideCenters.length; i += 1) {
    const distance = Math.abs(slideCenters[i] - viewportCenter);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = i;
    }
  }

  return closestIndex;
}
