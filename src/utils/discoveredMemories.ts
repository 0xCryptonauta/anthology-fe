import type { Address } from "@src/types/common";
import type {
  DiscoveredMemory,
  DiscoveredMemoryInfo,
} from "@src/store/slices/discoveredMemoriesSlice";
import type { ConnectionAnthology } from "@src/utils/groupConnections";
import { sameAddress } from "@src/utils/discover";

export interface DiscoveredOwnerGroup {
  owner: Address;
  latestAddedAt: number;
  anthologies: ConnectionAnthology[];
}

export const groupDiscoveredMemories = (
  memories: DiscoveredMemory[],
  ownAddress?: string | null
): DiscoveredOwnerGroup[] => {
  const groups = new Map<string, DiscoveredOwnerGroup>();

  for (const memory of memories) {
    if (ownAddress && sameAddress(memory.owner, ownAddress)) continue;

    const key = memory.owner.toLowerCase();
    let group = groups.get(key);

    if (!group) {
      group = {
        owner: memory.owner,
        latestAddedAt: memory.addedAt,
        anthologies: [],
      };
      groups.set(key, group);
    }

    group.latestAddedAt = Math.max(group.latestAddedAt, memory.addedAt);

    group.anthologies.push({
      address: memory.address,
      title: memory.info?.title || memory.title || "",
      memoirCount: memory.info?.memoirCount ?? 0,
      receivedAt: memory.addedAt,
    });
  }

  return Array.from(groups.values())
    .map((group) => ({
      ...group,
      anthologies: [...group.anthologies].sort(
        (left, right) => right.receivedAt - left.receivedAt
      ),
    }))
    .sort((left, right) => right.latestAddedAt - left.latestAddedAt);
};

export const shouldRefreshAnthology = (
  cached: DiscoveredMemoryInfo | null | undefined,
  memoirsCP: bigint | number | undefined
): boolean => {
  if (!cached) return true;
  if (memoirsCP === undefined) return false;
  return Number(memoirsCP) !== cached.memoirsCP;
};
