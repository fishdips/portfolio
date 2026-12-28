"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { follow, passing } from "@/lib/scroll";

/** The store, photographed at five window widths. */
const shots = [
  { at: 390, width: 620, height: 1876 },
  { at: 640, width: 900, height: 1659 },
  { at: 834, width: 1100, height: 1556 },
  { at: 1024, width: 1240, height: 1041 },
  { at: 1280, width: 1440, height: 968 },
];
const [MIN, MAX] = [shots[0].at, shots[shots.length - 1].at];
const nearest = (width: number) =>
  shots.reduce((best, s, i) => (Math.abs(s.at - width) < Math.abs(shots[best].at - width) ? i : best), 0);

/** The window opens from a phone to a laptop while it scrolls in, and the store rearranges itself as it really does. */
export function StoreWindow({ alt, address }: { alt: string; address: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shot, setShot] = useState(shots.length - 1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return follow(el, {
      goal: () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : passing(el, 0.8, 0.3)),
      draw: (at) => {
        el.style.setProperty("--open", String(at));
        setShot(nearest(MIN + at * (MAX - MIN)));
      },
    });
  }, []);

  return (
    <div ref={ref} className="store">
      <div className="store-window">
        <p className="store-bar">{address}</p>
        <div className="store-view">
          {shots.map((s, i) => (
            <Image
              key={s.at}
              src={`/work/kape-${s.at}.webp`}
              width={s.width}
              height={s.height}
              alt={i === shots.length - 1 ? alt : ""}
              data-on={i === shot}
              sizes={s.at > 900 ? "(width >= 90rem) 83rem, 94vw" : "(width >= 64rem) 50rem, 70vw"}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
