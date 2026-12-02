import { describe, expect, test } from "bun:test";
import factoryReducer, {
  migrateToCuratedDiscover,
  removeDiscoveredUser,
  updateUsers,
} from "../src/store/slices/factorySlice";

const user = "0x1111111111111111111111111111111111111111" as const;
const contract = "0x2222222222222222222222222222222222222222" as const;

describe("migrateToCuratedDiscover", () => {
  test("clears the auto-loaded factory cache and marks Discover curated", () => {
    const initial = factoryReducer(undefined, { type: "@@INIT" });
    const state = {
      ...initial,
      users: [user],
      userContracts: { [user]: [contract] },
      contractsTitles: { [contract]: "Old title" },
      usersCP: 12,
      usersSyncedCP: 12,
      discoverCurated: false,
    };

    const next = factoryReducer(state, migrateToCuratedDiscover());

    expect(next.users).toEqual([]);
    expect(next.userContracts).toEqual({});
    expect(next.contractsTitles).toEqual({});
    expect(next.usersCP).toBe(0);
    expect(next.usersSyncedCP).toBe(0);
    expect(next.discoverCurated).toBe(true);
  });
});

describe("updateUsers", () => {
  test("dedupes addresses case-insensitively", () => {
    const initial = factoryReducer(undefined, { type: "@@INIT" });
    const lower = "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd" as const;
    const checksummed = "0xAbCdEfAbCdEfAbCdEfAbCdEfAbCdEfAbCdEfAbCd" as const;

    const next = factoryReducer(initial, updateUsers([lower, checksummed]));

    expect(next.users).toHaveLength(1);
  });
});

describe("removeDiscoveredUser", () => {
  test("removes the address case-insensitively", () => {
    const initial = factoryReducer(undefined, { type: "@@INIT" });
    const checksummed = "0xAbCdEfAbCdEfAbCdEfAbCdEfAbCdEfAbCdEfAbCd" as const;
    const state = { ...initial, users: [checksummed] };

    const next = factoryReducer(
      state,
      removeDiscoveredUser(checksummed.toLowerCase() as `0x${string}`)
    );

    expect(next.users).toEqual([]);
  });
});
