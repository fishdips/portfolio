"use client";

import { useBench } from "./Bench";

/** Shows the whole site finished, or under test with its boxes, sizes and results. */
export function ModeSwitch() {
  const { mode, setMode, results } = useBench();
  const passing = [...results.values()].filter((result) => result.pass).length;
  return (
    <div className="mode" data-bench>
      {mode === "test" && results.size > 0 && (
        <span className="mode-count">
          {passing} of {results.size} pass
        </span>
      )}
      <div role="group" aria-label="Show this site" className="mode-switch" data-mode={mode}>
        <button type="button" aria-pressed={mode === "finished"} onClick={() => setMode("finished")}>
          Finished
        </button>
        <button type="button" aria-pressed={mode === "test"} onClick={() => setMode("test")}>
          Under test
        </button>
      </div>
    </div>
  );
}
