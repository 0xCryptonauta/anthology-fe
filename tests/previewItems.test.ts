import { describe, expect, test } from "bun:test";
import type { MemoirInterface } from "../src/store/slices/anthologySlice";
import {
  buildPreviewItems,
  MAX_PREVIEW_ITEMS,
  previewWindow,
} from "../src/utils/previewItems";

const a = "0x11111111111111111111" as const;
const b = "0x22222222222222222222" as const;

const memoir = (title = "memoir"): MemoirInterface => ({
  sender: a,
  title,
  content: "",
  timestamp: "1",
});

describe("buildPreviewItems", () => {
  test("returns one row for a single anthology", () => {
    const items = buildPreviewItems("single", {
      anthology: {
        contractAddr: a,
        title: "[Poetry][Haiku]Spring Rain",
        anthology: [memoir("one"), memoir("two")],
        defaultSkin: "text",
      },
    });

    expect(items).toEqual([
      {
        address: a,
        title: "[Poetry][Haiku]Spring Rain",
        memoirCount: 2,
      },
    ]);
  });

  test("returns one row per anthology for a memory", () => {
    const items = buildPreviewItems("group", {
      localMemory: {
        users: [],
        userContracts: {},
        contractsTitles: { [a]: "[Poetry]First" },
        anthologies: {
          [a]: [memoir()],
          [b]: [memoir(), memoir()],
        },
        defaultSkin: {},
      },
    });

    expect(items).toEqual([
      { address: a, title: "[Poetry]First", memoirCount: 1 },
      { address: b, title: b, memoirCount: 2 },
    ]);
  });

  test("returns an empty list when the payload has neither shape", () => {
    expect(buildPreviewItems("group", {})).toEqual([]);
    expect(buildPreviewItems("single", {})).toEqual([]);
  });

  test("falls back to the address when a title is not an own property", () => {
    const data = JSON.parse(
      '{"localMemory":{"users":[],"userContracts":{},"contractsTitles":{},"anthologies":{"__proto__":[],"constructor":[]},"defaultSkin":{}}}'
    ) as unknown as Parameters<typeof buildPreviewItems>[1];

    expect(buildPreviewItems("group", data)).toEqual([
      { address: "__proto__", title: "__proto__", memoirCount: 0 },
      { address: "constructor", title: "constructor", memoirCount: 0 },
    ]);
  });
});

describe("previewWindow", () => {
  test("caps the rows and reports how many are hidden", () => {
    const items = Array.from({ length: MAX_PREVIEW_ITEMS + 50 }, (_, i) => ({
      address: `0x${i.toString(16).padStart(4, "0")}` as `0x${string}`,
      title: `Anthology ${i}`,
      memoirCount: 1,
    }));

    const { visible, hidden } = previewWindow(items);

    expect(visible).toHaveLength(MAX_PREVIEW_ITEMS);
    expect(hidden).toBe(50);
    expect(visible[0]).toBe(items[0]);
  });

  test("keeps short lists untouched", () => {
    const items = [{ address: a, title: "One", memoirCount: 1 }];

    expect(previewWindow(items)).toEqual({ visible: items, hidden: 0 });
  });
});
