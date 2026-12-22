import { describe, expect, it } from "vitest";
import { AT_REST, BOX, CASES, FAILED_FIRST, PICTURE, place, shapes, type ShapeName } from "../src/lib/dots/shapes";

const names = Object.keys(shapes) as ShapeName[];

describe("the 162 dots", () => {
  it("is one dot per capstone test case", () => {
    expect(CASES).toBe(162);
    expect(CASES - FAILED_FIRST.length).toBe(153);
    expect(new Set(FAILED_FIRST).size).toBe(9);
    expect(FAILED_FIRST.every((i) => i >= 0 && i < CASES)).toBe(true);
  });

  it.each(names)("%s uses every dot, none left over", (name) => {
    expect(shapes[name]).toHaveLength(CASES);
  });

  it.each(names)("%s never leaves its box, at any scroll position", (name) => {
    for (let step = 0; step <= 40; step++) {
      const motion = { p: step / 40, turn: step * 0.7, force: 1 };
      for (let i = 0; i < CASES; i++) {
        const { x, y, size } = place(name, i, motion);
        expect(x).toBeGreaterThanOrEqual(-0.5);
        expect(x).toBeLessThanOrEqual(BOX.w - 0.5);
        expect(y).toBeGreaterThanOrEqual(-0.6);
        expect(y).toBeLessThanOrEqual(BOX.h - 0.5);
        expect(size).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("fills the progress row from empty to full", () => {
    const passed = (p: number) =>
      Array.from({ length: CASES - PICTURE }, (_, n) => place("folder", PICTURE + n, { ...AT_REST, p })).filter(
        (d) => d.tone === "pass",
      ).length;
    expect(passed(0)).toBe(0);
    expect(passed(0.5)).toBe(9);
    expect(passed(1)).toBe(18);
  });
});
