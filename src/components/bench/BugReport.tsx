"use client";

import { useEffect, useState } from "react";
import { checks } from "@/lib/bench/checks";
import { useBench } from "./Bench";
import { Mark } from "./Mark";

/**
 * A bug report that writes itself from the failing checks, and the button that repairs the page.
 * It docks along the bottom of the window, like a browser's inspector, so it never sits on top
 * of the part that broke.
 */
export function BugReport() {
  const { mode, results, retest, setMode } = useBench();
  const failing = checks.filter((check) => !check.quiet && results.get(check.id)?.pass === false);
  const [wasBroken, setWasBroken] = useState(false);
  const [repairing, setRepairing] = useState(false);
  const [fixed, setFixed] = useState(false);
  const [found, setFound] = useState(false); // the visitor knows how to break things
  const [open, setOpen] = useState(false);
  const broken = failing.length > 0;
  const byVisitor = failing.some((check) => results.get(check.id)?.did);

  if (broken !== wasBroken) {
    setWasBroken(broken);
    setFixed(!broken && repairing);
    setRepairing(false);
    setOpen(false);
    setFound(true);
  }
  useEffect(() => {
    if (!fixed) return;
    const timer = setTimeout(() => setFixed(false), 3200);
    return () => clearTimeout(timer);
  }, [fixed]);

  const total = results.size;
  const passing = [...results.values()].filter((result) => result.pass).length;
  const mended = passing === total ? "Fixed. All checks pass." : "Fixed.";
  const say = broken
    ? `${failing.length === 1 ? "1 bug" : `${failing.length} bugs`} found: ${failing
        .map((check) => check.bug ?? check.name)
        .join(", ")}`
    : fixed
      ? mended
      : mode === "test" && total
        ? `Under test: ${passing} of ${total} checks pass.`
        : "";

  return (
    <aside aria-label="Test results" data-bench>
      <p role="status" className="sr-only">
        {say}
      </p>
      {broken ? (
        <section aria-label="Bug report" className="report report-dock" data-open={open}>
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="bugs-toggle">
            {!open && <Mark pass={false} />}
            <span>
              {open
                ? "Hide details"
                : failing.length === 1
                  ? (failing[0].bug ?? failing[0].name)
                  : `${failing.length} bugs found`}
            </span>
            <svg
              viewBox="0 0 12 8"
              width="12"
              height="8"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              aria-hidden="true"
            >
              <path d="M1.5 6.5 6 2l4.5 4.5" />
            </svg>
          </button>
          <ol className="bugs">
            {failing.map((check) => (
              <li key={check.id} className="bug">
                <p className="bug-name">
                  <Mark pass={false} />
                  {check.bug ?? check.name}
                </p>
                <dl className="bug-facts">
                  <div>
                    <dt>You did</dt>
                    <dd>{results.get(check.id)?.did ?? "Opened the page."}</dd>
                  </div>
                  <div>
                    <dt>Expected</dt>
                    <dd>{check.expected}</dd>
                  </div>
                  <div className="bug-actual">
                    <dt>Actual</dt>
                    <dd className="tabular-nums">{results.get(check.id)?.actual}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
          <div className="report-actions">
            <button
              type="button"
              onClick={() => {
                setRepairing(byVisitor);
                retest();
              }}
              className="btn btn-solid btn-small"
            >
              {byVisitor ? "Repair and retest" : "Test again"}
            </button>
            {mode === "finished" && (
              <button type="button" onClick={() => setMode("test")} className="link report-all">
                Test the whole site
              </button>
            )}
          </div>
        </section>
      ) : fixed ? (
        <p aria-hidden="true" className="report report-note">
          <Mark pass />
          <b>{mended}</b>
        </p>
      ) : (
        mode === "test" &&
        total > 0 &&
        !found && (
          <p aria-hidden="true" className="report report-note report-brief">
            <Mark pass={passing === total} />
            <span>
              <b>
                {passing} of {total} checks pass.
              </b>{" "}
              {results.has("headline-fits") && "Drag a black square at the top to break something."}
            </span>
          </p>
        )
      )}
    </aside>
  );
}
