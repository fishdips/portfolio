"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { along, between, inOrder, type Rect } from "@/lib/scenes/selector";
import { useBench } from "./bench/Bench";

const GAP = 7; // pixels between a thing and the box around it

/**
 * The selection box around "break it." comes loose when you scroll, and travels through the page:
 * it becomes the frame of each project and ends at the contact form. Mark a stop with
 * data-stop="Name". It is decoration, so without script or motion nothing is missing.
 */
export function Selector() {
  const place = useRef<HTMLSpanElement>(null);
  const path = usePathname();
  const { mode } = useBench();

  useEffect(() => {
    const root = place.current?.parentElement;
    const stops = [...document.querySelectorAll<HTMLElement>("[data-stop]")];
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    if (!root || mode === "test" || stops.length < 2) return;

    // Made by hand instead of by React, because it moves from one parent to another.
    const box = document.createElement("div");
    box.className = "sel";
    box.ariaHidden = "true";
    box.dataset.bench = "";
    box.innerHTML = "<i></i><i></i><i></i><i></i>";
    const tag = box.appendChild(document.createElement("span"));
    tag.className = "sel-tag";

    let at = -1;
    let goal = 0;
    let frame = 0;
    let last = 0;
    let pause = 0;
    let resting: HTMLElement | null = null;

    const gap = (el: HTMLElement) => Number(el.dataset.stopGap ?? GAP);
    const rectOf = (el: HTMLElement): Rect => {
      const r = el.getBoundingClientRect();
      const origin = root.getBoundingClientRect();
      const g = gap(el);
      return { x: r.left - origin.left - g, y: r.top - origin.top - g, w: r.width + g * 2, h: r.height + g * 2 };
    };
    const name = (el: HTMLElement) => {
      const { stop, stopSize } = el.dataset;
      const size = stopSize ?? `${Math.round(el.offsetWidth)} × ${Math.round(el.offsetHeight)}`;
      const text = stop ? `${stop} ${size}`.trim() : "";
      if (tag.textContent !== text) tag.textContent = text;
    };

    const rest = (el: HTMLElement) => {
      if (resting === el) return;
      release();
      resting = el;
      delete box.dataset.moving;
      const g = gap(el);
      const inset = [el.clientTop, el.clientLeft].map((line) => `${-(line + g)}px`).join(" ");
      box.style.cssText = `inset: ${inset}`;
      box.dataset.tag = el.dataset.stopTag ?? "above";
      name(el);
      el.append(box);
      el.dataset.selected = "";
      sizes.observe(el);
    };
    const release = () => {
      if (!resting) return;
      delete resting.dataset.selected;
      sizes.unobserve(resting);
      resting = null;
    };
    const sizes = new ResizeObserver(() => resting && name(resting));

    const draw = () => {
      const i = Math.floor(at);
      if (at === i) return rest(stops[i]);
      const r = between(rectOf(stops[i]), rectOf(stops[i + 1]), at - i);
      if (resting || !box.isConnected) {
        release();
        root.append(box);
        box.dataset.moving = "";
      }
      // On the way it shows its own size, and takes the color of the ground its middle is over.
      const ground = stops[i + 1].closest(".field, article, section") ?? stops[i + 1];
      const arrived = r.y + r.h / 2 > rectOf(ground as HTMLElement).y;
      const near = stops[arrived ? i + 1 : i];
      box.style.cssText = `left:0;top:0;width:${r.w}px;height:${r.h}px;translate:${r.x}px ${r.y}px`;
      box.style.setProperty("--sel", getComputedStyle(near).getPropertyValue("--sel"));
      box.style.setProperty("--mark", getComputedStyle(near).getPropertyValue("--mark") || "#fff");
      const named = stops[i].dataset.stop || stops[i + 1].dataset.stop;
      tag.textContent = named ? `${Math.round(r.w)} × ${Math.round(r.h)}` : "";
    };

    const measure = () => {
      const view = innerHeight;
      const end = document.documentElement.scrollHeight - view;
      const wanted = stops.map((el) => {
        const anchor = el.closest("[data-stop-from]") ?? el;
        const { top, height } = anchor.getBoundingClientRect();
        return top + scrollY + Math.min(height / 2, view * 0.3) - view * 0.66;
      });
      return end > 0 ? along(scrollY, inOrder(wanted, end), view) : 0;
    };

    const tick = (now: number) => {
      // A frame can carry a time from just before it was asked for.
      const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
      last = now;
      // A jump from the menu doesn't fly past every stop, only the last one before it.
      if (Math.abs(goal - at) > 1.7) at = goal - Math.sign(goal - at) * 1.7;
      at = Math.abs(goal - at) < 0.004 ? goal : at + (goal - at) * (1 - Math.exp(-dt * 13));
      draw();
      frame = at === goal ? 0 : requestAnimationFrame(tick);
    };
    const run = () => {
      if (frame || goal === at) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      clearTimeout(pause);
      if (still.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        release();
        box.remove();
        at = -1;
        return;
      }
      goal = measure();
      // When the page stops moving, the box doesn't stay hanging between two things.
      pause = window.setTimeout(() => {
        goal = Math.round(goal);
        run();
      }, 180);
      if (at < 0) {
        at = Math.round(goal);
        draw();
      } else run();
    };

    wake();
    // Pictures and fonts that arrive late, and sections that grow, move the stops.
    const page = new ResizeObserver(wake);
    page.observe(root);
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    still.addEventListener("change", wake);
    return () => {
      clearTimeout(pause);
      cancelAnimationFrame(frame);
      page.disconnect();
      sizes.disconnect();
      release();
      box.remove();
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
      still.removeEventListener("change", wake);
    };
  }, [mode, path]);

  return <span ref={place} hidden />;
}
