import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import {
  Address,
  AnthologyType,
  ContractTitlesType,
  SkinType,
  UserContractsType,
} from "@src/types/common";
import { DEFAULT_SKIN, LOCAL_USER_ADDR } from "@src/utils/constants";
import { MemoirInterface } from "./anthologySlice";
import { generateLocalContractAddr } from "@src/utils/generateLocalContractAddr";
import { isSafeObjectKey } from "@src/utils/safeObjectKey";
import type { LocalId, ReceivedFrom } from "@src/types/connect";

export interface localAnthologyState {
  users: Address[];
  userContracts: UserContractsType; // Mapping of user addresses to arrays of contract addresses
  contractsTitles: ContractTitlesType; // Mapping of contract addresses to contract details (e.g., title)
  anthologies: AnthologyType;
  defaultSkin: { [key: Address]: SkinType };
  receivedFrom: { [key: Address]: ReceivedFrom };
}

const isReadOnly = (state: localAnthologyState, contract: Address): boolean =>
  Boolean(state.receivedFrom?.[contract]);

/** Same identity the import dedupe has always used: title + content + time. */
const memoirKey = (memoir: MemoirInterface): string =>
  `${memoir.title}\u0000${memoir.content}\u0000${memoir.timestamp}`;

const removeLocalAnthology = (
  state: localAnthologyState,
  user: Address,
  contract: Address
) => {
  if (state.userContracts[user]?.includes(contract)) {
    state.userContracts[user] = state.userContracts[user].filter(
      (address) => address !== contract
    );
  }

  delete state.contractsTitles[contract];
  delete state.anthologies[contract];
  delete state.defaultSkin[contract];
  if (state.receivedFrom) delete state.receivedFrom[contract];
};

const removeUserIfEmpty = (state: localAnthologyState, user: Address) => {
  if (state.userContracts[user] && state.userContracts[user].length === 0) {
    delete state.userContracts[user];
    state.users = state.users.filter((address) => address !== user);
  }
};

const newLocalAddr = generateLocalContractAddr();

const initialState: localAnthologyState = {
  users: [LOCAL_USER_ADDR],
  userContracts: { [LOCAL_USER_ADDR]: [newLocalAddr] },
  contractsTitles: {
    [newLocalAddr]: "[Category][Subcat]Default Title",
  },
  anthologies: {
    [newLocalAddr]: [
      {
        sender: LOCAL_USER_ADDR,
        title: "Default Memoir Title",
        content: "This is a default memoir content.",
        timestamp: String(Math.floor(new Date().getTime() / 1000)),
      },
    ],
  },
  defaultSkin: { [newLocalAddr]: DEFAULT_SKIN },
  receivedFrom: {},
};

export const localAnthologySlice = createSlice({
  name: "localAnthology",
  initialState,
  reducers: {
    addUserLocalAnthology(
      state,
      action: PayloadAction<{
        user: Address;
        contract: Address;
        title: string;
      }>
    ) {
      const { user, contract, title } = action.payload;

      // Initialize top-level objects if needed
      if (!state.users) {
        state.users = [];
      }
      if (!state.userContracts) {
        state.userContracts = {};
      }
      if (!state.contractsTitles) {
        state.contractsTitles = {};
      }
      if (!state.anthologies) {
        state.anthologies = {};
      }

      if (!state.users.includes(user)) {
        state.users.push(user);
        state.userContracts[user] = [];
      }

      if (!Array.isArray(state.userContracts[user])) {
        state.userContracts[user] = [];
      }

      if (!state.userContracts[user].includes(contract)) {
        state.userContracts[user].push(contract);
        state.contractsTitles[contract] = title;
        state.anthologies[contract] = state.anthologies[contract] || [];
        state.defaultSkin[contract] = DEFAULT_SKIN;
      }
    },
    addMemoirToUserLocalAnthology(
      state,
      action: PayloadAction<{
        contract: Address;
        memoir: MemoirInterface;
      }>
    ) {
      const { contract, memoir } = action.payload;
      if (isReadOnly(state, contract)) return;
      if (!state.anthologies[contract]) {
        state.anthologies[contract] = [];
      }
      state.anthologies[contract].push(memoir);
    },
    addManyMemoirsToUserLocalAnthology(
      state,
      action: PayloadAction<{
        contract: Address;
        memoirs: MemoirInterface[];
        allowReadOnly?: boolean;
      }>
    ) {
      const { contract, memoirs } = action.payload;

      if (!isSafeObjectKey(contract) || !Array.isArray(memoirs)) return;
      if (isReadOnly(state, contract) && !action.payload.allowReadOnly) return;

      if (!Array.isArray(state.anthologies[contract])) {
        state.anthologies[contract] = [];
      }

      const existing = state.anthologies[contract];
      const seen = new Set(existing.map(memoirKey));
      for (const m of memoirs) {
        const key = memoirKey(m);
        if (seen.has(key)) continue;
        seen.add(key);
        existing.push(m);
      }
    },
    addAnthologiesToLocalMemory(
      state,
      action: PayloadAction<{
        anthologies: { [key: Address]: MemoirInterface[] };
        allowReadOnly?: Address[];
      }>
    ) {
      const { anthologies } = action.payload;

      for (const contract of Object.keys(anthologies)) {
        if (!isSafeObjectKey(contract)) continue;
        const addr = contract as Address;
        if (
          isReadOnly(state, addr) &&
          !action.payload.allowReadOnly?.includes(addr)
        ) {
          continue;
        }
        const incoming = anthologies[addr];
        if (!Array.isArray(incoming)) continue;

        if (!Array.isArray(state.anthologies[addr])) {
          state.anthologies[addr] = [];
        }

        const existing = state.anthologies[addr];
        const seen = new Set(existing.map(memoirKey));
        for (const m of incoming) {
          const key = memoirKey(m);
          if (seen.has(key)) continue;
          seen.add(key);
          existing.push(m);
        }
      }
    },

    replaceAnthologySnapshots(
      state,
      action: PayloadAction<{
        anthologies: { [key: Address]: MemoirInterface[] };
        titles: { [key: Address]: string };
        skins: { [key: Address]: SkinType };
        sharedAt?: number;
        senderDeviceId?: LocalId;
        allowReadOnly?: boolean;
      }>
    ) {
      const { anthologies, titles, skins, sharedAt, senderDeviceId } =
        action.payload;

      if (!state.users) state.users = [LOCAL_USER_ADDR];
      if (!state.userContracts) state.userContracts = {};
      if (!state.contractsTitles) state.contractsTitles = {};
      if (!state.anthologies) state.anthologies = {};
      if (!state.defaultSkin) state.defaultSkin = {};
      if (!state.receivedFrom) state.receivedFrom = {};

      if (!state.users.includes(LOCAL_USER_ADDR)) {
        state.users.push(LOCAL_USER_ADDR);
      }
      if (!Array.isArray(state.userContracts[LOCAL_USER_ADDR])) {
        state.userContracts[LOCAL_USER_ADDR] = [];
      }

      for (const contract of Object.keys(anthologies) as Address[]) {
        if (!isSafeObjectKey(contract)) continue;

        const memoirs = anthologies[contract];
        if (!Array.isArray(memoirs)) continue;
        if (isReadOnly(state, contract) && !action.payload.allowReadOnly) {
          continue;
        }

        state.anthologies[contract] = memoirs;
        state.contractsTitles[contract] = titles[contract] ?? "";
        state.defaultSkin[contract] = skins[contract] ?? DEFAULT_SKIN;

        if (!state.userContracts[LOCAL_USER_ADDR].includes(contract)) {
          state.userContracts[LOCAL_USER_ADDR].push(contract);
        }

        const provenance = state.receivedFrom[contract];
        if (
          provenance &&
          typeof sharedAt === "number" &&
          (!senderDeviceId || provenance.deviceId === senderDeviceId)
        ) {
          provenance.sharedAt = sharedAt;
        }
      }
    },

    markAnthologiesReceived(
      state,
      action: PayloadAction<{
        addresses: Address[];
        deviceId: LocalId;
        nametag: string;
        receivedAt: number;
        sharedAt?: number;
      }>
    ) {
      if (!state.receivedFrom) state.receivedFrom = {};

      const { addresses, deviceId, nametag, receivedAt, sharedAt } =
        action.payload;
      for (const address of addresses) {
        if (!state.anthologies?.[address]) continue;
        // First provenance wins: a later share cannot rewrite who an
        // anthology came from by claiming the same address.
        if (state.receivedFrom[address]) continue;
        state.receivedFrom[address] = {
          deviceId,
          nametag,
          receivedAt,
          ...(typeof sharedAt === "number" ? { sharedAt } : {}),
        };
      }
    },

    updateMemoirInUserLocalAnthology(
      state,
      action: PayloadAction<{
        contract: Address;
        index: number;
        title: string;
        content: string;
      }>
    ) {
      const { contract, index, title, content } = action.payload;
      if (isReadOnly(state, contract)) return;
      const memoirs = state.anthologies[contract];
      if (!memoirs || !memoirs[index]) return;

      memoirs[index] = { ...memoirs[index], title, content };
    },
    deleteMemoirAtIndexFromUserLocalAnthology(
      state,
      action: PayloadAction<{ contract: Address; index: number }>
    ) {
      const { contract, index } = action.payload;
      if (isReadOnly(state, contract)) return;
      const memoirs = state.anthologies[contract];
      if (!memoirs || !memoirs[index]) return;

      memoirs.splice(index, 1);
    },
    clearMemoirsInUserLocalAnthology(
      state,
      action: PayloadAction<{ contract: Address }>
    ) {
      const { contract } = action.payload;
      if (isReadOnly(state, contract)) return;
      if (state.anthologies[contract]) {
        state.anthologies[contract] = [];
      }
    },
    deleteUserLocalAnthology(
      state,
      action: PayloadAction<{ user: Address; contract: Address }>
    ) {
      const { user, contract } = action.payload;
      removeLocalAnthology(state, user, contract);
      removeUserIfEmpty(state, user);
    },
    deleteConnectionGroup(
      state,
      action: PayloadAction<{ deviceId: LocalId }>
    ) {
      const { deviceId } = action.payload;
      const addresses = (
        Object.keys(state.receivedFrom ?? {}) as Address[]
      ).filter(
        (address) => state.receivedFrom[address]?.deviceId === deviceId
      );

      for (const address of addresses) {
        removeLocalAnthology(state, LOCAL_USER_ADDR, address);
      }

      removeUserIfEmpty(state, LOCAL_USER_ADDR);
    },
    updateUserLocalAnthologyTitle(
      state,
      action: PayloadAction<{
        contract: Address;
        newTitle: string;
      }>
    ) {
      const { contract, newTitle } = action.payload;
      if (isReadOnly(state, contract)) return;
      if (newTitle) {
        state.contractsTitles[contract] = newTitle;
      }
    },
    updateLocalUserContracts: (
      state,
      action: PayloadAction<{ [key: Address]: Address[] }>
    ) => {
      state.userContracts = Object.keys(action.payload).reduce(
        (acc, key) => {
          if (!isSafeObjectKey(key)) return acc;

          const addressKey = key as Address;
          const newContracts = action.payload[addressKey];
          if (!Array.isArray(newContracts)) return acc;

          const existing =
            Object.prototype.hasOwnProperty.call(acc, addressKey) &&
            Array.isArray(acc[addressKey])
              ? acc[addressKey]
              : [];

          acc[addressKey] = [...new Set([...existing, ...newContracts])];

          return acc;
        },
        { ...state.userContracts } as { [key: Address]: Address[] }
      );
    },

    updateLocalContractTitles: (
      state,
      action: PayloadAction<{ [key: string]: string }>
    ) => {
      for (const address of Object.keys(action.payload)) {
        if (!isSafeObjectKey(address)) continue;
        // Re-imports must not rename a connected anthology; its title is
        // read-only like its memoirs.
        if (state.receivedFrom?.[address as Address]) continue;
        state.contractsTitles[address as Address] = action.payload[address];
      }
    },
    setDefaultSkin: (
      state,
      action: PayloadAction<{
        contract: Address;
        newDefaultSkin: SkinType;
        allowReadOnly?: boolean;
      }>
    ) => {
      const { contract, newDefaultSkin } = action.payload;

      if (isReadOnly(state, contract) && !action.payload.allowReadOnly) return;

      if (!state.defaultSkin) {
        state.defaultSkin = {};
      }

      state.defaultSkin[contract] = newDefaultSkin;
    },
    mergeLocalContractTitles: (
      state,
      action: PayloadAction<{ [key: string]: string }>
    ) => {
      // Only the confirmed-merge import path calls this. It bypasses the
      // read-only title guard because the user explicitly approved the merge.
      for (const address of Object.keys(action.payload)) {
        if (!isSafeObjectKey(address)) continue;
        state.contractsTitles[address as Address] = action.payload[address];
      }
    },
    setManyDefaultSkin: (
      state,
      action: PayloadAction<{ [key: Address]: SkinType }>
    ) => {
      const newDefaultSkins = action.payload;

      for (const address of Object.keys(newDefaultSkins)) {
        if (!isSafeObjectKey(address)) continue;
        const typedAddress = address as Address;
        state.defaultSkin[typedAddress] = newDefaultSkins[typedAddress];
      }
    },
    resetLocalAnthologyStore: () => {
      return initialState;
    },
  },
});

export const {
  addUserLocalAnthology,
  deleteUserLocalAnthology,
  deleteConnectionGroup,
  addMemoirToUserLocalAnthology,
  addManyMemoirsToUserLocalAnthology,
  addAnthologiesToLocalMemory,
  replaceAnthologySnapshots,
  markAnthologiesReceived,
  deleteMemoirAtIndexFromUserLocalAnthology,
  clearMemoirsInUserLocalAnthology,
  updateMemoirInUserLocalAnthology,
  updateUserLocalAnthologyTitle,
  setDefaultSkin,
  updateLocalUserContracts,
  updateLocalContractTitles,
  mergeLocalContractTitles,
  setManyDefaultSkin,
  resetLocalAnthologyStore,
} = localAnthologySlice.actions;

export default localAnthologySlice.reducer;
