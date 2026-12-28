// The arithmetic behind the selection box. No browser code, so tests can cover it.

export type Rect = { x: number; y: number; w: number; h: number };

const clamp = (v: number) => Math.min(Math.max(v, 0), 1);
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * Puts the stops in order with room between them, also where the page is too short to scroll each
 * one up to the usual line. `end` is as far as the page scrolls.
 */
export function inOrder(wanted: number[], end: number): number[] {
  const reached = [...wanted];
  for (let i = 1; i < reached.length; i++) reached[i] = Math.max(reached[i], reached[i - 1] + 24);
  for (let i = reached.length - 1, last = end - 8; i > 0; i--, last -= 24) reached[i] = Math.min(reached[i], last);
  return reached;
}

/**
 * How far along its stops the box is at this scroll position: 2 is resting at stop 2, 2.5 is halfway
 * to stop 3. `reached` holds the scroll position at which each stop is reached, in page order.
 * The box rests, then travels during the last part of the way, so it lands as the next thing arrives.
 */
export function along(scroll: number, reached: number[], view: number): number {
  let i = 0;
  while (i + 1 < reached.length && reached[i + 1] <= scroll) i++;
  if (i + 1 >= reached.length) return i;
  const way = reached[i + 1] - Math.max(reached[i], 0);
  // Lines of one list are close together: there it hops, so each line has its moment.
  const travel = Math.max(way < view * 0.25 ? way * 0.35 : Math.min(way * 0.8, view * 0.4), 1);
  return i + clamp((scroll - (reached[i + 1] - travel)) / travel);
}

/** The box between two stops. It leans into the turn: sideways and size first, then the drop. */
export function between(a: Rect, b: Rect, t: number): Rect {
  const across = smooth(clamp(t * 1.15));
  const down = smooth(t);
  const mix = (from: number, to: number, k: number) => from + (to - from) * k;
  return {
    x: mix(a.x, b.x, across),
    y: mix(a.y, b.y, down),
    w: mix(a.w, b.w, across),
    h: mix(a.h, b.h, down),
  };
}
