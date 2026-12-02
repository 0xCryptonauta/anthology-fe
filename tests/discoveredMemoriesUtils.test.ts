import { describe, expect, test } from "bun:test";
import {
  groupDiscoveredMemories,
  shouldRefreshAnthology,
} from "../src/utils/discoveredMemories";
import type {
  DiscoveredMemory,
  DiscoveredMemoryInfo,
} from "../src/store/slices/discoveredMemoriesSlice";

const ownerA = "0x1111111111111111111111111111111111111111" as const;
const ownerB = "0x2222222222222222222222222222222222222222" as const;
const c1 = "0x3333333333333333333333333333333333333333" as const;
const c2 = "0x4444444444444444444444444444444444444444" as const;
const c3 = "0x5555555555555555555555555555555555555555" as const;

const infoForC1: DiscoveredMemoryInfo = {
  owner: ownerA,
  title: "Live A1",
  memoirCount: 4,
  memoirsCP: 10,
  whitelistCP: 1,
  memoirBufferCP: 2,
};

const memories: DiscoveredMemory[] = [
  { address: c1, owner: ownerA, title: "Fallback A1", info: infoForC1, addedAt: 2 },
  { address: c2, owner: ownerA, title: "Fallback A2", info: null, addedAt: 3 },
  { address: c3, owner: ownerB, title: "Fallback B1", info: null, addedAt: 1 },
];

describe("groupDiscoveredMemories", () => {
  test("groups only the discovered contracts by owner with cached info", () => {
    const groups = groupDiscoveredMemories(memories);

    expect(groups).toHaveLength(2);
    expect(groups[0].owner).toBe(ownerA);
    expect(groups[0].latestAddedAt).toBe(3);
    expect(
      groups[0].anthologies.map((anthology) => ({
        address: anthology.address,
        title: anthology.title,
        memoirCount: anthology.memoirCount,
      }))
    ).toEqual([
      { address: c2, title: "Fallback A2", memoirCount: 0 },
      { address: c1, title: "Live A1", memoirCount: 4 },
    ]);
    expect(groups[1].owner).toBe(ownerB);
    expect(groups[1].anthologies).toHaveLength(1);
  });

  test("can hide the connected wallet's own anthologies", () => {
    expect(groupDiscoveredMemories(memories, ownerA)).toHaveLength(1);
    expect(groupDiscoveredMemories(memories, ownerA)[0].owner).toBe(ownerB);
  });
});

describe("shouldRefreshAnthology", () => {
  test("fetches when there is no cached info", () => {
    expect(shouldRefreshAnthology(undefined, 10)).toBe(true);
    expect(shouldRefreshAnthology(null, 10)).toBe(true);
  });

  test("refreshes only when the memoir checkpoint changes", () => {
    expect(shouldRefreshAnthology(infoForC1, 10)).toBe(false);
    expect(shouldRefreshAnthology(infoForC1, 10n)).toBe(false);
    expect(shouldRefreshAnthology(infoForC1, 11)).toBe(true);
  });

  test("keeps the cache when the checkpoint read fails", () => {
    expect(shouldRefreshAnthology(infoForC1, undefined)).toBe(false);
  });
});
