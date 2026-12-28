// The AERCS story, drawn from one number. `at` counts steps: 0 to 1 draws the wireframe, 1 to 2
// builds the screen, 2 to 3 runs round one, 3 to 4 retests the nine that failed. Every state can
// be drawn from `at` alone, so scrolling back plays it in reverse.

import { SCREEN, screenBoxes } from "@/content/aercs-screen";
import { aercsTests } from "@/content/profile";

export const LAST = 4;
/** One square per test case: a strip under a wide screen, a block where there is less room. */
export const BLOCK = { cols: 27, rows: 6 };
export const STRIP = { cols: 54, rows: 3 };

/** Which squares fail is only for show: the totals are real, the list of cases isn't published. */
const FAILED = [13, 38, 44, 67, 89, 102, 118, 131, 150];

/** When each round starts and ends, in steps. */
const ROUND_ONE = [2, 2.4] as const;
const RETEST = [3.2, 3.8] as const;
const part = (at: number, [start, end]: readonly [number, number]) => (at - start) / (end - start);

/**
 * What part of the story belongs to how far you have scrolled through it, from 0 to 1. The finished
 * screen and the result of round one both hold still for a while: they are the point.
 */
const moments = [
  [0, 1],
  [0.05, 1],
  [0.34, 2],
  [0.46, 2],
  [0.6, 2.4],
  [0.77, 3.2],
  [0.9, 3.8],
  [0.95, 4],
];
export function timeline(scrolled: number): number {
  const i = moments.findIndex(([when]) => when > scrolled);
  if (i === 0) return 1;
  if (i < 0) return LAST;
  const [[from, a], [to, b]] = [moments[i - 1], moments[i]];
  return a + ((scrolled - from) / (to - from)) * (b - a);
}

/** Which of the four texts goes with it. A result is told when it is in, not before. */
export const stepAt = (at: number) => (at < 1.25 ? 0 : at < 2.3 ? 1 : at < 3.75 ? 2 : 3);

const clamp = (v: number) => Math.min(Math.max(v, 0), 1);
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));

export type CaseState = "waiting" | "pass" | "fail";

export function caseAt(i: number, at: number): CaseState {
  if (part(at, ROUND_ONE) * aercsTests.total <= i) return "waiting";
  const failed = FAILED.indexOf(i);
  if (failed < 0) return "pass";
  return part(at, RETEST) * FAILED.length > failed ? "pass" : "fail";
}

export function countAt(at: number): Record<CaseState, number> {
  const count = { waiting: 0, pass: 0, fail: 0 };
  for (let i = 0; i < aercsTests.total; i++) count[caseAt(i, at)]++;
  return count;
}

export const colors = {
  paper: "#ffffff",
  ink: "#0d1838",
  bar: "#c5daf5",
  waiting: "#75839f",
  pass: "#0b47c2",
  fail: "#cf2a0e",
};

/** The app's own creams, in the order its panels appear in screenBoxes. They are painted before the pieces land. */
const ground = "#ede8e1";
const panels = ["#ede8e1", "#e3dccf", "#f7f4ef", "#fcfaf7", "#fcfaf7", "#f3efe8"];
const panelColor = new Map(screenBoxes.filter((box) => box[4] === 0).map((box, i) => [box, panels[i] ?? ground]));

// Top to bottom, the order you would sketch them in. Panels first: they sit behind the rest.
const sketch = screenBoxes
  .map((box, i) => ({ box, i }))
  .sort((a, b) => Number(b.box[4] === 0) - Number(a.box[4] === 0) || a.box[1] - b.box[1] || a.box[0] - b.box[0])
  .map(({ box }) => box);

/** Sizes the canvas for this screen and returns it scaled to `w` × `h` units. */
function prepare(canvas: HTMLCanvasElement, w: number, h: number): CanvasRenderingContext2D | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const width = Math.round(canvas.clientWidth * ratio);
  const height = Math.round(canvas.clientHeight * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  ctx.setTransform(width / w, 0, 0, height / h, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return ctx;
}

export function drawScreen(canvas: HTMLCanvasElement, picture: HTMLImageElement, at: number) {
  const ctx = prepare(canvas, SCREEN.w, SCREEN.h);
  if (!ctx) return;
  const drawn = clamp(at);
  const built = picture.naturalWidth ? clamp(at - 1) : 0;
  const zoom = picture.naturalWidth / SCREEN.w;
  // Thin lines stay a little over one screen pixel wide, whatever the size of the window.
  const line = (1.25 * SCREEN.w) / canvas.clientWidth;

  ctx.fillStyle = colors.paper;
  ctx.fillRect(0, 0, SCREEN.w, SCREEN.h);
  const painted = smooth(built / 0.3);
  if (painted) {
    ctx.globalAlpha = painted;
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, SCREEN.w, SCREEN.h);
    ctx.globalAlpha = 1;
  }

  sketch.forEach((box, i) => {
    const [x, y, w, h, kind] = box;
    const place = i / sketch.length;
    const sketched = clamp((drawn - place * 0.75) / 0.25);
    if (!sketched) return;
    const landed = kind === 0 ? 0 : smooth((built - place * 0.65) / 0.25);

    if (kind === 0 && painted) {
      ctx.globalAlpha = painted;
      ctx.fillStyle = panelColor.get(box) ?? ground;
      ctx.fillRect(x, y, w, h);
    }
    if (landed < 1) {
      ctx.globalAlpha = 1 - landed;
      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = line;
      if (kind === 1) {
        ctx.fillStyle = colors.bar;
        ctx.fillRect(x, y + h * 0.2, w * sketched, h * 0.6);
      } else if (kind === 5) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + w * sketched, y);
        ctx.stroke();
      } else {
        // One line around the box, as a pen would draw it.
        ctx.setLineDash([(w + h) * 2 * sketched, (w + h) * 2]);
        ctx.strokeRect(x, y, w, h);
        ctx.setLineDash([]);
        if (kind === 4 && sketched === 1) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + w, y + h);
          ctx.moveTo(x + w, y);
          ctx.lineTo(x, y + h);
          ctx.stroke();
        }
      }
    }
    if (landed > 0) {
      // The finished piece drops onto its place in the wireframe.
      const drop = (1 - landed) * -26;
      ctx.globalAlpha = landed;
      ctx.drawImage(picture, x * zoom, y * zoom, w * zoom, h * zoom, x, y + drop, w, h);
    }
  });

  const whole = clamp((built - 0.88) / 0.12);
  if (whole) {
    ctx.globalAlpha = whole;
    ctx.drawImage(picture, 0, 0, SCREEN.w, SCREEN.h);
  }
  ctx.globalAlpha = 1;

  // The line that checks the screen in both rounds.
  const round = part(at, at < RETEST[0] ? ROUND_ONE : RETEST);
  if (round > 0 && round < 1) {
    ctx.fillStyle = colors.pass;
    ctx.fillRect(round * SCREEN.w, 0, line * 2, SCREEN.h);
  }
}

export function drawCases(canvas: HTMLCanvasElement, at: number) {
  const { cols, rows } = canvas.clientWidth < 520 ? BLOCK : STRIP; // the same width as in scenes.css
  const ctx = prepare(canvas, cols, rows);
  if (!ctx) return;
  for (let i = 0; i < aercsTests.total; i++) {
    const state = caseAt(i, at);
    // Down each column, so the squares fill as the line crosses the screen above.
    const x = Math.floor(i / rows);
    const y = i % rows;
    ctx.beginPath();
    ctx.roundRect(x + 0.14, y + 0.14, 0.72, 0.72, 0.16);
    if (state === "waiting") {
      ctx.strokeStyle = colors.waiting;
      ctx.lineWidth = 0.06;
      ctx.stroke();
      continue;
    }
    ctx.fillStyle = colors[state];
    ctx.fill();
    if (state === "pass") continue;
    // A failed case also has a cross, so it doesn't depend on seeing the color.
    ctx.strokeStyle = colors.paper;
    ctx.lineWidth = 0.12;
    ctx.beginPath();
    ctx.moveTo(x + 0.34, y + 0.34);
    ctx.lineTo(x + 0.66, y + 0.66);
    ctx.moveTo(x + 0.66, y + 0.34);
    ctx.lineTo(x + 0.34, y + 0.66);
    ctx.stroke();
  }
}
