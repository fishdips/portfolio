"use client";

import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "@/lib/motion";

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
 * discbar, redrawn dot for dot from the app. The disc turns at 33⅓ rpm while playing and a 32-band
 * visualizer opens below. It starts by itself when it comes into view and stops when it leaves,
 * until someone uses its own button. It makes no sound.
 */
export function Discbar() {
  const barRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [chosen, setChosen] = useState(false); // someone pressed play or pause
  const [seconds, setSeconds] = useState(71);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar || chosen || reducedMotion()) return;
    const watch = new IntersectionObserver(([entry]) => setPlaying(entry.intersectionRatio >= 0.7), {
      threshold: [0, 0.7],
    });
    watch.observe(bar);
    return () => watch.disconnect();
  }, [chosen]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setSeconds((s) => (s + 1) % SONG), 1000);
    return () => clearInterval(timer);
  }, [playing]);

  return (
    <div className="desk">
      <div ref={barRef} role="group" aria-label="discbar, redrawn" className="discbar" data-playing={playing}>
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
              onClick={() => {
                setChosen(true);
                setPlaying(!playing);
              }}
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
