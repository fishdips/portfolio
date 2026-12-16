"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import type { SkillGroup } from "@/content/profile";

/** Skills grouped in tabs. The underline glides to the chosen tab; the list swaps instantly. */
export function SkillTabs({ groups }: { groups: SkillGroup[] }) {
  const [selected, setSelected] = useState(0);
  const lineRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Move the underline under the selected tab (ui-motion "tabs").
  useLayoutEffect(() => {
    const place = () => {
      const tab = tabRefs.current[selected];
      if (tab && lineRef.current) {
        lineRef.current.style.transform = `translateX(${tab.offsetLeft}px) scaleX(${tab.offsetWidth})`;
      }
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
        <div
          role="tablist"
          aria-label="Skill groups"
          className="m-tabs flex w-max gap-1 border-b border-line"
          onKeyDown={onKey}
        >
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
          <span ref={lineRef} className="m-tab-line text-pass" aria-hidden="true" />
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
