"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

const SAVED = "discbar-place";
const SONG = 214; // seconds
const DOTS = 27;
const BANDS = 32;
const VOLUME = [19, 12]; // dots, and how many are lit at 62%
const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** The app's icons are small grids of dots. X is a dot. */
const icons = {
  back: ["X...X", "X..XX", "X.XXX", "X..XX", "X...X"],
  play: ["X....", "XXX..", "XXXXX", "XXX..", "X...."],
  pause: ["XX.XX", "XX.XX", "XX.XX", "XX.XX", "XX.XX"],
  sound: ["..X..", "XXX.X", "XXX.X", "XXX.X", "..X.."],
};
function DotIcon({ name }: { name: keyof typeof icons }) {
  return (
    <svg viewBox="0 0 19 19" width="19" height="19" fill="currentColor" aria-hidden="true">
      {icons[name].flatMap((row, y) =>
        [...row].map((dot, x) => dot === "X" && <circle key={`${x}-${y}`} cx={x * 4 + 1.5} cy={y * 4 + 1.5} r="1.5" />),
      )}
    </svg>
  );
}

/**
 * discbar at its real size, 320 × 134 pixels, redrawn dot for dot from the app. Like the app, you
 * can put it anywhere and it stays there, the disc turns at 33⅓ rpm while playing, and a 32-band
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
        data-stop="discbar"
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
        <svg className="disc" viewBox="0 0 92 92" aria-hidden="true">
          <defs>
            <clipPath id="cover">
              <circle cx="46" cy="46" r="37" />
            </clipPath>
          </defs>
          <circle cx="46" cy="46" r="45.5" fill="#0a0a0a" className="disc-rim" />
          <circle cx="46" cy="46" r="42" fill="none" stroke="#202020" />
          <circle cx="46" cy="46" r="40" fill="none" stroke="#202020" />
          <g clipPath="url(#cover)">
            <path fill="#a9d1f7" d="M9 9h74v74H9z" />
            <path fill="#0b47c2" d="M9 52.4h74V83H9z" />
            <circle cx="46" cy="46" r="19.2" fill="#fff" />
            <path fill="#0d1838" d="M46 26.8a19.2 19.2 0 0 1 0 38.4z" />
            <path fill="#ff4a2e" d="M57.3 22.3h11.4v11.4H57.3z" />
          </g>
          <circle cx="46" cy="46" r="3.5" fill="#000" stroke="#555" />
        </svg>
        <p className="disc-order" aria-hidden="true">
          <b>ORDER</b> SHUFFLE
        </p>
        <div className="disc-side">
          <div className="disc-row disc-top" aria-hidden="true">
            <span className="disc-state">{playing ? "PLAYING" : "PAUSED"}</span>
            <span>LYR</span>
            <span>LIB</span>
            <span>SET</span>
          </div>
          <p className="disc-song">Sample Song</p>
          <p className="disc-artist">Made-up Artist</p>
          <div className="disc-row disc-controls">
            <button type="button" onClick={() => setSeconds(0)} aria-label="Back to the start">
              <DotIcon name="back" />
            </button>
            <button
              type="button"
              className="disc-play"
              onClick={() => setPlaying(!playing)}
              aria-label={playing ? "Pause" : "Play"}
            >
              <DotIcon name={playing ? "pause" : "play"} />
            </button>
            <span className="disc-time">
              {time(seconds)}/{time(SONG)}
            </span>
          </div>
          <div className="disc-dots" aria-hidden="true">
            {Array.from({ length: DOTS }, (_, i) => (
              <i key={i} data-lit={i < (seconds / SONG) * DOTS} />
            ))}
          </div>
          <div className="disc-row disc-volume" aria-hidden="true">
            <DotIcon name="sound" />
            <span className="disc-dots">
              {Array.from({ length: VOLUME[0] }, (_, i) => (
                <i key={i} data-lit={i < VOLUME[1]} />
              ))}
            </span>
            62%
          </div>
        </div>
        <div className="disc-bands" aria-hidden="true">
          {Array.from({ length: BANDS }, (_, i) => (
            <i
              key={i}
              style={
                {
                  "--high": 3 + ((i * 7 + 2) % 4),
                  "--low": 1 + ((i * 5) % 3),
                  "--t": `${430 + ((i * 53) % 9) * 60}ms`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
