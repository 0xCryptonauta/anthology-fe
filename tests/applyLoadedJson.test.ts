import { describe, expect, test } from "bun:test";
import {
  addMemoryToMemory,
  addOneAnthologyToLocal,
  addressesToMark,
  planImport,
} from "../src/utils/applyLoadedJson";
import { LOCAL_USER_ADDR } from "../src/utils/constants";
import {
  addAnthologiesToLocalMemory,
  addManyMemoirsToUserLocalAnthology,
  mergeLocalContractTitles,
} from "../src/store/slices/localAnthologySlice";
import type { AppDispatch } from "../src/store/redux";
import type { LoadedJson } from "../src/utils/validateJsonContentType";

const contract = "0x12345678901234567890" as const;
const other = "0xabcdefabcdefabcdefab" as const;
const added = "0x99999999999999999999" as const;
const memoir = {
  sender: LOCAL_USER_ADDR,
  title: "t",
  content: "c",
  timestamp: "1",
};

const dispatch = ((action: unknown) => action) as unknown as AppDispatch;

const recordingDispatch = () => {
  const actions: Array<{ type: string; payload?: unknown }> = [];
  const recording = ((action: { type: string; payload?: unknown }) => {
    actions.push(action);
    return action;
  }) as unknown as AppDispatch;
  return { actions, dispatch: recording };
};

const single = {
  anthology: {
    contractAddr: contract,
    title: "T",
    anthology: [memoir],
    defaultSkin: "list",
  },
} as unknown as LoadedJson;

const group = {
  localMemory: {
    users: [LOCAL_USER_ADDR],
    userContracts: { [LOCAL_USER_ADDR]: [contract, other] },
    contractsTitles: { [contract]: "T", [other]: "O" },
    anthologies: { [contract]: [memoir], [other]: [memoir] },
    defaultSkin: { [contract]: "list", [other]: "list" },
  },
} as unknown as LoadedJson;

const received = {
  deviceId: "1x12345678901234567890" as const,
  nametag: "Ana",
  receivedAt: 1,
};

describe("addressesToMark", () => {
  test("excludes existing own anthologies", () => {
    expect(addressesToMark([other], [other], {})).toEqual([]);
  });

  test("includes newly added anthologies", () => {
    expect(addressesToMark([contract], [], {})).toEqual([contract]);
  });

  test("excludes already received anthologies", () => {
    expect(
      addressesToMark([contract], [contract], { [contract]: received })
    ).toEqual([]);
  });

  test("keeps own and new distinct in one batch", () => {
    expect(
      addressesToMark([contract, other, added], [other], {})
    ).toEqual([contract, added]);
  });
});

describe("import helpers return only addresses to mark", () => {
  test("single: own is excluded, new is included, received is included", () => {
    expect(
      addOneAnthologyToLocal(dispatch, single, {
        existingOwn: [contract],
        receivedFrom: {},
      })
    ).toEqual([]);

    expect(
      addOneAnthologyToLocal(dispatch, single, {
        existingOwn: [],
        receivedFrom: {},
      })
    ).toEqual([contract]);

    expect(
      addOneAnthologyToLocal(dispatch, single, {
        existingOwn: [contract],
        receivedFrom: { [contract]: received },
      })
    ).toEqual([]);

    expect(
      addOneAnthologyToLocal(dispatch, single, {
        existingOwn: [contract],
        receivedFrom: { [contract]: received },
        confirmed: new Set([contract]),
      })
    ).toEqual([]);
  });

  test("group: own addresses are excluded and new ones are returned", () => {
    expect(
      addMemoryToMemory(dispatch, group, {
        existingOwn: [other],
        receivedFrom: {},
      })
    ).toEqual([contract]);
  });

  test("malformed single payloads dispatch nothing and mark nothing", () => {
    const bad = {
      anthology: { contractAddr: contract },
    } as unknown as LoadedJson;

    expect(
      addOneAnthologyToLocal(dispatch, bad, {
        existingOwn: [],
        receivedFrom: {},
      })
    ).toEqual([]);
  });

  test("malformed group payloads dispatch nothing and mark nothing", () => {
    const bad = {
      localMemory: {
        users: [],
        userContracts: null,
        contractsTitles: null,
        anthologies: null,
        defaultSkin: null,
      },
    } as unknown as LoadedJson;

    expect(
      addMemoryToMemory(dispatch, bad, {
        existingOwn: [],
        receivedFrom: {},
      })
    ).toEqual([]);
  });
});

describe("planImport", () => {
  test("splits a single share into new and existing", () => {
    expect(planImport(single, { existingOwn: [], receivedFrom: {} })).toEqual({
      newAddresses: [contract],
      existingAddresses: [],
    });

    expect(
      planImport(single, { existingOwn: [contract], receivedFrom: {} })
    ).toEqual({
      newAddresses: [],
      existingAddresses: [contract],
    });
  });

  test("splits a group share and includes orphaned local addresses", () => {
    expect(
      planImport(group, { existingOwn: [other], receivedFrom: {} })
    ).toEqual({
      newAddresses: [contract],
      existingAddresses: [other],
    });

    expect(
      planImport(group, {
        existingOwn: [],
        receivedFrom: {},
        existingLocal: [contract],
      })
    ).toEqual({
      newAddresses: [other],
      existingAddresses: [contract],
    });
  });
});

describe("explicit merge confirmation", () => {
  test("an unconfirmed existing single dispatches nothing", () => {
    const { actions, dispatch } = recordingDispatch();

    const result = addOneAnthologyToLocal(dispatch, single, {
      existingOwn: [contract],
      receivedFrom: {},
    });

    expect(result).toEqual([]);
    expect(actions).toEqual([]);
  });

  test("a confirmed existing single appends memoirs and updates the title", () => {
    const { actions, dispatch } = recordingDispatch();

    addOneAnthologyToLocal(dispatch, single, {
      existingOwn: [],
      receivedFrom: { [contract]: received },
      confirmed: new Set([contract]),
    });

    expect(
      actions.some(
        (action) => action.type === addManyMemoirsToUserLocalAnthology.type
      )
    ).toBe(true);
    expect(
      actions.some((action) => action.type === mergeLocalContractTitles.type)
    ).toBe(true);
  });

  test("never rewrites an own anthology, even with merge confirmation", () => {
    const { actions, dispatch } = recordingDispatch();

    const result = addOneAnthologyToLocal(dispatch, single, {
      existingOwn: [contract],
      receivedFrom: {},
      confirmed: new Set([contract]),
    });

    expect(result).toEqual([]);
    expect(actions).toEqual([]);
  });

  test("a group imports only new addresses unless existing ones are confirmed", () => {
    const unconfirmed = recordingDispatch();
    const unconfirmedResult = addMemoryToMemory(unconfirmed.dispatch, group, {
      existingOwn: [],
      receivedFrom: { [contract]: received },
    });
    const unconfirmedAdd = unconfirmed.actions.find(
      (action) => action.type === addAnthologiesToLocalMemory.type
    );

    expect(unconfirmedResult).toEqual([other]);
    expect(
      Object.keys(
        (unconfirmedAdd?.payload as { anthologies: Record<string, unknown> })
          .anthologies
      )
    ).toEqual([other]);

    const confirmed = recordingDispatch();
    const confirmedResult = addMemoryToMemory(confirmed.dispatch, group, {
      existingOwn: [],
      receivedFrom: { [contract]: received },
      confirmed: new Set([contract]),
    });
    const confirmedAdd = confirmed.actions.find(
      (action) => action.type === addAnthologiesToLocalMemory.type
    );

    expect(confirmedResult).toEqual([other]);
    expect(
      Object.keys(
        (confirmedAdd?.payload as { anthologies: Record<string, unknown> })
          .anthologies
      )
    ).toEqual([contract, other]);
    expect(
      (confirmedAdd?.payload as { allowReadOnly?: string[] }).allowReadOnly
    ).toEqual([contract]);
  });
});
