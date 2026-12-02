import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Address } from "@src/types/common";
import { sameAddress } from "@src/utils/discover";

export interface DiscoveredMemoryInfo {
  memoirCount: number;
  memoirsCP: number;
  whitelistCP: number;
  memoirBufferCP: number;
}

export interface NewDiscoveredMemory {
  address: Address;
  owner: Address;
  /** Display title, refreshed by the checkpoint/info fetch. */
  title: string;
  info: DiscoveredMemoryInfo | null;
}

export interface DiscoveredMemory extends NewDiscoveredMemory {
  addedAt: number;
}

export interface DiscoveredMemoriesState {
  memories: DiscoveredMemory[];
}

const initialState: DiscoveredMemoriesState = {
  memories: [],
};

export const discoveredMemoriesSlice = createSlice({
  name: "discoveredMemories",
  initialState,
  reducers: {
    addDiscoveredMemory: {
      reducer(state, action: PayloadAction<DiscoveredMemory>) {
        if (
          !state.memories.some((memory) =>
            sameAddress(memory.address, action.payload.address)
          )
        ) {
          state.memories.unshift(action.payload);
        }
      },
      prepare(input: NewDiscoveredMemory) {
        return { payload: { ...input, addedAt: Date.now() } };
      },
    },
    removeDiscoveredMemory(state, action: PayloadAction<Address>) {
      state.memories = state.memories.filter(
        (memory) => !sameAddress(memory.address, action.payload)
      );
    },
    updateDiscoveredMemoryInfo(
      state,
      action: PayloadAction<{
        address: Address;
        title: string;
        info: DiscoveredMemoryInfo;
      }>
    ) {
      const memory = state.memories.find((entry) =>
        sameAddress(entry.address, action.payload.address)
      );
      if (!memory) return;

      memory.info = action.payload.info;
      memory.title = action.payload.title || memory.title;
    },
    resetDiscoveredMemoriesStore() {
      return initialState;
    },
  },
});

export const {
  addDiscoveredMemory,
  removeDiscoveredMemory,
  updateDiscoveredMemoryInfo,
  resetDiscoveredMemoriesStore,
} = discoveredMemoriesSlice.actions;

export default discoveredMemoriesSlice.reducer;
