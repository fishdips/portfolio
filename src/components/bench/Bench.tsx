"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { runChecks, type Result } from "@/lib/bench/checks";
import { reducedMotion } from "@/lib/motion";
import { Selector } from "../Selector";
import { BoxLayer } from "./BoxLayer";
import { BugReport } from "./BugReport";

export type Mode = "finished" | "test";

/** What visitors can break in the opening. 0 is untouched, 1 is as broken as it gets. */
export type Breaks = { stretch: number; fade: number; shrink: number };
const UNBROKEN: Breaks = { stretch: 0, fade: 0, shrink: 0 };

type Bench = {
  mode: Mode;
  setMode: (mode: Mode) => void;
  results: ReadonlyMap<string, Result>;
  breaks: Breaks;
  setBreak: (name: keyof Breaks, value: number) => void;
  /** Puts everything back, then runs every check again. */
  retest: () => void;
  /** Runs all the checks without putting the page under test, for the results at the end. */
  checkAll: () => Promise<void>;
};

const BenchContext = createContext<Bench | null>(null);

export function useBench(): Bench {
  const bench = useContext(BenchContext);
  if (!bench) throw new Error("useBench needs <TestBench> above it");
  return bench;
}

const same = (a: ReadonlyMap<string, Result>, b: ReadonlyMap<string, Result>) =>
  a.size === b.size && [...b].every(([id, r]) => a.get(id)?.actual === r.actual && a.get(id)?.did === r.did);

/**
 * Resolves once the fonts are in, the opening has finished building itself and no color is halfway
 * through a change, so checks measure the real page.
 */
async function built() {
  await document.fonts.ready;
  const opening = document.querySelector(".opening")?.getAnimations({ subtree: true }) ?? [];
  const changing = document.getAnimations().filter((animation) => animation instanceof CSSTransition);
  await Promise.all([...opening, ...changing].map((animation) => animation.finished.catch(() => null)));
  document.documentElement.dataset.built = "";
}

/** Holds the site's mode, what is broken and the latest results, for every page. */
export function TestBench({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [mode, setMode] = useState<Mode>("finished");
  const [results, setResults] = useState<ReadonlyMap<string, Result>>(new Map());
  const [breaks, setBreaks] = useState(UNBROKEN);
  const [sweep, setSweep] = useState(0);
  const [round, setRound] = useState(0);
  const [wide, setWide] = useState(false); // all checks have been asked for on this page, not just the opening's
  const mending = useRef(0);

  const keep = useCallback((found: Map<string, Result>, fresh = false) => {
    setResults((old) => {
      const next = fresh ? found : new Map([...old, ...found]);
      return same(old, next) ? old : next;
    });
  }, []);

  // A new page starts whole. The opening's checks run at once, the rest when the site goes under
  // test or the visitor reaches the results at the end.
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) {
    setLastPath(path);
    setBreaks(UNBROKEN);
    setResults(new Map());
    setWide(mode === "test");
  }

  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    let current = true;
    void built()
      .then(() => runChecks((check) => wide || check.area === "opening"))
      .then(async (found) => {
        // The slow checks ask the server. Whatever was dragged in the meantime is measured again.
        const now = await runChecks((check) => !check.slow && check.area === "opening");
        if (current) keep(new Map([...found, ...now]), true);
      });
    return () => {
      current = false;
    };
  }, [mode, wide, path, round, keep]);

  // While something is being dragged, measure again on every frame it changed.
  useEffect(() => {
    if (breaks === UNBROKEN) return;
    let current = true;
    const id = requestAnimationFrame(() => {
      void runChecks((check) => !check.slow && check.area === "opening").then((found) => current && keep(found));
    });
    return () => {
      current = false;
      cancelAnimationFrame(id);
    };
  }, [breaks, keep]);

  useEffect(() => {
    let timer = 0;
    const measure = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        void runChecks((check) => !check.slow && (wide || check.area === "opening")).then((f) => keep(f));
      }, 150);
    };
    addEventListener("resize", measure);
    return () => {
      clearTimeout(timer);
      removeEventListener("resize", measure);
    };
  }, [wide, keep]);

  const changeMode = useCallback((next: Mode) => {
    setMode(next);
    if (next !== "test") return;
    setWide(true);
    setSweep((n) => n + 1);
  }, []);

  const setBreak = useCallback((name: keyof Breaks, value: number) => {
    cancelAnimationFrame(mending.current);
    setBreaks((old) => ({ ...old, [name]: Math.min(Math.max(value, 0), 1) }));
  }, []);

  const retest = useCallback(() => {
    setSweep((n) => n + 1);
    const done = () => {
      setBreaks(UNBROKEN);
      setRound((n) => n + 1);
    };
    if (breaks === UNBROKEN || reducedMotion()) return done();
    // Everything goes back together, fast at first and then settling.
    const start = performance.now();
    const from = { ...breaks };
    const step = (now: number) => {
      const t = Math.min((now - start) / 420, 1);
      if (t === 1) return done();
      const left = (1 - t) ** 3;
      setBreaks({ stretch: from.stretch * left, fade: from.fade * left, shrink: from.shrink * left });
      mending.current = requestAnimationFrame(step);
    };
    mending.current = requestAnimationFrame(step);
  }, [breaks]);

  const checkAll = useCallback(async () => {
    await built();
    keep(await runChecks());
    setWide(true);
  }, [keep]);

  const bench = useMemo(
    () => ({ mode, setMode: changeMode, results, breaks, setBreak, retest, checkAll }),
    [mode, changeMode, results, breaks, setBreak, retest, checkAll],
  );

  return (
    <BenchContext value={bench}>
      <div className="relative">
        {children}
        {mode === "test" && <BoxLayer key={path} sweep={sweep} />}
        <Selector />
      </div>
      {mode === "test" && <span key={sweep} aria-hidden="true" className="sweep" />}
      <BugReport />
    </BenchContext>
  );
}
