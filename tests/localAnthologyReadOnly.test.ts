import { describe, expect, test } from "bun:test";
import {
  addAnthologiesToLocalMemory,
  addMemoirToUserLocalAnthology,
  addManyMemoirsToUserLocalAnthology,
  clearMemoirsInUserLocalAnthology,
  deleteConnectionGroup,
  deleteMemoirAtIndexFromUserLocalAnthology,
  deleteUserLocalAnthology,
  localAnthologySlice,
  markAnthologiesReceived,
  mergeLocalContractTitles,
  replaceAnthologySnapshots,
  setDefaultSkin,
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

  test("blocks unconfirmed imports into a read-only anthology", () => {
    let state = base();
    state = reducer(
      state,
      addManyMemoirsToUserLocalAnthology({
        contract,
        memoirs: [{ ...memoir, title: "new" }],
      })
    );
    expect(state.anthologies[contract]).toHaveLength(1);
  });

  test("allows a confirmed merge into a read-only anthology", () => {
    let state = base();
    state = reducer(
      state,
      addManyMemoirsToUserLocalAnthology({
        contract,
        memoirs: [{ ...memoir, title: "new" }],
        allowReadOnly: true,
      })
    );
    expect(state.anthologies[contract]).toHaveLength(2);
  });

  test("deduplicates memoirs by title, content, and timestamp", () => {
    let state = base();
    state = reducer(
      state,
      addManyMemoirsToUserLocalAnthology({
        contract: other,
        memoirs: [memoir, { ...memoir, title: "new" }, memoir],
      })
    );

    expect(state.anthologies[other]).toHaveLength(2);
  });

  test("bulk imports respect the read-only confirmation", () => {
    let state = base();
    state = reducer(
      state,
      addAnthologiesToLocalMemory({
        anthologies: { [contract]: [{ ...memoir, title: "new" }] },
      })
    );
    expect(state.anthologies[contract]).toHaveLength(1);

    state = reducer(
      state,
      addAnthologiesToLocalMemory({
        anthologies: { [contract]: [{ ...memoir, title: "newer" }] },
        allowReadOnly: [contract],
      })
    );
    expect(state.anthologies[contract]).toHaveLength(2);
  });

  test("skin changes on a read-only anthology need confirmation", () => {
    let state = base();
    state = reducer(
      state,
      setDefaultSkin({ contract, newDefaultSkin: "text" })
    );
    expect(state.defaultSkin[contract]).toBeUndefined();

    state = reducer(
      state,
      setDefaultSkin({
        contract,
        newDefaultSkin: "text",
        allowReadOnly: true,
      })
    );
    expect(state.defaultSkin[contract]).toBe("text");
  });

  test("mergeLocalContractTitles can rename a connected anthology", () => {
    let state = base();
    state = reducer(
      state,
      mergeLocalContractTitles({ [contract]: "Merged" })
    );
    expect(state.contractsTitles[contract]).toBe("Merged");
  });

  test("markAnthologiesReceived preserves the first provenance", () => {
    let state = base();
    state = reducer(
      state,
      markAnthologiesReceived({
        addresses: [contract],
        deviceId: "1x99999999999999999999",
        nametag: "Mallory",
        receivedAt: 99,
      })
    );
    expect(state.receivedFrom[contract]?.nametag).toBe("Ana");
    expect(state.receivedFrom[contract]?.deviceId).toBe(sender.deviceId);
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

  test("markAnthologiesReceived records the checkpoint time", () => {
    const added = "0x99999999999999999999" as const;
    let state = base();
    state = {
      ...state,
      anthologies: { ...state.anthologies, [added]: [memoir] },
    };
    state = reducer(
      state,
      markAnthologiesReceived({
        addresses: [added],
        deviceId: sender.deviceId,
        nametag: "Ana",
        receivedAt: 20,
        sharedAt: 1234,
      })
    );
    expect(state.receivedFrom[added]?.sharedAt).toBe(1234);
  });

  test("snapshot replacement needs confirmation on a read-only anthology", () => {
    let state = base();
    state = reducer(
      state,
      replaceAnthologySnapshots({
        anthologies: { [contract]: [{ ...memoir, title: "new" }] },
        titles: { [contract]: "New" },
        skins: { [contract]: "text" },
        sharedAt: 20,
        senderDeviceId: sender.deviceId,
      })
    );
    expect(state.anthologies[contract]).toEqual([memoir]);
    expect(state.contractsTitles[contract]).toBe("Shared");
    expect(state.defaultSkin[contract]).toBeUndefined();
    expect(state.receivedFrom[contract]?.sharedAt).toBeUndefined();
  });

  test("a confirmed snapshot replaces the copy and records the checkpoint", () => {
    let state = base();
    state = reducer(
      state,
      replaceAnthologySnapshots({
        anthologies: { [contract]: [{ ...memoir, title: "new" }] },
        titles: { [contract]: "New" },
        skins: { [contract]: "text" },
        sharedAt: 20,
        senderDeviceId: sender.deviceId,
        allowReadOnly: true,
      })
    );
    expect(state.anthologies[contract]).toEqual([{ ...memoir, title: "new" }]);
    expect(state.contractsTitles[contract]).toBe("New");
    expect(state.defaultSkin[contract]).toBe("text");
    expect(state.receivedFrom[contract]).toEqual({
      ...sender,
      sharedAt: 20,
    });
  });

  test("snapshot replacement adds new addresses to the local user", () => {
    const added = "0x99999999999999999999" as const;
    let state = base();
    state = reducer(
      state,
      replaceAnthologySnapshots({
        anthologies: { [added]: [memoir] },
        titles: { [added]: "New" },
        skins: { [added]: "list" },
        sharedAt: 20,
        senderDeviceId: sender.deviceId,
      })
    );
    expect(state.userContracts[LOCAL_USER_ADDR]).toContain(added);
    expect(state.anthologies[added]).toEqual([memoir]);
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

describe("deleteConnectionGroup", () => {
  const second = "0x99999999999999999999" as const;
  const otherDeviceAnthology = "0x88888888888888888888" as const;
  const otherDevice = "1x99999999999999999999" as const;

  test("removes every anthology from the device and keeps other groups", () => {
    let state = base();
    state = {
      ...state,
      anthologies: {
        ...state.anthologies,
        [second]: [memoir],
        [otherDeviceAnthology]: [memoir],
      },
      contractsTitles: {
        ...state.contractsTitles,
        [second]: "Second",
        [otherDeviceAnthology]: "Other device",
      },
      defaultSkin: {
        ...state.defaultSkin,
        [second]: "text",
        [otherDeviceAnthology]: "list",
      },
      userContracts: {
        [LOCAL_USER_ADDR]: [contract, second, other, otherDeviceAnthology],
      },
      receivedFrom: {
        [contract]: sender,
        [second]: sender,
        [otherDeviceAnthology]: { ...sender, deviceId: otherDevice },
      },
    };

    state = reducer(
      state,
      deleteConnectionGroup({ deviceId: sender.deviceId })
    );

    expect(state.anthologies[contract]).toBeUndefined();
    expect(state.anthologies[second]).toBeUndefined();
    expect(state.anthologies[other]).toHaveLength(1);
    expect(state.anthologies[otherDeviceAnthology]).toHaveLength(1);

    expect(state.receivedFrom[contract]).toBeUndefined();
    expect(state.receivedFrom[second]).toBeUndefined();
    expect(state.receivedFrom[otherDeviceAnthology]?.deviceId).toBe(
      otherDevice
    );

    expect(state.userContracts[LOCAL_USER_ADDR]).toEqual([
      other,
      otherDeviceAnthology,
    ]);
  });

  test("removes the local user when no contracts remain", () => {
    let state = base();
    state = {
      ...state,
      anthologies: { [contract]: [memoir] },
      contractsTitles: { [contract]: "Shared" },
      defaultSkin: { [contract]: "list" },
      userContracts: { [LOCAL_USER_ADDR]: [contract] },
      receivedFrom: { [contract]: sender },
    };

    state = reducer(
      state,
      deleteConnectionGroup({ deviceId: sender.deviceId })
    );

    expect(state.userContracts[LOCAL_USER_ADDR]).toBeUndefined();
    expect(state.users).not.toContain(LOCAL_USER_ADDR);
  });
});
