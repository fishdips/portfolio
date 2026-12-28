"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "@/lib/motion";
import { Handle } from "./bench/Handle";

/** The store, photographed at five window widths. */
const shots = [
  { at: 390, width: 620, height: 1876, name: "phone" },
  { at: 640, width: 900, height: 1659, name: "small tablet" },
  { at: 834, width: 1100, height: 1556, name: "tablet" },
  { at: 1024, width: 1240, height: 1041, name: "small laptop" },
  { at: 1280, width: 1440, height: 968, name: "laptop" },
];
const [MIN, MAX] = [shots[0].at, shots[shots.length - 1].at];

/**
 * Pull the edge of the window and the store rearranges itself, the way it really does at that
 * width. It opens from phone to laptop once, when it comes into view.
 */
export function StoreWindow({ alt, address }: { alt: string; address: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(1); // 0 is a phone, 1 a laptop
  const [touched, setTouched] = useState(false);
  const width = Math.round(MIN + open * (MAX - MIN));
  // The layout changes halfway between two photographed widths.
  const shot = shots.reduce((best, s) => (Math.abs(s.at - width) < Math.abs(best.at - width) ? s : best));

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || el.getBoundingClientRect().top < innerHeight) return;
    let frame = 0;
    // Closed while it is still out of view.
    setOpen(0);
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min((now - start - 250) / 1300, 1);
          if (t > 0) setOpen(t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.45 },
    );
    watch.observe(el);
    const stop = () => cancelAnimationFrame(frame);
    el.addEventListener("pointerdown", stop);
    el.addEventListener("keydown", stop);
    return () => {
      stop();
      watch.disconnect();
      el.removeEventListener("pointerdown", stop);
      el.removeEventListener("keydown", stop);
    };
  }, []);

  return (
    <div ref={ref} className="store" style={{ "--open": open } as React.CSSProperties}>
      <div className="store-window" data-stop="Kapé Kanto">
        <p className="store-bar">
          <span className="store-address">{address}</span>
          <b>{width} px</b>
        </p>
        <div className="store-view">
          {shots.map((s) => (
            <Image
              key={s.at}
              src={`/work/kape-${s.at}.webp`}
              width={s.width}
              height={s.height}
              alt={`${alt} Shown as on a ${s.name}.`}
              data-on={s === shot}
              sizes={s.at > 900 ? "(width >= 90rem) 54rem, 94vw" : "(width >= 64rem) 40rem, 60vw"}
            />
          ))}
        </div>
        <Handle
          label="Resize the store's window"
          value={open}
          valueText={`${width} pixels wide, like a ${shot.name}`}
          toValue={(dx, _dy, from) => {
            const room = ref.current?.clientWidth ?? 800;
            return from + dx / (room * 0.68);
          }}
          onChange={(v) => {
            setTouched(true);
            setOpen(Math.min(Math.max(v, 0), 1));
          }}
          className="store-handle"
        >
          {!touched && open > 0.98 && <span className="handle-tip store-tip">Pull me in</span>}
        </Handle>
      </div>
    </div>
  );
}
