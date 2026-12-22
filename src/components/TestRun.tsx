"use client";

import { useEffect, useRef, useState } from "react";
import { DotField, loop } from "@/lib/dots/field";
import { CASES, COLS, FAILED_FIRST, ROWS, caseCell, dotPath, type Dot, type Tone } from "@/lib/dots/shapes";
import { reducedMotion } from "@/lib/motion";

// Two and a half empty rows under the sheet, for broken dots to land in.
const BOX = { w: COLS, h: ROWS + 2.5 };
const cells = Array.from({ length: CASES }, (_, i) => caseCell(i));
const failedFirst = new Set(FAILED_FIRST);

// The test run, in seconds from the start.
const START = 0.35;
const SWEEP = 1.15;
const RETEST = START + SWEEP + 0.55;
const RETEST_EACH = 0.07;
const DONE = RETEST + FAILED_FIRST.length * RETEST_EACH + 0.2;

/** What dot `i` shows `t` seconds into the run: 153 pass, 9 fail, then the 9 pass on retest. */
function resultAt(i: number, t: number): { tone: Tone; since: number } {
  const ran = START + (i / CASES) * SWEEP;
  if (t < ran) return { tone: "dim", since: Infinity };
  if (!failedFirst.has(i)) return { tone: "pass", since: t - ran };
  const again = RETEST + FAILED_FIRST.indexOf(i) * RETEST_EACH;
  return t < again ? { tone: "fail", since: t - ran } : { tone: "pass", since: t - again };
}

type Phase = "round one" | "retest" | "passing";
const phaseAt = (t: number): Phase => (t < RETEST - 0.1 ? "round one" : t < DONE ? "retest" : "passing");

/**
 * The capstone's 162 test cases, one dot each. They run once when the page
 * opens; after that, visitors can break them and retest.
 */
export function TestRun() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controls = useRef<{ smash: () => void; retest: () => void } | null>(null);
  const [live, setLive] = useState(false);
  const [broken, setBroken] = useState(0);
  const [phase, setPhase] = useState<Phase>("passing");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const still = reducedMotion();
    const field = new DotField(canvas, BOX, still);
    const down = new Uint8Array(CASES);
    let clock = still ? DONE : 0;
    let shown = false;

    const target = (i: number): Dot => {
      if (down[i]) return { ...cells[i], tone: "fail", size: 1 };
      const { tone, since } = resultAt(i, clock);
      // Each dot swells for a moment as its result comes in.
      const pop = since < 0.16 ? 0.35 : 0;
      return { ...cells[i], tone, size: (tone === "dim" ? 0.8 : 1) + pop };
    };

    const run = loop((dt) => {
      if (clock < DONE) clock += dt;
      setPhase(phaseAt(clock));
      const moving = field.step(dt, target);
      field.draw();
      if (!shown) {
        shown = true;
        setLive(true);
      }
      return moving || clock < DONE;
    });

    const smash = (x: number, y: number, reach: number) => {
      clock = Math.max(clock, DONE);
      let hits = 0;
      for (let i = 0; i < CASES; i++) {
        if (down[i]) continue;
        const dx = cells[i].x - x;
        const dy = cells[i].y - y;
        const far = Math.hypot(dx, dy);
        if (far > reach) continue;
        down[i] = 1;
        hits++;
        const push = (1 - far / (reach + 1)) * 16;
        if (!still)
          field.knock(
            i,
            (dx / (far || 1)) * push + (Math.random() - 0.5) * 7,
            (dy / (far || 1)) * push * 0.6 - 5 - Math.random() * 7,
          );
      }
      if (hits) setBroken((n) => n + hits);
      run.wake();
    };

    controls.current = {
      smash: () => smash(3 + Math.random() * (COLS - 7), 2 + Math.random() * (ROWS - 5), 2.7),
      retest: () => {
        down.fill(0);
        field.recall((i) => (i / CASES) * 0.35);
        setBroken(0);
        run.wake();
      },
    };

    // Mouse: press and drag to break. Touch: tap, so a swipe still scrolls the page.
    const hit = (e: PointerEvent | MouseEvent) => {
      const { x, y } = field.toCell(e.clientX, e.clientY);
      smash(x, y, 1.5);
    };
    const press = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.buttons & 1) hit(e);
    };
    const tap = (e: MouseEvent) => {
      if (!(e instanceof PointerEvent) || e.pointerType !== "mouse") hit(e);
    };
    canvas.addEventListener("pointerdown", press);
    canvas.addEventListener("pointermove", press);
    canvas.addEventListener("click", tap);
    const resize = new ResizeObserver(() => run.wake());
    resize.observe(canvas);

    return () => {
      run.stop();
      resize.disconnect();
      canvas.removeEventListener("pointerdown", press);
      canvas.removeEventListener("pointermove", press);
      canvas.removeEventListener("click", tap);
      controls.current = null;
    };
  }, []);

  return (
    <aside
      aria-label="Capstone test results"
      className="rounded-xl border border-line bg-card p-5 font-mono text-sm sm:p-6"
    >
      <div className="flex items-baseline justify-between gap-4 text-xs text-muted">
        <span>AERCS · capstone test run</span>
        <span className={broken ? "text-fail" : "text-pass"}>{broken ? "failing" : phase}</span>
      </div>

      <div className="relative mt-5" style={{ aspectRatio: `${BOX.w} / ${BOX.h}` }}>
        {/* Drawn by the server, so the sheet is there before any script runs. */}
        <svg
          viewBox={`0 0 ${BOX.w} ${BOX.h}`}
          aria-hidden="true"
          className={`test-sheet absolute inset-0 size-full ${live ? "invisible" : ""}`}
        >
          <path d={dotPath(cells)} />
        </svg>
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full cursor-crosshair" />
      </div>

      <div className="mt-2 flex items-end justify-between gap-4">
        <div>
          <p className="font-sans text-5xl font-extrabold tracking-tight tabular-nums">
            {CASES - broken}
            <span className="text-muted">/{CASES}</span>
          </p>
          <p role="status" className="mt-1.5 text-xs text-muted">
            {broken ? `${broken} broken by you` : "test cases passed after retest"}
          </p>
        </div>
        {live && (
          <button
            type="button"
            onClick={() => (broken ? controls.current?.retest() : controls.current?.smash())}
            className="m-press shrink-0 whitespace-nowrap rounded-full border border-ink px-4 py-2 text-xs font-semibold hover:bg-ink hover:text-paper"
          >
            {broken ? "Retest" : "Break it"}
          </button>
        )}
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4 text-xs">
        <div>
          <dt className="text-muted">Round one</dt>
          <dd className="mt-1 text-base text-ink">153 passed</dd>
        </div>
        <div>
          <dt className="text-muted">My share</dt>
          <dd className="mt-1 text-base text-ink">about half</dd>
        </div>
      </dl>
    </aside>
  );
}
