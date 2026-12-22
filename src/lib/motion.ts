// Small motion helpers. Browser-only: call them from effects or event handlers.

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Nudge a field side to side. Always paired with a written error message. */
export function shake(el: Element | null) {
  if (!el || reducedMotion()) return;
  el.animate(
    { transform: ["none", "translateX(-5px)", "translateX(4px)", "translateX(-2px)", "none"] },
    { duration: 260, easing: "ease-out" },
  );
}
