import { describe, expect, test } from "bun:test";
import reducer, {
  addDiscoveredMemory,
  removeDiscoveredMemory,
  resetDiscoveredMemoriesStore,
  updateDiscoveredMemoryInfo,
} from "../src/store/slices/discoveredMemoriesSlice";
import type { Address } from "../src/types/common";

const first = "0x1111111111111111111111111111111111111111" as const;
const second = "0x2222222222222222222222222222222222222222" as const;
const owner = "0x3333333333333333333333333333333333333333" as const;

describe("discoveredMemoriesSlice", () => {
  test("adds a memory with an addedAt timestamp", () => {
    const next = reducer(
      undefined,
      addDiscoveredMemory({ address: first, owner, title: "First", info: null })
    );

    expect(next.memories).toHaveLength(1);
    expect(next.memories[0]).toMatchObject({
      address: first,
      owner,
      title: "First",
    });
    expect(next.memories[0].addedAt).toBeGreaterThan(0);
  });

  test("dedupes by contract address case-insensitively", () => {
    const checksummed =
      "0xAbCdEfAbCdEfAbCdEfAbCdEfAbCdEfAbCdEfAbCd" as const;
    const lower = checksummed.toLowerCase() as Address;

    let state = reducer(
      undefined,
      addDiscoveredMemory({
        address: checksummed,
        owner,
        title: "First title",
        info: null,
      })
    );
    state = reducer(
      state,
      addDiscoveredMemory({ address: lower, owner, title: "Second title", info: null })
    );

    expect(state.memories).toHaveLength(1);
    expect(state.memories[0].title).toBe("First title");
  });

  test("puts the newest discovery first", () => {
    let state = reducer(
      undefined,
      addDiscoveredMemory({ address: first, owner, title: "First", info: null })
    );
    state = reducer(
      state,
      addDiscoveredMemory({ address: second, owner, title: "Second", info: null })
    );

    expect(state.memories.map((memory) => memory.address)).toEqual([
      second,
      first,
    ]);
  });

  test("updates the cached info after a checkpoint refresh", () => {
    let state = reducer(
      undefined,
      addDiscoveredMemory({ address: first, owner, title: "Old", info: null })
    );
    state = reducer(
      state,
      updateDiscoveredMemoryInfo({
        address: first,
        info: {
          owner,
          title: "Live",
          memoirCount: 7,
          memoirsCP: 3,
          whitelistCP: 1,
          memoirBufferCP: 2,
        },
      })
    );

    expect(state.memories[0].info).toMatchObject({
      title: "Live",
      memoirCount: 7,
      memoirsCP: 3,
    });
    expect(state.memories[0].title).toBe("Live");
  });

  test("removes by contract address case-insensitively", () => {
    const checksummed =
      "0xAbCdEfAbCdEfAbCdEfAbCdEfAbCdEfAbCdEfAbCd" as const;
    let state = reducer(
      undefined,
      addDiscoveredMemory({ address: checksummed, owner, title: "First", info: null })
    );

    state = reducer(
      state,
      removeDiscoveredMemory(checksummed.toLowerCase() as Address)
    );

    expect(state.memories).toEqual([]);
  });

  test("resets the list", () => {
    const state = reducer(
      undefined,
      addDiscoveredMemory({ address: first, owner, title: "First", info: null })
    );

    expect(reducer(state, resetDiscoveredMemoriesStore()).memories).toEqual([]);
  });
});
