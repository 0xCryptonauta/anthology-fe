import { describe, expect, test } from "bun:test";
import {
  addAnthologiesToLocalMemory,
  addMemoirToUserLocalAnthology,
  addManyMemoirsToUserLocalAnthology,
  clearMemoirsInUserLocalAnthology,
  deleteMemoirAtIndexFromUserLocalAnthology,
  deleteUserLocalAnthology,
  localAnthologySlice,
  markAnthologiesReceived,
  setManyDefaultSkin,
  updateLocalContractTitles,
  updateLocalUserContracts,
  updateMemoirInUserLocalAnthology,
  updateUserLocalAnthologyTitle,
} from "../src/store/slices/localAnthologySlice";
import { LOCAL_USER_ADDR } from "../src/utils/constants";

const reducer = localAnthologySlice.reducer;
const contract = "0x12345678901234567890" as const;
const other = "0xabcdefabcdefabcdefab" as const;
const memoir = {
  sender: LOCAL_USER_ADDR,
  title: "t",
  content: "c",
  timestamp: "1",
};
const sender = {
  deviceId: "1x12345678901234567890" as const,
  nametag: "Ana",
  receivedAt: 10,
};

const base = () => {
  const state = reducer(undefined, { type: "@@INIT" });
  return {
    ...state,
    anthologies: { [contract]: [memoir], [other]: [memoir] },
    receivedFrom: { [contract]: sender },
    contractsTitles: { [contract]: "Shared", [other]: "Mine" },
    userContracts: { [LOCAL_USER_ADDR]: [contract, other] },
  };
};

describe("read-only connected anthologies", () => {
  test("blocks add, edit, delete, clear, and rename", () => {
    let state = base();
    state = reducer(
      state,
      addMemoirToUserLocalAnthology({ contract, memoir })
    );
    expect(state.anthologies[contract]).toHaveLength(1);

    state = reducer(
      state,
      updateMemoirInUserLocalAnthology({
        contract,
        index: 0,
        title: "x",
        content: "y",
      })
    );
    expect(state.anthologies[contract][0].title).toBe("t");

    state = reducer(
      state,
      deleteMemoirAtIndexFromUserLocalAnthology({ contract, index: 0 })
    );
    expect(state.anthologies[contract]).toHaveLength(1);

    state = reducer(state, clearMemoirsInUserLocalAnthology({ contract }));
    expect(state.anthologies[contract]).toHaveLength(1);

    state = reducer(
      state,
      updateUserLocalAnthologyTitle({ contract, newTitle: "x" })
    );
    expect(state.contractsTitles[contract]).toBe("Shared");
  });

  test("still allows edits on own anthologies", () => {
    let state = base();
    state = reducer(
      state,
      addMemoirToUserLocalAnthology({ contract: other, memoir })
    );
    expect(state.anthologies[other]).toHaveLength(2);
  });

  test("still allows imports to append", () => {
    let state = base();
    state = reducer(
      state,
      addManyMemoirsToUserLocalAnthology({
        contract,
        memoirs: [{ ...memoir, title: "new" }],
      })
    );
    expect(state.anthologies[contract]).toHaveLength(2);
  });

  test("markAnthologiesReceived only marks existing anthologies", () => {
    const added = "0x99999999999999999999" as const;
    let state = base();
    state = {
      ...state,
      anthologies: { ...state.anthologies, [added]: [memoir] },
    };
    state = reducer(
      state,
      markAnthologiesReceived({
        addresses: [added, "0xdeadbeefdeadbeefdead" as const],
        deviceId: sender.deviceId,
        nametag: "Ana",
        receivedAt: 20,
      })
    );
    expect(state.receivedFrom[added]?.nametag).toBe("Ana");
    expect(
      state.receivedFrom["0xdeadbeefdeadbeefdead" as const]
    ).toBeUndefined();
  });

  test("updateLocalContractTitles skips connected titles", () => {
    let state = base();
    state = reducer(
      state,
      updateLocalContractTitles({ [contract]: "Renamed", [other]: "Mine2" })
    );
    expect(state.contractsTitles[contract]).toBe("Shared");
    expect(state.contractsTitles[other]).toBe("Mine2");
  });

  test("deleteUserLocalAnthology removes provenance", () => {
    let state = base();
    state = reducer(
      state,
      deleteUserLocalAnthology({ user: LOCAL_USER_ADDR, contract })
    );
    expect(state.receivedFrom[contract]).toBeUndefined();
  });
});

describe("import maps with prototype keys", () => {
  const hasOwn = (value: object, key: string) =>
    Object.prototype.hasOwnProperty.call(value, key);

  test("updateLocalUserContracts ignores dangerous and non-array entries", () => {
    let state = base();
    const payload = JSON.parse(
      '{"__proto__":["0x1"],"constructor":["0x2"],"toString":["0x3"],"0xaaa":["0xbbb"],"0xccc":"nope"}'
    );

    expect(() => {
      state = reducer(state, updateLocalUserContracts(payload));
    }).not.toThrow();

    expect(state.userContracts["0xaaa"]).toEqual(["0xbbb"]);
    expect(hasOwn(state.userContracts, "__proto__")).toBe(false);
    expect(hasOwn(state.userContracts, "constructor")).toBe(false);
    expect(hasOwn(state.userContracts, "toString")).toBe(false);
    expect(hasOwn(state.userContracts, "0xccc")).toBe(false);
  });

  test("updateLocalContractTitles ignores dangerous keys", () => {
    let state = base();
    const payload = JSON.parse(
      '{"__proto__":"x","constructor":"y","0xaaa":"New"}'
    );

    expect(() => {
      state = reducer(state, updateLocalContractTitles(payload));
    }).not.toThrow();

    expect(state.contractsTitles["0xaaa"]).toBe("New");
    expect(hasOwn(state.contractsTitles, "__proto__")).toBe(false);
    expect(hasOwn(state.contractsTitles, "constructor")).toBe(false);
  });

  test("setManyDefaultSkin ignores dangerous keys", () => {
    let state = base();
    const payload = JSON.parse(
      '{"__proto__":"text","constructor":"json","0xaaa":"list"}'
    );

    expect(() => {
      state = reducer(state, setManyDefaultSkin(payload));
    }).not.toThrow();

    expect(state.defaultSkin["0xaaa"]).toBe("list");
    expect(hasOwn(state.defaultSkin, "__proto__")).toBe(false);
    expect(hasOwn(state.defaultSkin, "constructor")).toBe(false);
  });

  test("addManyMemoirsToUserLocalAnthology ignores a prototype contract", () => {
    let state = base();

    expect(() => {
      state = reducer(
        state,
        addManyMemoirsToUserLocalAnthology({
          contract: "__proto__" as never,
          memoirs: [memoir],
        })
      );
    }).not.toThrow();

    expect(hasOwn(state.anthologies, "__proto__")).toBe(false);
  });

  test("addAnthologiesToLocalMemory ignores prototype keys", () => {
    let state = base();
    const anthologies = JSON.parse(
      '{"__proto__":[{"sender":"0x1","title":"t","content":"c","timestamp":"1"}],"constructor":[],"0xaaa":[]}'
    );

    expect(() => {
      state = reducer(state, addAnthologiesToLocalMemory({ anthologies }));
    }).not.toThrow();

    expect(hasOwn(state.anthologies, "__proto__")).toBe(false);
    expect(state.anthologies["0xaaa"]).toEqual([]);
  });
});
