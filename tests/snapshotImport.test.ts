import { describe, expect, test } from "bun:test";
import {
  applySnapshotImport,
  planSnapshotImport,
} from "../src/utils/applyLoadedJson";
import type { SnapshotImportContext } from "../src/utils/applyLoadedJson";
import {
  replaceAnthologySnapshots,
  type localAnthologyState,
} from "../src/store/slices/localAnthologySlice";
import { LOCAL_USER_ADDR } from "../src/utils/constants";
import type { AppDispatch } from "../src/store/redux";
import type { LoadedJson } from "../src/utils/validateJsonContentType";

const contract = "0x12345678901234567890" as const;
const other = "0xabcdefabcdefabcdefab" as const;
const deviceId = "1x12345678901234567890" as const;
const otherDevice = "1x99999999999999999999" as const;

const memoir = {
  sender: LOCAL_USER_ADDR,
  title: "t",
  content: "c",
  timestamp: "1",
};
const newerMemoir = {
  sender: LOCAL_USER_ADDR,
  title: "t2",
  content: "c2",
  timestamp: "2",
};

const received = (sharedAt?: number) => ({
  deviceId,
  nametag: "Ana",
  receivedAt: 10,
  ...(sharedAt === undefined ? {} : { sharedAt }),
});

const localState = (
  overrides: Partial<localAnthologyState> = {}
): localAnthologyState => ({
  users: [LOCAL_USER_ADDR],
  userContracts: { [LOCAL_USER_ADDR]: [contract] },
  contractsTitles: { [contract]: "T" },
  anthologies: { [contract]: [memoir] },
  defaultSkin: { [contract]: "list" },
  receivedFrom: { [contract]: received(1000) },
  ...overrides,
});

const single = (
  memoirs = [memoir],
  title = "T",
  skin = "list"
): LoadedJson =>
  ({
    anthology: {
      contractAddr: contract,
      title,
      anthology: memoirs,
      defaultSkin: skin,
    },
  }) as LoadedJson;

const group = (
  overrides: Record<string, unknown> = {}
): LoadedJson =>
  ({
    localMemory: {
      users: [LOCAL_USER_ADDR],
      userContracts: { [LOCAL_USER_ADDR]: [contract, other] },
      contractsTitles: { [contract]: "T", [other]: "O" },
      anthologies: { [contract]: [memoir], [other]: [newerMemoir] },
      defaultSkin: { [contract]: "list", [other]: "text" },
      ...overrides,
    },
  }) as unknown as LoadedJson;

const context = (
  local = localState(),
  sharedAt: number | undefined = 2000,
  confirmed = false
): SnapshotImportContext => ({
  local,
  senderDeviceId: deviceId,
  sharedAt,
  confirmed,
});

const recordingDispatch = () => {
  const actions: Array<{ type: string; payload?: unknown }> = [];
  const recording = ((action: { type: string; payload?: unknown }) => {
    actions.push(action);
    return action;
  }) as unknown as AppDispatch;
  return { actions, dispatch: recording };
};

describe("planSnapshotImport", () => {
  test("classifies an unknown address as new", () => {
    const local = localState({
      userContracts: { [LOCAL_USER_ADDR]: [] },
      contractsTitles: {},
      anthologies: {},
      defaultSkin: {},
      receivedFrom: {},
    });

    const plan = planSnapshotImport(single(), context(local));

    expect(plan.entries[0].relation).toBe("new");
    expect(plan.entries[0].addedMemoirs).toBe(1);
    expect(plan.entries[0].removedMemoirs).toBe(0);
    expect(plan.newAddresses).toEqual([contract]);
    expect(plan.updates).toEqual([]);
  });

  test("treats identical content as up to date even with a newer checkpoint", () => {
    const plan = planSnapshotImport(single(), context(localState(), 5000));

    expect(plan.entries[0].relation).toBe("same");
    expect(plan.entries[0].addedMemoirs).toBe(0);
    expect(plan.entries[0].removedMemoirs).toBe(0);
    expect(plan.unchanged).toHaveLength(1);
    expect(plan.updates).toEqual([]);
  });

  test("classifies changed content with a newer checkpoint", () => {
    const plan = planSnapshotImport(
      single([memoir, newerMemoir]),
      context(localState(), 2000)
    );

    expect(plan.entries[0].relation).toBe("newer");
    expect(plan.entries[0].addedMemoirs).toBe(1);
    expect(plan.entries[0].removedMemoirs).toBe(0);
    expect(plan.updates.map((entry) => entry.address)).toEqual([contract]);
  });

  test("classifies changed content with an older checkpoint", () => {
    const plan = planSnapshotImport(
      single([memoir, newerMemoir]),
      context(localState(), 500)
    );

    expect(plan.entries[0].relation).toBe("older");
  });

  test("counts memoirs removed by an older checkpoint", () => {
    const plan = planSnapshotImport(single([]), context(localState(), 500));

    expect(plan.entries[0].relation).toBe("older");
    expect(plan.entries[0].addedMemoirs).toBe(0);
    expect(plan.entries[0].removedMemoirs).toBe(1);
  });

  test("counts an edited memoir as added and removed", () => {
    const plan = planSnapshotImport(
      single([{ ...memoir, content: "edited" }]),
      context(localState(), 2000)
    );

    expect(plan.entries[0].addedMemoirs).toBe(1);
    expect(plan.entries[0].removedMemoirs).toBe(1);
  });

  test("classifies a legacy receipt without a checkpoint as unknown", () => {
    const local = localState({
      receivedFrom: { [contract]: received() },
    });

    const plan = planSnapshotImport(
      single([memoir, newerMemoir]),
      context(local)
    );

    expect(plan.entries[0].relation).toBe("unknown");
  });

  test("does not compare checkpoints across different senders", () => {
    const local = localState({
      receivedFrom: { [contract]: { ...received(1000), deviceId: otherDevice } },
    });

    const plan = planSnapshotImport(
      single([memoir, newerMemoir]),
      context(local)
    );

    expect(plan.entries[0].relation).toBe("unknown");
  });

  test("classifies an editable local anthology as own", () => {
    const local = localState({ receivedFrom: {} });

    const plan = planSnapshotImport(single(), context(local));

    expect(plan.entries[0].relation).toBe("own");
    expect(plan.ownAddresses).toEqual([contract]);
    expect(plan.updates).toEqual([]);
  });

  test("plans a group with new and unchanged anthologies", () => {
    const plan = planSnapshotImport(group(), context(localState()));

    expect(
      plan.entries.map((entry) => [entry.address, entry.relation])
    ).toEqual([
      [contract, "same"],
      [other, "new"],
    ]);
    expect(plan.newAddresses).toEqual([other]);
  });
});

describe("applySnapshotImport", () => {
  test("adds a new anthology and returns it for provenance", () => {
    const local = localState({
      userContracts: { [LOCAL_USER_ADDR]: [] },
      contractsTitles: {},
      anthologies: {},
      defaultSkin: {},
      receivedFrom: {},
    });
    const { actions, dispatch } = recordingDispatch();

    const result = applySnapshotImport(
      dispatch,
      single(),
      context(local, 2000)
    );

    expect(result).toEqual({
      toMark: [contract],
      added: 1,
      replaced: 0,
      skippedOwn: 0,
    });

    const replace = actions.find(
      (action) => action.type === replaceAnthologySnapshots.type
    );
    expect(replace).toBeDefined();
    expect(
      (replace?.payload as { anthologies: Record<string, unknown> }).anthologies[
        contract
      ]
    ).toEqual([memoir]);
    expect(
      (replace?.payload as { sharedAt?: number }).sharedAt
    ).toBe(2000);
    expect(
      (replace?.payload as { senderDeviceId?: string }).senderDeviceId
    ).toBe(deviceId);
    expect(
      (replace?.payload as { allowReadOnly?: boolean }).allowReadOnly
    ).toBe(false);
  });

  test("does not replace an existing anthology before confirmation", () => {
    const { actions, dispatch } = recordingDispatch();

    const result = applySnapshotImport(
      dispatch,
      single([memoir, newerMemoir]),
      context(localState(), 2000, false)
    );

    expect(result).toEqual({
      toMark: [],
      added: 0,
      replaced: 0,
      skippedOwn: 0,
    });
    expect(actions).toEqual([]);
  });

  test("replaces an existing received anthology after confirmation", () => {
    const { actions, dispatch } = recordingDispatch();

    const result = applySnapshotImport(
      dispatch,
      single([memoir, newerMemoir]),
      context(localState(), 2000, true)
    );

    expect(result).toEqual({
      toMark: [],
      added: 0,
      replaced: 1,
      skippedOwn: 0,
    });

    const replace = actions.find(
      (action) => action.type === replaceAnthologySnapshots.type
    );
    expect(
      (replace?.payload as { allowReadOnly?: boolean }).allowReadOnly
    ).toBe(true);
    expect(
      (replace?.payload as { anthologies: Record<string, unknown> }).anthologies[
        contract
      ]
    ).toEqual([memoir, newerMemoir]);
  });

  test("never touches an own anthology", () => {
    const local = localState({ receivedFrom: {} });
    const { actions, dispatch } = recordingDispatch();

    const result = applySnapshotImport(
      dispatch,
      single([memoir, newerMemoir]),
      context(local, 2000, true)
    );

    expect(result).toEqual({
      toMark: [],
      added: 0,
      replaced: 0,
      skippedOwn: 1,
    });
    expect(actions).toEqual([]);
  });

  test("skips identical copies", () => {
    const { actions, dispatch } = recordingDispatch();

    const result = applySnapshotImport(
      dispatch,
      single(),
      context(localState(), 5000, true)
    );

    expect(result).toEqual({
      toMark: [],
      added: 0,
      replaced: 0,
      skippedOwn: 0,
    });
    expect(actions).toEqual([]);
  });

  test("applies new and existing addresses from one group scan", () => {
    const { actions, dispatch } = recordingDispatch();

    const result = applySnapshotImport(
      dispatch,
      group({ anthologies: { [contract]: [memoir, newerMemoir], [other]: [memoir] } }),
      context(localState(), 2000, true)
    );

    expect(result).toEqual({
      toMark: [other],
      added: 1,
      replaced: 1,
      skippedOwn: 0,
    });

    const replace = actions.find(
      (action) => action.type === replaceAnthologySnapshots.type
    );
    expect(
      Object.keys(
        (replace?.payload as { anthologies: Record<string, unknown> }).anthologies
      ).sort()
    ).toEqual([contract, other].sort());
  });

  test("marks an orphaned local copy for provenance when it is replaced", () => {
    const local = localState({
      userContracts: { [LOCAL_USER_ADDR]: [] },
      receivedFrom: {},
    });
    const { dispatch } = recordingDispatch();

    const result = applySnapshotImport(
      dispatch,
      single([memoir, newerMemoir]),
      context(local, 2000, true)
    );

    expect(result.toMark).toEqual([contract]);
    expect(result.replaced).toBe(1);
  });
});
