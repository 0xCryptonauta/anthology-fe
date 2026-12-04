import type { AppDispatch } from "@src/store/redux";
import { DEFAULT_SKIN, LOCAL_USER_ADDR } from "@src/utils/constants";
import {
  addAnthologiesToLocalMemory,
  addManyMemoirsToUserLocalAnthology,
  addUserLocalAnthology,
  mergeLocalContractTitles,
  replaceAnthologySnapshots,
  setDefaultSkin,
  setManyDefaultSkin,
  updateLocalUserContracts,
} from "@src/store/slices/localAnthologySlice";
import type { localAnthologyState } from "@src/store/slices/localAnthologySlice";
import { isSafeObjectKey } from "@src/utils/safeObjectKey";
import { addDiscoveredMemory } from "@src/store/slices/discoveredMemoriesSlice";
import { discoveriesToMemories } from "@src/utils/discover";
import type {
  Address,
  AnthologyType,
  ContractTitlesType,
  SkinType,
  UserContractsType,
} from "@src/types/common";
import type { LocalId, ReceivedFrom } from "@src/types/connect";
import type { MemoirInterface } from "@src/store/slices/anthologySlice";
import type { LoadedJson } from "@src/utils/validateJsonContentType";

export interface ImportContext {
  /** Local user's contracts before this import. */
  existingOwn: Address[];
  /** Provenance before this import. */
  receivedFrom: Record<Address, ReceivedFrom>;
  /** Every address already present in local memory (own, received, or orphaned). */
  existingLocal?: Address[];
  /** Existing addresses the user explicitly agreed to merge into. */
  confirmed?: ReadonlySet<Address>;
}

export interface ImportPlan {
  newAddresses: Address[];
  existingAddresses: Address[];
}

const existingAddressSet = (context: ImportContext): Set<Address> =>
  new Set([
    ...(context.existingLocal ?? []),
    ...context.existingOwn,
    ...(Object.keys(context.receivedFrom ?? {}) as Address[]),
  ]);

const isConfirmed = (context: ImportContext, address: Address): boolean =>
  context.confirmed?.has(address) ?? false;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const isMemoir = (value: unknown): boolean =>
  isRecord(value) &&
  typeof value.sender === "string" &&
  typeof value.title === "string" &&
  typeof value.content === "string" &&
  typeof value.timestamp === "string";

const isAddress = (value: unknown): value is Address =>
  typeof value === "string" && /^0x[0-9a-fA-F]+$/.test(value);

/**
 * Addresses whose provenance should be recorded after an import.
 *
 * Newly added anthologies get a contact. Addresses the recipient already
 * owned or already received are skipped: own anthologies stay editable, and
 * existing provenance is never rewritten by a later share.
 */
export const addressesToMark = (
  incoming: Address[],
  existingOwn: Address[],
  receivedFrom: Record<Address, ReceivedFrom>
): Address[] => {
  const own = new Set(existingOwn);
  return incoming.filter(
    (address) => !own.has(address) && !receivedFrom[address]
  );
};

const collectIncomingAddresses = (data: LoadedJson): Address[] => {
  const single = data.anthology;
  if (single) {
    return isRecord(single) &&
      isAddress(single.contractAddr) &&
      Array.isArray(single.anthology)
      ? [single.contractAddr]
      : [];
  }

  const local = data.localMemory;
  if (!isRecord(local) || !isRecord(local.anthologies)) return [];

  return Object.keys(local.anthologies).filter(isAddress);
};

/** Split a share into addresses that are new and ones already in memory. */
export const planImport = (
  data: LoadedJson,
  context: ImportContext
): ImportPlan => {
  const existing = existingAddressSet(context);
  const incoming = collectIncomingAddresses(data);

  return {
    newAddresses: incoming.filter((address) => !existing.has(address)),
    existingAddresses: incoming.filter((address) => existing.has(address)),
  };
};

export const addOneAnthologyToLocal = (
  dispatch: AppDispatch,
  data: LoadedJson,
  context: ImportContext
): Address[] => {
  const single = data.anthology;

  if (
    !isRecord(single) ||
    !isAddress(single.contractAddr) ||
    !Array.isArray(single.anthology)
  ) {
    return [];
  }

  const contract = single.contractAddr;
  const own = context.existingOwn.filter(
    (address) => !context.receivedFrom[address]
  );
  // Own copies stay editable and authoritative; imports never rewrite them.
  if (own.includes(contract)) return [];

  const exists = existingAddressSet(context).has(contract);
  const confirmed = isConfirmed(context, contract);

  // Importing into an existing anthology is destructive (append + rename +
  // re-skin), so it needs the user's explicit merge confirmation.
  if (exists && !confirmed) return [];

  const memoirs = single.anthology.filter(
    isMemoir
  ) as unknown as MemoirInterface[];
  const defaultSkin =
    typeof single.defaultSkin === "string"
      ? (single.defaultSkin as SkinType)
      : DEFAULT_SKIN;
  const title =
    typeof single.title === "string" ? single.title : "Error loading title";

  const toMark = addressesToMark(
    [contract],
    context.existingOwn,
    context.receivedFrom
  );

  dispatch(
    addUserLocalAnthology({
      user: LOCAL_USER_ADDR,
      contract,
      title,
    })
  );

  dispatch(
    addManyMemoirsToUserLocalAnthology({
      contract,
      memoirs,
      allowReadOnly: confirmed,
    })
  );

  dispatch(
    setDefaultSkin({
      contract,
      newDefaultSkin: defaultSkin,
      allowReadOnly: confirmed,
    })
  );

  if (exists) {
    dispatch(mergeLocalContractTitles({ [contract]: title }));
  }

  return toMark;
};

export const addDiscoveriesToMemory = (
  dispatch: AppDispatch,
  data: LoadedJson
): void => {
  const discoveries = data.discoveries;
  if (!discoveries) return;

  for (const memory of discoveriesToMemories(discoveries)) {
    dispatch(addDiscoveredMemory(memory));
  }
};

export const addMemoryToMemory = (
  dispatch: AppDispatch,
  data: LoadedJson,
  context: ImportContext
): Address[] => {
  const local = data.localMemory;

  if (
    !isRecord(local) ||
    !Array.isArray(local.users) ||
    !isRecord(local.userContracts) ||
    !isRecord(local.contractsTitles) ||
    !isRecord(local.anthologies) ||
    !isRecord(local.defaultSkin)
  ) {
    return [];
  }

  const existing = existingAddressSet(context);
  const own = new Set(
    context.existingOwn.filter(
      (address) => !context.receivedFrom[address]
    )
  );
  const imported = new Set<Address>();
  const validAnthologies: AnthologyType = {};

  for (const [address, memoirs] of Object.entries(local.anthologies)) {
    if (!isAddress(address) || !Array.isArray(memoirs)) continue;
    if (own.has(address)) continue;
    if (existing.has(address) && !isConfirmed(context, address)) continue;

    imported.add(address);
    validAnthologies[address] = memoirs.filter(
      isMemoir
    ) as unknown as MemoirInterface[];
  }

  if (imported.size === 0) return [];

  const filteredUserContracts: UserContractsType = {};
  for (const [owner, contracts] of Object.entries(local.userContracts)) {
    if (!isSafeObjectKey(owner) || !Array.isArray(contracts)) continue;

    const kept = contracts.filter(
      (contract): contract is Address =>
        typeof contract === "string" && imported.has(contract as Address)
    );

    if (kept.length > 0) filteredUserContracts[owner as Address] = kept;
  }

  const filteredTitles: ContractTitlesType = {};
  for (const [address, title] of Object.entries(local.contractsTitles)) {
    if (typeof title !== "string" || !imported.has(address as Address)) continue;
    filteredTitles[address as Address] = title;
  }

  const filteredSkins: { [key: Address]: SkinType } = {};
  for (const [address, skin] of Object.entries(local.defaultSkin)) {
    if (typeof skin !== "string" || !imported.has(address as Address)) continue;
    filteredSkins[address as Address] = skin as SkinType;
  }

  const allowReadOnly = [...imported].filter((address) =>
    isConfirmed(context, address)
  );
  const incoming = Object.keys(validAnthologies) as Address[];
  const toMark = addressesToMark(
    incoming,
    context.existingOwn,
    context.receivedFrom
  );

  dispatch(updateLocalUserContracts(filteredUserContracts));
  dispatch(mergeLocalContractTitles(filteredTitles));
  dispatch(setManyDefaultSkin(filteredSkins));
  dispatch(
    addAnthologiesToLocalMemory({
      anthologies: validAnthologies,
      allowReadOnly,
    })
  );

  return toMark;
};

export type SnapshotRelation =
  | "new"
  | "own"
  | "newer"
  | "older"
  | "same"
  | "unknown";

export interface SnapshotEntry {
  address: Address;
  title: string;
  memoirCount: number;
  addedMemoirs: number;
  removedMemoirs: number;
  relation: SnapshotRelation;
}

export interface SnapshotPlan {
  entries: SnapshotEntry[];
  newAddresses: Address[];
  ownAddresses: Address[];
  updates: SnapshotEntry[];
  unchanged: SnapshotEntry[];
}

export interface SnapshotImportContext {
  local: localAnthologyState;
  senderDeviceId: LocalId;
  /** Checkpoint time carried by the scanned QR, if it has one. */
  sharedAt?: number;
  /** The user accepted replacing existing copies. */
  confirmed?: boolean;
}

export interface SnapshotApplyResult {
  /** New and orphaned addresses whose provenance still needs recording. */
  toMark: Address[];
  added: number;
  replaced: number;
  skippedOwn: number;
}

interface IncomingSnapshot {
  address: Address;
  title: string;
  memoirs: MemoirInterface[];
  skin: SkinType;
}

const collectIncomingSnapshots = (data: LoadedJson): IncomingSnapshot[] => {
  const single = data.anthology;
  if (single) {
    if (
      !isRecord(single) ||
      !isAddress(single.contractAddr) ||
      !Array.isArray(single.anthology)
    ) {
      return [];
    }

    return [
      {
        address: single.contractAddr,
        title: typeof single.title === "string" ? single.title : "",
        memoirs: single.anthology.filter(
          isMemoir
        ) as unknown as MemoirInterface[],
        skin:
          typeof single.defaultSkin === "string"
            ? (single.defaultSkin as SkinType)
            : DEFAULT_SKIN,
      },
    ];
  }

  const local = data.localMemory;
  if (
    !isRecord(local) ||
    !isRecord(local.anthologies) ||
    !isRecord(local.contractsTitles) ||
    !isRecord(local.defaultSkin)
  ) {
    return [];
  }

  const snapshots: IncomingSnapshot[] = [];
  for (const [address, memoirs] of Object.entries(local.anthologies)) {
    if (
      !isAddress(address) ||
      !isSafeObjectKey(address) ||
      !Array.isArray(memoirs)
    ) {
      continue;
    }

    const title = local.contractsTitles[address];
    const skin = local.defaultSkin[address];

    snapshots.push({
      address,
      title: typeof title === "string" ? title : "",
      memoirs: memoirs.filter(isMemoir) as unknown as MemoirInterface[],
      skin: typeof skin === "string" ? (skin as SkinType) : DEFAULT_SKIN,
    });
  }

  return snapshots;
};

const sameMemoir = (
  left: MemoirInterface,
  right: MemoirInterface
): boolean =>
  left.sender === right.sender &&
  left.title === right.title &&
  left.content === right.content &&
  left.timestamp === right.timestamp;

const sameMemoirs = (
  left: MemoirInterface[],
  right: MemoirInterface[]
): boolean =>
  left.length === right.length &&
  left.every((memoir, index) => sameMemoir(memoir, right[index]));

/** Same identity the import dedupe uses: title + content + time. */
const memoirKey = (memoir: MemoirInterface): string =>
  `${memoir.title}\u0000${memoir.content}\u0000${memoir.timestamp}`;

const countMemoirChanges = (
  incoming: MemoirInterface[],
  local: MemoirInterface[]
): { addedMemoirs: number; removedMemoirs: number } => {
  const incomingKeys = new Set(incoming.map(memoirKey));
  const localKeys = new Set(local.map(memoirKey));

  return {
    addedMemoirs: incoming.filter(
      (memoir) => !localKeys.has(memoirKey(memoir))
    ).length,
    removedMemoirs: local.filter(
      (memoir) => !incomingKeys.has(memoirKey(memoir))
    ).length,
  };
};

/** Own means editable: received addresses also live under the local user. */
const ownAddressSet = (local: localAnthologyState): Set<Address> =>
  new Set(
    (local.userContracts?.[LOCAL_USER_ADDR] || []).filter(
      (address) => !local.receivedFrom?.[address]
    )
  );

const compareCheckpoints = (
  incoming: number,
  stored: number
): SnapshotRelation => {
  if (incoming > stored) return "newer";
  if (incoming < stored) return "older";
  return "unknown";
};

/** Compare a QR snapshot with local copies without changing any state. */
export const planSnapshotImport = (
  data: LoadedJson,
  context: SnapshotImportContext
): SnapshotPlan => {
  const snapshots = collectIncomingSnapshots(data);
  const own = ownAddressSet(context.local);
  const receivedFrom = context.local.receivedFrom ?? {};
  const existing = new Set<Address>([
    ...(Object.keys(context.local.anthologies ?? {}) as Address[]),
    ...own,
    ...(Object.keys(receivedFrom) as Address[]),
  ]);

  const entries: SnapshotEntry[] = snapshots.map((snapshot) => {
    let relation: SnapshotRelation;
    let addedMemoirs = 0;
    let removedMemoirs = 0;

    if (own.has(snapshot.address)) {
      relation = "own";
    } else if (!existing.has(snapshot.address)) {
      relation = "new";
      addedMemoirs = snapshot.memoirs.length;
    } else {
      const localMemoirs = context.local.anthologies?.[snapshot.address];
      const localTitle =
        context.local.contractsTitles?.[snapshot.address] ?? "";
      const localSkin =
        context.local.defaultSkin?.[snapshot.address] ?? DEFAULT_SKIN;

      if (Array.isArray(localMemoirs)) {
        const changes = countMemoirChanges(snapshot.memoirs, localMemoirs);
        addedMemoirs = changes.addedMemoirs;
        removedMemoirs = changes.removedMemoirs;
      } else {
        addedMemoirs = snapshot.memoirs.length;
      }

      const unchanged =
        Array.isArray(localMemoirs) &&
        snapshot.title === localTitle &&
        snapshot.skin === localSkin &&
        sameMemoirs(snapshot.memoirs, localMemoirs);

      if (unchanged) {
        relation = "same";
      } else {
        const provenance = receivedFrom[snapshot.address];
        relation =
          provenance &&
          provenance.deviceId === context.senderDeviceId &&
          typeof provenance.sharedAt === "number" &&
          typeof context.sharedAt === "number"
            ? compareCheckpoints(context.sharedAt, provenance.sharedAt)
            : "unknown";
      }
    }

    return {
      address: snapshot.address,
      title: snapshot.title,
      memoirCount: snapshot.memoirs.length,
      addedMemoirs,
      removedMemoirs,
      relation,
    };
  });

  return {
    entries,
    newAddresses: entries
      .filter((entry) => entry.relation === "new")
      .map((entry) => entry.address),
    ownAddresses: entries
      .filter((entry) => entry.relation === "own")
      .map((entry) => entry.address),
    updates: entries.filter(
      (entry) =>
        entry.relation === "newer" ||
        entry.relation === "older" ||
        entry.relation === "unknown"
    ),
    unchanged: entries.filter((entry) => entry.relation === "same"),
  };
};

/**
 * Apply the scanned QR as the source of truth for every anthology it carries.
 * New addresses are added; existing copies are replaced only after the user
 * confirms; own and identical copies are left untouched.
 */
export const applySnapshotImport = (
  dispatch: AppDispatch,
  data: LoadedJson,
  context: SnapshotImportContext
): SnapshotApplyResult => {
  const plan = planSnapshotImport(data, context);
  const skippedOwn = plan.ownAddresses.length;

  if (plan.updates.length > 0 && !context.confirmed) {
    return { toMark: [], added: 0, replaced: 0, skippedOwn };
  }

  const changed = context.confirmed
    ? plan.entries.filter(
        (entry) => entry.relation !== "same" && entry.relation !== "own"
      )
    : plan.entries.filter((entry) => entry.relation === "new");

  if (changed.length === 0) {
    return { toMark: [], added: 0, replaced: 0, skippedOwn };
  }

  const snapshots = collectIncomingSnapshots(data);
  const byAddress = new Map(
    snapshots.map((snapshot) => [snapshot.address, snapshot])
  );
  const anthologies: AnthologyType = {};
  const titles: ContractTitlesType = {};
  const skins: { [key: Address]: SkinType } = {};

  for (const entry of changed) {
    const snapshot = byAddress.get(entry.address);
    if (!snapshot) continue;

    anthologies[entry.address] = snapshot.memoirs;
    titles[entry.address] = snapshot.title;
    skins[entry.address] = snapshot.skin;
  }

  const addresses = Object.keys(anthologies) as Address[];
  if (addresses.length === 0) {
    return { toMark: [], added: 0, replaced: 0, skippedOwn };
  }

  dispatch(
    replaceAnthologySnapshots({
      anthologies,
      titles,
      skins,
      sharedAt: context.sharedAt,
      senderDeviceId: context.senderDeviceId,
      allowReadOnly: context.confirmed === true,
    })
  );

  return {
    toMark: addressesToMark(
      addresses,
      [...ownAddressSet(context.local)],
      context.local.receivedFrom ?? {}
    ),
    added: changed.filter((entry) => entry.relation === "new").length,
    replaced: changed.filter((entry) => entry.relation !== "new").length,
    skippedOwn,
  };
};
