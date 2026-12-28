import { describe, expect, it } from "vitest";
import { aercsTests } from "../src/content/profile";
import { COLS, countAt, LAST, ROWS } from "../src/lib/scenes/aercs";

describe("the AERCS story", () => {
  it("has one square per test case", () => expect(COLS * ROWS).toBe(aercsTests.total));

  it("has totals that add up", () => expect(aercsTests.passedFirst + aercsTests.failedFirst).toBe(aercsTests.total));

  it("runs nothing before round one", () => expect(countAt(2)).toEqual({ waiting: 162, pass: 0, fail: 0 }));

  it("holds the real result of round one before the retest starts", () => {
    for (const at of [2.4, 2.6, 2.8, 3, 3.2])
      expect(countAt(at)).toEqual({ waiting: 0, pass: aercsTests.passedFirst, fail: aercsTests.failedFirst });
  });

  it("ends with everything passing", () =>
    expect(countAt(LAST)).toEqual({ waiting: 0, pass: aercsTests.total, fail: 0 }));
});
