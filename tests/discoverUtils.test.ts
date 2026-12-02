import { describe, expect, test } from "bun:test";
import {
  buildDiscoveriesPayload,
  discoveriesToMemories,
  sameAddress,
} from "../src/utils/discover";
import type { DiscoveredMemory } from "../src/store/slices/discoveredMemoriesSlice";

const ownerA = "0x1111111111111111111111111111111111111111" as const;
const ownerB = "0xAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAa" as const;
const c1 = "0x2222222222222222222222222222222222222222" as const;
const c2 = "0x3333333333333333333333333333333333333333" as const;
const c3 = "0x4444444444444444444444444444444444444444" as const;

const memories: DiscoveredMemory[] = [
  {
    address: c1,
    owner: ownerA,
    title: "A one",
    info: null,
    addedAt: 3,
  },
  {
    address: c2,
    owner: ownerA,
    title: "A two",
    info: null,
    addedAt: 2,
  },
  {
    address: c3,
    owner: ownerB,
    title: "B one",
    info: null,
    addedAt: 1,
  },
];

describe("sameAddress", () => {
  test("compares checksum casing insensitively", () => {
    expect(sameAddress(ownerB, ownerB.toLowerCase())).toBe(true);
  });

  test("rejects missing or different addresses", () => {
    expect(sameAddress(undefined, ownerA)).toBe(false);
    expect(sameAddress(ownerA, ownerB)).toBe(false);
  });
});

describe("buildDiscoveriesPayload", () => {
  test("groups only the discovered contracts under their owners", () => {
    expect(buildDiscoveriesPayload(memories)).toEqual({
      users: [ownerA, ownerB],
      userContracts: {
        [ownerA]: [c1, c2],
        [ownerB]: [c3],
      },
      contractsTitles: {
        [c1]: "A one",
        [c2]: "A two",
        [c3]: "B one",
      },
    });
  });

  test("drops the connected wallet when an own address is supplied", () => {
    expect(buildDiscoveriesPayload(memories, ownerA).users).toEqual([ownerB]);
  });

  test("prefers the checkpoint-refreshed title over the add-time fallback", () => {
    const refreshed = {
      ...memories[0],
      title: "Fallback title",
      info: {
        owner: ownerA,
        title: "Live title",
        memoirCount: 7,
        memoirsCP: 3,
        whitelistCP: 1,
        memoirBufferCP: 2,
      },
    };

    expect(
      buildDiscoveriesPayload([refreshed]).contractsTitles[c1]
    ).toBe("Live title");
  });
});

describe("discoveriesToMemories", () => {
  test("turns the export shape into discovery entries", () => {
    expect(
      discoveriesToMemories({
        users: [ownerA],
        userContracts: { [ownerA]: [c1, c2] },
        contractsTitles: { [c1]: "A one", [c2]: "A two" },
      })
    ).toEqual([
      { address: c1, owner: ownerA, title: "A one", info: null },
      { address: c2, owner: ownerA, title: "A two", info: null },
    ]);
  });

  test("dedupes a contract repeated under another owner", () => {
    expect(
      discoveriesToMemories({
        users: [ownerA, ownerB],
        userContracts: {
          [ownerA]: [c1],
          [ownerB]: [c1],
        },
        contractsTitles: { [c1]: "A one" },
      })
    ).toEqual([{ address: c1, owner: ownerA, title: "A one", info: null }]);
  });
});
