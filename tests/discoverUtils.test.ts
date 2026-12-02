import { describe, expect, test } from "bun:test";
import {
  filterDiscoverableUsers,
  sameAddress,
} from "../src/utils/discover";

const a = "0x1111111111111111111111111111111111111111" as const;
const b = "0xAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAa" as const;
const c = "0x3333333333333333333333333333333333333333" as const;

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
