"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import type { SkillGroup } from "@/content/profile";

/** Skills grouped in tabs. The dots under them light up on the way to the chosen one; the list swaps instantly. */
export function SkillTabs({ groups }: { groups: SkillGroup[] }) {
  const [selected, setSelected] = useState(0);
  const lineRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Light the dots under the selected tab. Both ends land between two dots (8px apart), so none is cut in half.
  useLayoutEffect(() => {
    const place = () => {
      const tab = tabRefs.current[selected];
      const line = lineRef.current;
      if (!tab || !line) return;
      const from = Math.round(tab.offsetLeft / 8) * 8;
      const to = Math.round((tab.offsetLeft + tab.offsetWidth) / 8) * 8;
      line.dataset.toward = from < parseFloat(line.style.getPropertyValue("--from") || "0") ? "left" : "right";
      line.style.setProperty("--from", `${from}px`);
      line.style.setProperty("--to", `${to}px`);
    };
    place();
    addEventListener("resize", place);
    return () => removeEventListener("resize", place);
  }, [selected]);

  const choose = (i: number) => {
    setSelected(i);
    tabRefs.current[i]?.focus();
    tabRefs.current[i]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  const onKey = (e: KeyboardEvent) => {
    const last = groups.length - 1;
    const next = { ArrowRight: selected + 1, ArrowLeft: selected - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    choose(next > last ? 0 : next < 0 ? last : next);
  };

  const group = groups[selected];

  return (
    <div>
      <div className="-mx-6 overflow-x-auto px-6 [scrollbar-width:none]">
        <div role="tablist" aria-label="Skill groups" className="dot-tabs flex w-max gap-1" onKeyDown={onKey}>
          {groups.map((g, i) => (
            <button
              key={g.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              type="button"
              id={`tab-${g.id}`}
              aria-selected={i === selected}
              aria-controls={`panel-${g.id}`}
              tabIndex={i === selected ? 0 : -1}
              onClick={() => setSelected(i)}
              className={`whitespace-nowrap px-3 py-3 text-sm font-semibold transition-colors duration-[var(--m-fast)] ${
                i === selected ? "text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {g.label}
            </button>
          ))}
          <span ref={lineRef} className="dot-tab-line" aria-hidden="true" />
        </div>
      </div>

      <div role="tabpanel" id={`panel-${group.id}`} aria-labelledby={`tab-${group.id}`} tabIndex={0} className="pt-8">
        <ul className="flex flex-wrap gap-2.5">
          {group.items.map((item) => (
            <li key={item} className="rounded-lg border border-line bg-card px-4 py-2.5 text-base sm:text-lg">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
