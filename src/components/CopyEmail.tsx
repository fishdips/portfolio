"use client";

import { useRef } from "react";
import { reducedMotion } from "@/lib/motion";

/** Rows glide to their new places when the list changes (ui-motion "reorder"). */
function flip(list: HTMLElement, change: () => void, duration = 240) {
  const before = new Map([...list.children].map((el) => [el, el.getBoundingClientRect()]));
  for (const el of list.children) for (const a of el.getAnimations()) if (a.id === "m-flip") a.cancel();
  change();
  const still = reducedMotion();
  const easing = "cubic-bezier(0.22, 1, 0.36, 1)";
  for (const el of list.children) {
    const from = before.get(el);
    if (!from) {
      el.animate(
        { opacity: [0, 1], transform: [still ? "none" : "translateY(12px)", "none"] },
        { id: "m-flip", duration, easing },
      );
      continue;
    }
    if (still) continue;
    const to = el.getBoundingClientRect();
    const x = from.left - to.left;
    const y = from.top - to.top;
    if (x || y) el.animate({ transform: [`translate(${x}px, ${y}px)`, "none"] }, { id: "m-flip", duration, easing });
  }
}

/** A short message in the corner that confirms an action (ui-motion "toast"). */
function toast(list: HTMLElement, text: string, ms = 3000) {
  const li = document.createElement("li");
  li.textContent = text;
  flip(list, () => list.append(li));
  let timer = 0;
  const close = async () => {
    clearTimeout(timer);
    if (!li.isConnected) return;
    const x = reducedMotion() ? "none" : "translateX(24px)";
    await li.animate(
      { opacity: [1, 0], transform: ["none", x] },
      { duration: 160, easing: "ease-in", fill: "forwards" },
    ).finished;
    flip(list, () => li.remove());
  };
  const start = () => {
    timer = window.setTimeout(close, ms);
  };
  li.addEventListener("pointerenter", () => clearTimeout(timer));
  li.addEventListener("pointerleave", start);
  start();
}

/** The email as a mailto link, plus a button that copies it and says so. */
export function CopyEmail({ email }: { email: string }) {
  const toasts = useRef<HTMLOListElement>(null);

  const copy = async () => {
    if (!toasts.current) return;
    try {
      await navigator.clipboard.writeText(email);
      toast(toasts.current, "Email copied");
    } catch {
      toast(toasts.current, "Couldn't copy. Select the address instead.");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a href={`mailto:${email}`} className="font-semibold underline-offset-4 hover:text-pass hover:underline">
        {email}
      </a>
      <button
        type="button"
        onClick={copy}
        className="m-press rounded-full border border-line px-3 py-1 font-mono text-xs text-muted hover:border-ink hover:text-ink"
      >
        Copy
      </button>
      <ol ref={toasts} className="m-toasts" role="status" aria-live="polite" />
    </div>
  );
}
