"use client";

import { useEffect, useRef } from "react";
import { reducedMotion } from "@/lib/motion";

/**
 * The capstone test result as a small 3D object that leans toward the mouse
 * (ui-motion "tilt"). Mouse only: phones and reduced-motion visitors get it still.
 */
export function HeroCard() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.classList.add("is-live");
      el.style.setProperty("--rx", String(((e.clientX - r.left) / r.width - 0.5) * 2));
      el.style.setProperty("--ry", String(((e.clientY - r.top) / r.height - 0.5) * 2));
    };
    const leave = () => {
      el.classList.remove("is-live");
      el.style.setProperty("--rx", "0");
      el.style.setProperty("--ry", "0");
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={ref} className="m-tilt py-4">
      <div className="m-tilt-body">
        {/* Back layer: the previous test sheet, peeking out behind. */}
        <div
          aria-hidden="true"
          style={{ "--z": -40 } as React.CSSProperties}
          className="translate-x-3 translate-y-3 rotate-2 rounded-xl border border-line bg-paper"
        />
        {/* Middle layer: the report itself. */}
        <aside
          aria-label="Capstone test results"
          style={{ "--z": 0 } as React.CSSProperties}
          className="rounded-xl border border-line bg-card p-6 font-mono text-sm shadow-[0_18px_40px_-24px_rgb(20_21_24/0.35)]"
        >
          <div className="text-xs text-muted">AERCS · capstone test run</div>
          <p className="mt-6 font-sans text-6xl font-extrabold tracking-tight">
            162<span className="text-muted">/162</span>
          </p>
          <p className="mt-2 text-muted">test cases passed after retest</p>
          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-4 text-xs">
            <div>
              <dt className="text-muted">Round one</dt>
              <dd className="mt-1 text-base text-ink">153 passed</dd>
            </div>
            <div>
              <dt className="text-muted">My share</dt>
              <dd className="mt-1 text-base text-ink">about half</dd>
            </div>
          </dl>
        </aside>
        {/* Front layer: the status stamp floats closest to you. */}
        <div style={{ "--z": 70 } as React.CSSProperties} className="pointer-events-none flex items-start justify-end">
          <span className="-mt-3 inline-flex sm:-mr-3 items-center gap-1.5 rounded-full bg-pass px-3 py-1.5 font-mono text-xs text-paper shadow-lg">
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
              <path
                d="M5 12.5l4.5 4.5L19 7.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            passing
          </span>
        </div>
      </div>
    </div>
  );
}
