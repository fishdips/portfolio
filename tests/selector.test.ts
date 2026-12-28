import { describe, expect, it } from "vitest";
import { along, between, inOrder } from "@/lib/scenes/selector";

const view = 900;
const stops = [-600, 500, 3000, 3040, 5000];

describe("the selection box", () => {
  it("rests at a stop, then travels to the next one and lands exactly on time", () => {
    expect(along(0, stops, view)).toBe(0);
    expect(along(500, stops, view)).toBe(1);
    expect(along(1500, stops, view)).toBe(1);
    expect(along(2800, stops, view)).toBeGreaterThan(1);
    expect(along(2800, stops, view)).toBeLessThan(2);
    expect(along(3000, stops, view)).toBe(2);
    expect(along(99999, stops, view)).toBe(4);
  });

  it("never goes backwards while the page goes forwards", () => {
    let last = -1;
    for (let y = 0; y < 6000; y += 7) {
      const now = along(y, stops, view);
      expect(now).toBeGreaterThanOrEqual(last);
      last = now;
    }
  });

  it("keeps stops apart when they share a place or sit below the end of the page", () => {
    const reached = inOrder([-600, 500, 500, 480, 2000, 2100], 1000);
    for (let i = 1; i < reached.length; i++) expect(reached[i]).toBeGreaterThan(reached[i - 1]);
    expect(reached.at(-1)).toBeLessThan(1000);
    for (let y = 0; y <= 1000; y += 3) expect(Number.isFinite(along(y, reached, view))).toBe(true);
  });

  it("starts and ends on the two things it connects", () => {
    const a = { x: 10, y: 20, w: 300, h: 80 };
    const b = { x: 200, y: 900, w: 900, h: 560 };
    expect(between(a, b, 0)).toEqual(a);
    expect(between(a, b, 1)).toEqual(b);
  });
});
