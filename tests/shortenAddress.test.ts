import { describe, expect, test } from "bun:test";
import { shortenMemoryAddress } from "../src/utils/shortenAddress";

describe("shortenMemoryAddress", () => {
  test("keeps five characters after 0x and the last five", () => {
    expect(
      shortenMemoryAddress("0x1234567890abcdef1234567890abcdef12345678")
    ).toBe("0x12345...45678");
  });
});
