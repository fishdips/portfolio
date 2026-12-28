"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const items = [
  { id: "work", label: "Work" },
  { id: "skills", label: "Skills" },
  { id: "certificates", label: "Certificates" },
  { id: "contact", label: "Contact" },
];

/** The menu, with a small selection box that slides to the section you are reading. */
export function SiteNav() {
  const path = usePathname();
  const list = useRef<HTMLUListElement>(null);
  const [reading, setReading] = useState<string | null>(null);
  const [box, setBox] = useState<{ x: number; w: number } | null>(null);
  const here = path === "/" ? reading : path.startsWith("/work/") ? "work" : null;

  useEffect(() => {
    if (path !== "/") return;
    // The section that crosses the middle of the window.
    const watch = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const { id } = entry.target;
          if (entry.isIntersecting) setReading(id);
          else setReading((old) => (old === id ? null : old));
        }
      },
      { rootMargin: "-50% 0px -49.9%" },
    );
    for (const { id } of items) {
      const section = document.getElementById(id);
      if (section) watch.observe(section);
    }
    return () => watch.disconnect();
  }, [path]);

  useLayoutEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const measure = () => {
      const link = ul.querySelector<HTMLElement>('[aria-current="true"]');
      setBox(link && { x: link.offsetLeft, w: link.offsetWidth });
    };
    const resize = new ResizeObserver(measure);
    resize.observe(ul);
    measure();
    return () => resize.disconnect();
  }, [here]);

  return (
    <nav aria-label="Sections" className="site-nav">
      <ul ref={list}>
        {items.map(({ id, label }) => (
          <li key={id}>
            <Link href={`/#${id}`} aria-current={here === id ? "true" : undefined}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
      <span
        aria-hidden="true"
        className="nav-box"
        data-on={box !== null}
        style={box ? { translate: `${box.x}px`, width: box.w } : undefined}
      />
    </nav>
  );
}
