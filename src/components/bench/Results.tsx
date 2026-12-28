"use client";

import { checks, type Area } from "@/lib/bench/checks";
import { useBench } from "./Bench";
import { Mark } from "./Mark";

function Rows({ area }: { area: Area }) {
  const { results } = useBench();
  return checks
    .filter((check) => check.area === area && (area === "opening" || results.has(check.id)))
    .map((check) => {
      const result = results.get(check.id);
      return (
        <li key={check.id} className="result">
          <Mark pass={result?.pass ?? null} />
          <span>
            {check.name}
            {result && <span className="sr-only">{result.pass ? ": passes," : ": fails,"}</span>}
          </span>
          <b>{result?.actual ?? "Checking"}</b>
        </li>
      );
    });
}

/** The opening's results, always on show. */
export function OpeningResults() {
  return (
    <ul data-bench aria-label="Checks running on this page">
      <Rows area="opening" />
    </ul>
  );
}

/** A section's results, shown while the site is under test. */
export function AreaResults({ area, className = "" }: { area: Area; className?: string }) {
  const { mode, results } = useBench();
  if (mode !== "test" || !checks.some((check) => check.area === area && results.has(check.id))) return null;
  return (
    <ul data-bench aria-label="Checks on this section" className={`area-results ${className}`}>
      <Rows area={area} />
    </ul>
  );
}
