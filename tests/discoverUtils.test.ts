import { describe, expect, test } from "bun:test";
import {
  filterDiscoverableUsers,
  findOwnDiscoverEntry,
  pickDiscoveries,
  sameAddress,
} from "../src/utils/discover";

const a = "0x1111111111111111111111111111111111111111" as const;
const b = "0xAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAa" as const;
const c = "0x3333333333333333333333333333333333333333" as const;
const c1 = "0x4444444444444444444444444444444444444444" as const;
const c2 = "0x5555555555555555555555555555555555555555" as const;

describe("sameAddress", () => {
  test("compares checksum casing insensitively", () => {
    expect(sameAddress(b, b.toLowerCase())).toBe(true);
  });

  test("rejects missing or different addresses", () => {
    expect(sameAddress(undefined, a)).toBe(false);
    expect(sameAddress(a, c)).toBe(false);
  });
});

describe("filterDiscoverableUsers", () => {
  test("removes the connected wallet from the curated list", () => {
    expect(filterDiscoverableUsers([a, b, c], b)).toEqual([a, c]);
  });

  test("keeps everyone when no wallet is connected", () => {
    expect(filterDiscoverableUsers([a, b], undefined)).toEqual([a, b]);
  });
});

describe("findOwnDiscoverEntry", () => {
  test("finds the own address case-insensitively", () => {
    expect(findOwnDiscoverEntry([a, b], b.toLowerCase())).toBe(b);
  });

  test("returns undefined when the wallet is not curated", () => {
    expect(findOwnDiscoverEntry([a], c)).toBeUndefined();
    expect(findOwnDiscoverEntry([a], undefined)).toBeUndefined();
  });
});

describe("pickDiscoveries", () => {
  test("exports only curated users and their cached contracts", () => {
    const result = pickDiscoveries({
      users: [a],
      userContracts: { [a]: [c1], [b]: [c2] },
      contractsTitles: { [c1]: "Kept", [c2]: "Dropped" },
    });

    expect(result).toEqual({
      users: [a],
      userContracts: { [a]: [c1] },
      contractsTitles: { [c1]: "Kept" },
    });
  });

  test("keeps a curated user with no cached contracts", () => {
    const result = pickDiscoveries({
      users: [a],
      userContracts: {},
      contractsTitles: {},
    });

    expect(result).toEqual({
      users: [a],
      userContracts: { [a]: [] },
      contractsTitles: {},
    });
  });
});
