import type { AppDispatch } from "@src/store/redux";
import { DEFAULT_SKIN, LOCAL_USER_ADDR } from "@src/utils/constants";
import {
  addAnthologiesToLocalMemory,
  addManyMemoirsToUserLocalAnthology,
  addUserLocalAnthology,
  mergeLocalContractTitles,
  setDefaultSkin,
  setManyDefaultSkin,
  updateLocalUserContracts,
} from "@src/store/slices/localAnthologySlice";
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
import type { ReceivedFrom } from "@src/types/connect";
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
  const imported = new Set<Address>();
  const validAnthologies: AnthologyType = {};

  for (const [address, memoirs] of Object.entries(local.anthologies)) {
    if (!isAddress(address) || !Array.isArray(memoirs)) continue;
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
