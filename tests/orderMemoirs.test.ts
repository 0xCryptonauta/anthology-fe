import { describe, expect, test } from "bun:test";
import { selectMemoirsForAnthology } from "../src/hooks/useOrderedMemoirs";
import type { RootState } from "../src/store/redux";
import type { Address } from "../src/types/common";
import { orderMemoirIndexes } from "../src/utils/orderMemoirs";

const emptyState = {
  localAnthology: { anthologies: {} },
  anthology: {},
} as unknown as RootState;

describe("orderMemoirIndexes", () => {
  test("returns an empty list when the memoir list is missing", () => {
    expect(
      orderMemoirIndexes({
        memoirs: undefined as never,
        order: "Newer",
      })
    ).toEqual([]);
  });

  test("still orders a real list", () => {
    const memoirs = [
      { sender: "0x1", title: "Older", content: "", timestamp: "1" },
      { sender: "0x1", title: "Newer", content: "", timestamp: "2" },
    ] as never;

    expect(orderMemoirIndexes({ memoirs, order: "Newer" })).toEqual([1, 0]);
  });
});

describe("selectMemoirsForAnthology", () => {
  test("returns an empty list for a missing local anthology", () => {
    expect(
      selectMemoirsForAnthology(
        emptyState,
        "0x12345678901234567890" as Address
      )
    ).toEqual([]);
  });

  test("returns an empty list for a missing on-chain anthology", () => {
    expect(
      selectMemoirsForAnthology(
        emptyState,
        "0x1234567890123456789012345678901234567890" as Address
      )
    ).toEqual([]);
  });
});
