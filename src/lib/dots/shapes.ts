// The 162 dots, one per capstone test case, and the pictures they can form.
// Pure functions with no browser code, so the server can draw them and tests can check them.

export const COLS = 18;
export const ROWS = 9;
export const CASES = COLS * ROWS; // 162

/** The last 18 dots are always the progress row. The other 144 draw the picture. */
export const PROGRESS = COLS;
export const PICTURE = CASES - PROGRESS;

/** Every project picture fits in this many dot cells. */
export const BOX = { w: 24, h: 20 };

export type Tone = "ink" | "pass" | "fail" | "dim";
export type Dot = { x: number; y: number; tone: Tone; size: number };

export type ShapeName = "grid" | "folder" | "clients" | "record" | "barbell";

/** What scrolling feeds into a picture. */
export type Motion = {
  /** How far through the project you are, 0 to 1. */
  p: number;
  /** How far the record has been turned, in radians. */
  turn: number;
  /** How hard the record is being spun, 0 to 1. */
  force: number;
};

export const AT_REST: Motion = { p: 1, turn: 0, force: 0 };

type Part =
  "plain" | "sheet" | "folder" | "tick" | "wire" | "light" | "label" | "groove" | "weight" | "rack" | "progress";
type Base = {
  x: number;
  y: number;
  part: Part;
  /** Which one of several: sheet 0 to 2, step along a wire. */ n: number;
};

const clamp = (v: number) => Math.min(Math.max(v, 0), 1);
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));

/** The edge of a rectangle, as dots. */
function outline(x: number, y: number, w: number, h: number, part: Part, n = 0): Base[] {
  const dots: Base[] = [];
  for (let row = 0; row < h; row++)
    for (let col = 0; col < w; col++)
      if (row === 0 || row === h - 1 || col === 0 || col === w - 1) dots.push({ x: x + col, y: y + row, part, n });
  return dots;
}

function block(x: number, y: number, w: number, h: number, part: Part): Base[] {
  return Array.from({ length: w * h }, (_, i) => ({ x: x + (i % w), y: y + Math.floor(i / w), part, n: 0 }));
}

// AERCS: loose evidence sheets get filed into one folder, then ticked off.
const FOLDER_TOP = 8;
const SHEET_TOPS = [1, 0, 2];
function folder(): Base[] {
  const sheets = SHEET_TOPS.flatMap((top, n) => {
    const x = 1 + n * 8;
    return [
      ...outline(x, top, 6, 6, "sheet", n),
      ...[1, 2, 3, 4].map((dx) => ({ x: x + dx, y: top + 2, part: "sheet" as const, n })),
      ...[1, 2].map((dx) => ({ x: x + dx, y: top + 4, part: "sheet" as const, n })),
    ];
  });
  const front: Base[] = [];
  for (let x = 1; x <= 8; x++) front.push({ x, y: FOLDER_TOP, part: "folder", n: 0 });
  for (let y = FOLDER_TOP + 1; y < FOLDER_TOP + 8; y++)
    for (const x of [1, 22]) front.push({ x, y, part: "folder", n: 0 });
  for (let x = 8; x <= 21; x++) front.push({ x, y: FOLDER_TOP + 1, part: "folder", n: 0 });
  for (let x = 1; x <= 22; x++) front.push({ x, y: FOLDER_TOP + 8, part: "folder", n: 0 });
  const tick = [3, 4, 5, 4, 3, 2, 1, 0].map((dy, i) => ({ x: 8 + i, y: 10 + dy, part: "tick" as const, n: i }));
  return [...sheets, ...front, ...tick];
}

// VaultTech: a browser and a phone, wired to the same server.
function clients(): Base[] {
  const plain = (x: number, y: number): Base => ({ x, y, part: "plain", n: 0 });
  return [
    ...outline(1, 0, 12, 8, "plain"),
    ...Array.from({ length: 10 }, (_, i) => plain(2 + i, 2)),
    ...outline(17, 0, 6, 10, "plain"),
    ...[19, 20].map((x) => plain(x, 8)),
    ...[8, 9, 10, 11, 12].map((y, n): Base => ({ x: 6.5, y, part: "wire", n })),
    ...[10, 11, 12].map((y, n): Base => ({ x: 19.5, y, part: "wire", n: n + 2 })),
    ...outline(1, 13, 22, 4, "plain"),
    ...[3, 4].map((x, n): Base => ({ x, y: 14.5, part: "light", n })),
    ...Array.from({ length: 10 }, (_, i) => plain(7 + i, 14.5)),
  ];
}

// discbar: five rings of a record. Scrolling turns it.
const RECORD = { x: 11.5, y: 8.2 };
const RINGS = [
  { r: 1.35, count: 9 },
  { r: 2.95, count: 18 },
  { r: 4.8, count: 30 },
  { r: 6.25, count: 39 },
  { r: 7.7, count: 48 },
];
function record(): Base[] {
  return RINGS.flatMap(({ r, count }, n) =>
    Array.from({ length: count }, (_, i): Base => {
      const a = (i / count) * Math.PI * 2;
      return {
        x: RECORD.x + Math.cos(a) * r,
        y: RECORD.y + Math.sin(a) * r,
        part: n === 0 ? "label" : "groove",
        n,
      };
    }),
  );
}

// Gym Management: the bar goes up, and turns green once it is signed off.
const LIFT = 6;
function barbell(): Base[] {
  return [
    ...block(1, 10, 2, 2, "weight"),
    ...block(3, 8, 2, 6, "weight"),
    ...block(5, 6, 2, 10, "weight"),
    ...block(7, 10, 10, 2, "weight"),
    ...block(17, 6, 2, 10, "weight"),
    ...block(19, 8, 2, 6, "weight"),
    ...block(21, 10, 2, 2, "weight"),
    ...block(8, 2, 1, 14, "rack"),
    ...block(15, 2, 1, 14, "rack"),
    ...block(0, 16, 24, 1, "rack"),
  ];
}

/** Left to right, so a change of picture sweeps across like a display refreshing. */
const sweep = (dots: Base[]) => [...dots].sort((a, b) => a.x - b.x || a.y - b.y);

const progressRow: Base[] = Array.from({ length: PROGRESS }, (_, n) => ({
  x: 1 + (n * 21) / (PROGRESS - 1),
  y: 18.6,
  part: "progress",
  n,
}));

const gridDots = (rows: number, top: number): Base[] =>
  Array.from({ length: COLS * rows }, (_, i) => ({
    x: 1 + ((i % COLS) * 21) / (COLS - 1),
    y: top + Math.floor(i / COLS) * 1.235,
    part: "plain",
    n: 0,
  }));

export const shapes: Record<ShapeName, Base[]> = {
  // The same sheet of test cases as the hero, before the dots start moving.
  grid: [...sweep(gridDots(ROWS - 1, 4)), ...gridDots(1, 4 + (ROWS - 1) * 1.235)],
  folder: [...sweep(folder()), ...progressRow],
  clients: [...sweep(clients()), ...progressRow],
  record: [...sweep(record()), ...progressRow],
  barbell: [...sweep(barbell()), ...progressRow],
};

/** Where dot `i` of a picture sits right now, and how it looks. */
export function place(name: ShapeName, i: number, { p, turn, force }: Motion): Dot {
  const { x, y, part, n } = shapes[name][i];
  const dot: Dot = { x, y, tone: "ink", size: 1 };

  switch (part) {
    case "progress":
      dot.tone = p * PROGRESS >= n + 0.5 ? "pass" : "dim";
      dot.size = 0.8;
      break;
    case "sheet": {
      const filed = smooth(p * 1.9 - n * 0.35);
      dot.y = y + filed * (FOLDER_TOP - 4 - SHEET_TOPS[n]);
      // Behind the folder's front edge, a sheet is out of sight.
      dot.size = 1 - clamp((dot.y - (x > 8 ? FOLDER_TOP : FOLDER_TOP - 1)) * 2 + 1);
      break;
    }
    case "tick": {
      const done = p > 0.74 + n * 0.018;
      dot.tone = done ? "pass" : "dim";
      dot.size = done ? 1.15 : 0.5;
      break;
    }
    case "wire": {
      // A request travels down the wire and back, twice.
      const head = Math.abs(((p * 2 + 0.5) % 1) * 2 - 1) * 4;
      const lit = p < 1 && Math.abs(head - n) < 0.75;
      dot.tone = lit ? "pass" : "ink";
      dot.size = lit ? 1.25 : 0.7;
      break;
    }
    case "light":
      dot.tone = "pass";
      break;
    case "label":
    case "groove": {
      const dx = x - RECORD.x;
      const dy = y - RECORD.y;
      const own = Math.atan2(dy, dx);
      const angle = own + turn;
      // The outer groove rides like an audio visualizer while the record is being spun.
      const wave = n === 4 ? force * 0.42 * (Math.sin(own * 7 + turn * 3) + Math.sin(own * 11 - turn * 2)) : 0;
      const r = Math.hypot(dx, dy) + wave;
      dot.x = RECORD.x + Math.cos(angle) * r;
      dot.y = RECORD.y + Math.sin(angle) * r;
      // Two streaks of light pressed into the record, so you can see it turn.
      const streak = Math.abs(Math.sin(own + 0.6)) < 0.3;
      dot.tone = part === "label" || streak ? "pass" : "ink";
      break;
    }
    case "weight":
      dot.y = y - LIFT * smooth(p / 0.72);
      dot.tone = p > 0.78 ? "pass" : "ink";
      break;
    case "rack":
      dot.tone = "dim";
      break;
  }
  return dot;
}

/**
 * The nine round-one failures are real (153 of 162 passed); which squares they
 * land on is not recorded, so these positions are only for show.
 */
export const FAILED_FIRST = [5, 34, 48, 63, 86, 101, 112, 137, 159];

/** The hero's sheet of test cases, in reading order, one dot per cell. */
export function caseCell(i: number) {
  return { x: i % COLS, y: Math.floor(i / COLS) };
}

/** Many round dots as one SVG path: zero-length strokes with round ends. */
export const dotPath = (dots: { x: number; y: number }[]) =>
  dots.map(({ x, y }) => `M${+(x + 0.5).toFixed(2)} ${+(y + 0.5).toFixed(2)}h0`).join("");
