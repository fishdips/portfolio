// Moves and draws the dots. Browser-only: use it from effects.
//
// A dot is drawn at its target plus an offset. When the picture changes, the
// offset is whatever keeps the dot where it was, and a spring pulls it to zero.
// So scrolling moves dots exactly, and only a change of picture springs.

import { CASES, type Dot, type Tone } from "./shapes";

const STIFFNESS = 130;
const DAMPING = 17; // a little under critical, so dots settle with one small overshoot
const GRAVITY = 62; // cells per second squared
const RADIUS = 0.36; // of one cell

type Rgb = [number, number, number];

const reads: Record<Tone, string> = {
  ink: "--color-ink",
  pass: "--color-pass",
  fail: "--color-fail",
  dim: "--color-line",
};

function palette(): Record<Tone, Rgb> {
  const styles = getComputedStyle(document.documentElement);
  const rgb = (name: string): Rgb => {
    const hex = styles.getPropertyValue(name).trim().replace("#", "");
    const full = hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex;
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) || 0) as Rgb;
  };
  return { ink: rgb(reads.ink), pass: rgb(reads.pass), fail: rgb(reads.fail), dim: rgb(reads.dim) };
}

export class DotField {
  readonly x = new Float32Array(CASES);
  readonly y = new Float32Array(CASES);
  readonly loose = new Uint8Array(CASES);
  private ox = new Float32Array(CASES);
  private oy = new Float32Array(CASES);
  private vx = new Float32Array(CASES);
  private vy = new Float32Array(CASES);
  private wait = new Float32Array(CASES);
  private size = new Float32Array(CASES);
  private color = new Float32Array(CASES * 3);
  private colors = palette();
  private fresh = true;
  private ctx: CanvasRenderingContext2D | null;

  constructor(
    private canvas: HTMLCanvasElement,
    private box: { w: number; h: number },
    /** Reduced motion: every change is instant. */
    private still = false,
  ) {
    this.ctx = canvas.getContext("2d");
  }

  /** The picture is about to change: dot `i` stays put for `delay(i)` seconds, then springs over. */
  retarget(delay: (i: number) => number) {
    for (let i = 0; i < CASES; i++) this.wait[i] = delay(i);
  }

  /** Knock a dot off its place. Speeds are in cells per second. */
  knock(i: number, vx: number, vy: number) {
    this.loose[i] = 1;
    this.vx[i] = vx;
    this.vy[i] = vy;
  }

  /** Call every loose dot back to its place. */
  recall(delay: (i: number) => number) {
    for (let i = 0; i < CASES; i++) {
      if (!this.loose[i]) continue;
      this.loose[i] = 0;
      this.vx[i] = this.vy[i] = 0;
      this.wait[i] = delay(i);
    }
  }

  /** Advance by `dt` seconds. Returns true while anything still moves. */
  step(dt: number, target: (i: number) => Dot): boolean {
    let moving = false;
    const first = this.fresh;
    this.fresh = false;
    const blend = first || this.still ? 1 : 1 - Math.exp(-dt * 14);

    for (let i = 0; i < CASES; i++) {
      const t = target(i);

      if (first || this.still) {
        this.ox[i] = this.oy[i] = 0;
        this.x[i] = t.x;
        this.y[i] = t.y;
      } else if (this.loose[i]) {
        moving = this.fall(i, dt) || moving;
      } else if (this.wait[i] > 0) {
        this.wait[i] -= dt;
        this.ox[i] = this.x[i] - t.x;
        this.oy[i] = this.y[i] - t.y;
        moving = true;
      } else {
        this.vx[i] += (-STIFFNESS * this.ox[i] - DAMPING * this.vx[i]) * dt;
        this.vy[i] += (-STIFFNESS * this.oy[i] - DAMPING * this.vy[i]) * dt;
        this.ox[i] += this.vx[i] * dt;
        this.oy[i] += this.vy[i] * dt;
        const energy =
          Math.abs(this.ox[i]) + Math.abs(this.oy[i]) + (Math.abs(this.vx[i]) + Math.abs(this.vy[i])) * 0.1;
        if (energy < 0.004) this.ox[i] = this.oy[i] = this.vx[i] = this.vy[i] = 0;
        else moving = true;
        this.x[i] = t.x + this.ox[i];
        this.y[i] = t.y + this.oy[i];
      }

      const grow = t.size - this.size[i];
      this.size[i] += grow * blend;
      if (Math.abs(grow) > 0.01) moving = true;
      const rgb = this.colors[t.tone];
      for (let c = 0; c < 3; c++) {
        const gap = rgb[c] - this.color[i * 3 + c];
        this.color[i * 3 + c] += gap * blend;
        if (Math.abs(gap) > 1) moving = true;
      }
    }
    return moving;
  }

  /** Gravity, a floor and two walls. Returns false once the dot lies still. */
  private fall(i: number, dt: number): boolean {
    // Uneven floor heights, so fallen dots read as a pile and not a line.
    const floor = this.box.h - 1 - ((i * 7) % 5) * 0.16;
    if (this.y[i] >= floor && this.vx[i] === 0 && this.vy[i] === 0) return false;
    this.vy[i] += GRAVITY * dt;
    this.x[i] += this.vx[i] * dt;
    this.y[i] += this.vy[i] * dt;
    if (this.x[i] < 0 || this.x[i] > this.box.w - 1) {
      this.x[i] = Math.min(Math.max(this.x[i], 0), this.box.w - 1);
      this.vx[i] *= -0.5;
    }
    if (this.y[i] > floor) {
      this.y[i] = floor;
      this.vy[i] *= -0.36;
      this.vx[i] *= 0.62;
      if (Math.abs(this.vy[i]) < 1.6) this.vx[i] = this.vy[i] = 0;
    }
    return true;
  }

  /** Cell size and margins that fit the box inside the canvas, in CSS pixels. */
  private fit() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const cell = Math.min(w / this.box.w, h / this.box.h);
    return { cell, left: (w - cell * this.box.w) / 2, top: (h - cell * this.box.h) / 2 };
  }

  /** A pointer position as cell coordinates. */
  toCell(clientX: number, clientY: number) {
    const r = this.canvas.getBoundingClientRect();
    const { cell, left, top } = this.fit();
    return { x: (clientX - r.left - left) / cell - 0.5, y: (clientY - r.top - top) / cell - 0.5 };
  }

  draw() {
    const { ctx, canvas } = this;
    if (!ctx) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * ratio);
    const h = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const { cell, left, top } = this.fit();
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    for (let i = 0; i < CASES; i++) {
      const r = this.size[i] * RADIUS * cell;
      if (r < 0.2) continue;
      const c = i * 3;
      ctx.fillStyle = `rgb(${this.color[c] | 0} ${this.color[c + 1] | 0} ${this.color[c + 2] | 0})`;
      ctx.beginPath();
      ctx.arc(left + (this.x[i] + 0.5) * cell, top + (this.y[i] + 0.5) * cell, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * A frame loop that sleeps. `frame` gets seconds since the last frame and
 * returns true to keep going; call `wake` when something changes.
 */
export function loop(frame: (dt: number) => boolean) {
  let id = 0;
  let last = 0;
  const tick = (now: number) => {
    id = 0;
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    if (frame(dt)) id = requestAnimationFrame(tick);
  };
  return {
    wake() {
      if (id) return;
      last = performance.now();
      id = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(id);
      id = 0;
    },
  };
}
