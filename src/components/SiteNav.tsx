"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const items = [
  { id: "work", label: "Work" },
  { id: "skills", label: "Skills" },
  { id: "certificates", label: "Certificates" },
  { id: "contact", label: "Contact" },
];

/** The menu. The section you are reading is darker than the rest. */
export function SiteNav({ className = "" }: { className?: string }) {
  const path = usePathname();
  const [reading, setReading] = useState<string | null>(null);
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

  return (
    <nav aria-label="Sections" className={`site-nav ${className}`}>
      <ul>
        {items.map(({ id, label }) => (
          <li key={id}>
            <Link href={`/#${id}`} aria-current={here === id ? "true" : undefined}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
