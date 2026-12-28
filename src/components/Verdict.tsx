"use client";

import { useEffect, useRef, useState } from "react";
import { checks } from "@/lib/bench/checks";
import { useBench } from "./bench/Bench";
import { Mark } from "./bench/Mark";

/** The end of the trip: the page runs all of its checks right here and shows the real result. */
export function Verdict() {
  const ref = useRef<HTMLDivElement>(null);
  const { results, checkAll, setMode } = useBench();
  const [ran, setRan] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watch.disconnect();
        void checkAll().then(() => setRan(true));
      },
      { threshold: 0.6 },
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, [checkAll]);

  const mine = checks.filter((check) => !ran || results.has(check.id));
  const passed = mine.filter((check) => results.get(check.id)?.pass).length;
  const failed = mine.filter((check) => ran && !results.get(check.id)?.pass);

  return (
    <div ref={ref} className="verdict" data-ran={ran} data-bench>
      <p className="verdict-squares" aria-hidden="true">
        {mine.map((check, i) => (
          <span key={check.id} style={{ "--i": i } as React.CSSProperties}>
            <Mark pass={ran ? (results.get(check.id)?.pass ?? null) : null} />
          </span>
        ))}
      </p>
      <p role="status" className="verdict-say">
        {!ran ? (
          <>This page is checking itself.</>
        ) : failed.length ? (
          <>
            {passed} of {mine.length} checks passed. Still broken: {failed.map((c) => c.bug ?? c.name).join(", ")}.
          </>
        ) : (
          <>This page just ran {mine.length} checks on itself, here in your browser. All of them passed.</>
        )}
      </p>
      <button
        type="button"
        className="link"
        onClick={() => {
          setMode("test");
          scrollTo({ top: 0 });
        }}
      >
        See every check on the page
      </button>
    </div>
  );
}
