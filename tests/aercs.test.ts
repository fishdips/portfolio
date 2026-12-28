import { describe, expect, it } from "vitest";
import { aercsTests } from "../src/content/profile";
import { BLOCK, countAt, LAST, stepAt, STRIP, timeline } from "../src/lib/scenes/aercs";

describe("the AERCS story", () => {
  it("has one square per test case", () => {
    for (const { cols, rows } of [BLOCK, STRIP]) expect(cols * rows).toBe(aercsTests.total);
  });

  it("has totals that add up", () => expect(aercsTests.passedFirst + aercsTests.failedFirst).toBe(aercsTests.total));

  it("runs nothing before round one", () => expect(countAt(2)).toEqual({ waiting: 162, pass: 0, fail: 0 }));

  it("holds the real result of round one before the retest starts", () => {
    for (const at of [2.4, 2.6, 2.8, 3, 3.2])
      expect(countAt(at)).toEqual({ waiting: 0, pass: aercsTests.passedFirst, fail: aercsTests.failedFirst });
  });

  it("ends with everything passing", () =>
    expect(countAt(LAST)).toEqual({ waiting: 0, pass: aercsTests.total, fail: 0 }));

  it("starts at the wireframe, ends at the end, and never runs backwards on the way", () => {
    expect([timeline(-1), timeline(0)]).toEqual([1, 1]);
    expect([timeline(1), timeline(9)]).toEqual([LAST, LAST]);
    let before = 0;
    for (let scrolled = 0; scrolled <= 1; scrolled += 0.01) {
      expect(timeline(scrolled)).toBeGreaterThanOrEqual(before);
      before = timeline(scrolled);
    }
  });

  it("never tells a result that the squares don't show yet", () => {
    for (let at = 1; at <= LAST; at += 0.01) {
      if (stepAt(at) === 3) expect(countAt(at).fail).toBeLessThanOrEqual(1);
      if (stepAt(at) < 2) expect(countAt(at).pass).toBeLessThan(aercsTests.passedFirst);
    }
  });
});
