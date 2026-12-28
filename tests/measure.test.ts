import { describe, expect, it } from "vitest";
import { contrast, contrastNeeded, headingsInOrder, parseColor, stretchFor, WIDEST } from "../src/lib/bench/measure";

describe("parseColor", () => {
  it("reads the formats browsers report", () => {
    expect(parseColor("rgb(15, 20, 32)")).toEqual({ rgb: [15, 20, 32], alpha: 1 });
    expect(parseColor("rgba(0, 0, 0, 0)")?.alpha).toBe(0);
    expect(parseColor("color(srgb 1 0.5 0 / 0.5)")).toEqual({ rgb: [255, 127.5, 0], alpha: 0.5 });
  });
  it("gives up on anything else", () => expect(parseColor("transparent")).toBeNull());
});

describe("contrast", () => {
  it("matches the WCAG extremes, in either order", () => {
    expect(contrast([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5);
    expect(contrast([255, 255, 255], [0, 0, 0])).toBeCloseTo(21, 5);
    expect(contrast([90, 90, 90], [90, 90, 90])).toBe(1);
  });
  it("matches a published value: #767676 on white is 4.54", () =>
    expect(contrast([118, 118, 118], [255, 255, 255])).toBeCloseTo(4.54, 2));
  it("asks less of large text", () => {
    expect(contrastNeeded(16, 400)).toBe(4.5);
    expect(contrastNeeded(24, 400)).toBe(3);
    expect(contrastNeeded(19, 700)).toBe(3);
  });
});

describe("headingsInOrder", () => {
  it("accepts steps down of one and any step up", () => expect(headingsInOrder([1, 2, 3, 3, 2, 3])).toBe(true));
  it("rejects a skipped level, a second h1 or a late h1", () => {
    expect(headingsInOrder([1, 3])).toBe(false);
    expect(headingsInOrder([1, 2, 1])).toBe(false);
    expect(headingsInOrder([2, 1])).toBe(false);
  });
});

describe("stretchFor", () => {
  it("leaves the word alone at rest and never shrinks it", () => {
    expect(stretchFor(1)).toEqual({ width: 100, scale: 1 });
    expect(stretchFor(0.4)).toEqual({ width: 100, scale: 1 });
  });
  it("uses the whole width axis before it scales", () => {
    expect(stretchFor(WIDEST).width).toBeCloseTo(150);
    expect(stretchFor(WIDEST).scale).toBeCloseTo(1);
    expect(stretchFor(WIDEST * 2).scale).toBeCloseTo(2);
  });
});
