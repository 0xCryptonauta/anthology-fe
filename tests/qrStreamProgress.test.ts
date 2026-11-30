import { describe, expect, test } from "bun:test";
import {
  computeCollectedFraction,
  computeCollectedPercent,
  computeDisplayedProgress,
} from "../src/utils/qrStreamProgress";

describe("computeCollectedPercent", () => {  test("returns 0 before the session locks on", () => {
    expect(computeCollectedPercent({ solved: 0, k: 0, received: 0 })).toBe(0);
  });

  test("tracks collected symbols against k", () => {
    expect(computeCollectedPercent({ solved: 0, k: 10, received: 5 })).toBe(50);
    expect(computeCollectedPercent({ solved: 2, k: 10, received: 9 })).toBe(90);
  });

  test("caps at 99 until every block is solved", () => {
    expect(computeCollectedPercent({ solved: 5, k: 10, received: 10 })).toBe(99);
    expect(computeCollectedPercent({ solved: 0, k: 10, received: 25 })).toBe(99);
  });

  test("reaches 100 only when the fountain completes", () => {
    expect(
      computeCollectedPercent({ solved: 10, k: 10, received: 10 })
    ).toBe(100);
    expect(
      computeCollectedPercent({ solved: 10, k: 10, received: 25 })
    ).toBe(100);
  });

  test("clamps invalid and negative values", () => {
    expect(computeCollectedPercent({ solved: 0, k: 10, received: -5 })).toBe(0);
    expect(computeCollectedPercent({ solved: 0, k: -1, received: 5 })).toBe(0);
    expect(
      computeCollectedPercent({ solved: 0, k: Number.NaN, received: 5 })
    ).toBe(0);
  });
});

describe("computeCollectedFraction", () => {
  test("returns a continuous 0-1 value for the overlay", () => {
    expect(computeCollectedFraction({ solved: 0, k: 10, received: 5 })).toBe(
      0.5
    );
    expect(computeCollectedFraction({ solved: 0, k: 8, received: 2 })).toBe(
      0.25
    );
  });

  test("caps at 0.99 until solved and reaches 1 when complete", () => {
    expect(computeCollectedFraction({ solved: 0, k: 10, received: 25 })).toBe(
      0.99
    );
    expect(computeCollectedFraction({ solved: 10, k: 10, received: 10 })).toBe(
      1
    );
  });

  test("treats invalid sessions as 0", () => {
    expect(computeCollectedFraction({ solved: 0, k: 0, received: 0 })).toBe(0);
    expect(computeCollectedFraction({ solved: 0, k: -1, received: 5 })).toBe(0);
  });
});

describe("computeDisplayedProgress", () => {
  test("stretches a fast 0-1 jump over the minimum second", () => {
    expect(computeDisplayedProgress(1, 0)).toBe(0);
    expect(computeDisplayedProgress(1, 500)).toBe(0.5);
    expect(computeDisplayedProgress(1, 1000)).toBe(1);
    expect(computeDisplayedProgress(1, 2000)).toBe(1);
  });

  test("never speeds up real progress", () => {
    expect(computeDisplayedProgress(0.2, 500)).toBe(0.2);
    expect(computeDisplayedProgress(0.6, 1000)).toBe(0.6);
    expect(computeDisplayedProgress(0, 5000)).toBe(0);
  });

  test("clamps invalid values", () => {
    expect(computeDisplayedProgress(Number.NaN, 500)).toBe(0);
    expect(computeDisplayedProgress(1, Number.NaN)).toBe(0);
    expect(computeDisplayedProgress(-1, 500)).toBe(0);
    expect(computeDisplayedProgress(2, 500)).toBe(0.5);
  });
});
