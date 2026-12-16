// Motion helpers from the ui-motion skill. Browser-only: call them from effects or event handlers.

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Scroll engine: writes how far through a tall section you are (0 to 1) into
 * its --p CSS variable. Sleeps while the section is far off screen.
 * Returns a clean-up function.
 */
export function scene(el: HTMLElement, onProgress: (p: number) => void = () => {}) {
  const set = (p: number) => {
    el.style.setProperty("--p", p.toFixed(4));
    onProgress(p);
  };
  const pin = el.querySelector<HTMLElement>(".m-pin");
  if (!pin) return () => {};
  let queued = 0;
  let near = false;
  const update = () => {
    queued = 0;
    const travel = el.offsetHeight - pin.offsetHeight;
    set(travel > 0 ? Math.min(Math.max(-el.getBoundingClientRect().top / travel, 0), 1) : 0);
  };
  const ask = () => {
    if (near && !queued) queued = requestAnimationFrame(update);
  };
  const watch = new IntersectionObserver(
    ([entry]) => {
      near = entry.isIntersecting;
      update();
    },
    { rootMargin: "100% 0px" },
  );
  watch.observe(el);
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  update();
  return () => {
    watch.disconnect();
    cancelAnimationFrame(queued);
    removeEventListener("scroll", ask);
    removeEventListener("resize", ask);
  };
}

/** True when the browser can run the card-to-dialog morph and the visitor allows motion. */
export const canMorph = () => typeof document.startViewTransition === "function" && !reducedMotion();

/**
 * Shared-element morph with View Transitions: `from` grows into whatever
 * `getTo` returns after `update` has run. Browsers without support just switch.
 */
export async function morph(from: HTMLElement, update: () => void, getTo: () => HTMLElement | null) {
  if (!canMorph()) return update();
  from.style.viewTransitionName = "m-shared";
  let to: HTMLElement | null = null;
  const t = document.startViewTransition(() => {
    from.style.viewTransitionName = "";
    update();
    to = getTo();
    if (to) to.style.viewTransitionName = "m-shared";
  });
  t.ready.catch(() => {}); // a fast second click skips this one, which is fine
  try {
    await t.finished;
  } finally {
    if (to) (to as HTMLElement).style.viewTransitionName = "";
  }
}

/** Nudge a field side to side. Always paired with a written error message. */
export function shake(el: Element | null) {
  if (!el || reducedMotion()) return;
  el.animate(
    { transform: ["none", "translateX(-5px)", "translateX(4px)", "translateX(-2px)", "none"] },
    { duration: 260, easing: "ease-out" },
  );
}
