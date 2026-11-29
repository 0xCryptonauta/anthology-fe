import { describe, expect, test } from "bun:test";
import { computeCollectedPercent } from "../src/utils/qrStreamProgress";

describe("computeCollectedPercent", () => {
  test("returns 0 before the session locks on", () => {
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
