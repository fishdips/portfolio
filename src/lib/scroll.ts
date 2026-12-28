// Scenes that follow the scroll. Browser-only: call these from effects.

import { reducedMotion } from "./motion";

const clamp = (v: number) => Math.min(Math.max(v, 0), 1);

/** 0 while the top of `el` is at `from` of the window's height or lower, 1 once it has risen to `to`. */
export function passing(el: Element, from: number, to: number): number {
  return clamp((from - el.getBoundingClientRect().top / innerHeight) / (from - to));
}

type Scene = {
  /** Where the scene should be at this scroll position. */
  goal: () => number;
  draw: (at: number) => void;
  /** Where it starts. Without one, it starts at its goal. */
  start?: number;
  /** The next frame on the way to the goal. */
  next?: (at: number, goal: number, dt: number) => number;
};

const settle = (at: number, goal: number, dt: number) =>
  Math.abs(goal - at) < 0.001 ? goal : at + (goal - at) * (1 - Math.exp(-dt * 11));

/** Draws a scene while its element is near the window. A little smoothing takes the steps out of a mouse wheel. */
export function follow(el: Element, { goal, draw, start, next = settle }: Scene): () => void {
  let at = start ?? goal();
  let to = at;
  let frame = 0;
  let last = 0;
  let near = false;

  const tick = (now: number) => {
    const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
    last = now;
    at = next(at, to, dt);
    draw(at);
    frame = at === to ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => {
    if (!near) return;
    to = goal();
    if (reducedMotion()) {
      cancelAnimationFrame(frame);
      frame = 0;
      at = to;
      draw(at);
    } else if (!frame && to !== at) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  draw(at);
  const watch = new IntersectionObserver(
    ([entry]) => {
      near = entry.isIntersecting;
      wake();
    },
    { rootMargin: "50% 0px" },
  );
  watch.observe(el);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  addEventListener("scroll", wake, { passive: true });
  addEventListener("resize", wake);
  still.addEventListener("change", wake);
  return () => {
    cancelAnimationFrame(frame);
    watch.disconnect();
    removeEventListener("scroll", wake);
    removeEventListener("resize", wake);
    still.removeEventListener("change", wake);
  };
}
