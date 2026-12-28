"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

const SAVED = "discbar-place";
const SONG = 214; // seconds
const DOTS = 27;
const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/**
 * discbar at its real size, 320 × 134 pixels, redrawn for the web. Like the app, you can put it
 * anywhere and it stays there, the disc turns at 33⅓ rpm while playing, and a 32-band
 * visualizer opens below. It makes no sound.
 */
export function Discbar() {
  const barRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const [place, setPlace] = useState<{ x: number; y: number } | null>(null); // 0 to 1 across the free space
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(71);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED) ?? "null");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- only the browser knows where it was left
      if (typeof saved?.x === "number" && typeof saved?.y === "number") setPlace(saved);
    } catch {
      // Storage can be blocked. Then it simply starts where the page puts it.
    }
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setSeconds((s) => (s + 1) % SONG), 1000);
    return () => clearInterval(timer);
  }, [playing]);

  const moveTo = (left: number, top: number) => {
    const bar = barRef.current;
    const desk = bar?.parentElement;
    if (!bar || !desk) return;
    const part = (v: number, free: number) => (free > 0 ? Math.min(Math.max(v / free, 0), 1) : 0);
    const next = {
      x: part(left, desk.clientWidth - bar.offsetWidth),
      y: part(top, desk.clientHeight - bar.offsetHeight),
    };
    setPlace(next);
    try {
      localStorage.setItem(SAVED, JSON.stringify(next));
    } catch {}
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as Element).closest("button")) return;
    const bar = e.currentTarget;
    bar.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, left: bar.offsetLeft, top: bar.offsetTop };
  };
  const move = (e: PointerEvent) => {
    const start = drag.current;
    if (start) moveTo(start.left + e.clientX - start.x, start.top + e.clientY - start.y);
  };
  const up = () => {
    drag.current = null;
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const step = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
    if (!step) return;
    e.preventDefault();
    moveTo(e.currentTarget.offsetLeft + step[0], e.currentTarget.offsetTop + step[1]);
  };

  return (
    <div className="desk">
      <div
        ref={barRef}
        role="group"
        aria-label="discbar, redrawn. Use the arrow keys to move it."
        tabIndex={0}
        data-bench
        className="discbar"
        data-playing={playing}
        style={
          place ? ({ left: `calc((100% - 320px) * ${place.x})`, "--y": place.y } as React.CSSProperties) : undefined
        }
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
      >
        <div className="disc" aria-hidden="true">
          <i />
        </div>
        <div className="disc-side">
          <div className="disc-row" aria-hidden="true">
            <span>{playing ? "PLAYING" : "PAUSED"}</span>
            <span>LYR LIB SET</span>
          </div>
          <p className="disc-song">Example song</p>
          <p className="disc-artist">No sound here, only the look</p>
          <div className="disc-row disc-controls">
            <button type="button" onClick={() => setSeconds(0)} aria-label="Back to the start">
              <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
                <path d="M2 2h2v12H2zM14 2v12L5 8z" />
              </svg>
            </button>
            <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause" : "Play"}>
              <svg viewBox="0 0 16 16" width="18" height="18" fill="currentColor" aria-hidden="true">
                <path d={playing ? "M3 2h4v12H3zM9 2h4v12H9z" : "M4 1.5v13L14 8z"} />
              </svg>
            </button>
            <span className="disc-time">
              {time(seconds)} / {time(SONG)}
            </span>
          </div>
          <div className="disc-dots" aria-hidden="true">
            {Array.from({ length: DOTS }, (_, i) => (
              <i key={i} data-lit={i < (seconds / SONG) * DOTS} />
            ))}
          </div>
        </div>
        <div className="disc-bands" aria-hidden="true">
          {Array.from({ length: 32 }, (_, i) => (
            <i
              key={i}
              style={
                { "--h": 0.25 + ((i * 37) % 23) / 30, "--t": `${520 + ((i * 53) % 9) * 70}ms` } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
