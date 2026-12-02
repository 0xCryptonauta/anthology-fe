import type {
  Address,
  ContractTitlesType,
  UserContractsType,
} from "@src/types/common";
import type {
  DiscoveredMemory,
  NewDiscoveredMemory,
} from "@src/store/slices/discoveredMemoriesSlice";
import type { LocalMemoryType } from "@src/utils/validateJsonContentType";

export const sameAddress = (
  a?: string | null,
  b?: string | null
): boolean => Boolean(a && b && a.toLowerCase() === b.toLowerCase());

export interface DiscoveriesPayload {
  users: Address[];
  userContracts: UserContractsType;
  contractsTitles: ContractTitlesType;
}

export const buildDiscoveriesPayload = (
  memories: DiscoveredMemory[],
  ownAddress?: string | null
): DiscoveriesPayload => {
  const users: Address[] = [];
  const userContracts: UserContractsType = {};
  const contractsTitles: ContractTitlesType = {};

  for (const memory of memories) {
    if (ownAddress && sameAddress(memory.owner, ownAddress)) continue;

    if (!users.some((user) => sameAddress(user, memory.owner))) {
      users.push(memory.owner);
    }

    userContracts[memory.owner] = [
      ...(userContracts[memory.owner] ?? []),
      memory.address,
    ];
    contractsTitles[memory.address] = memory.info?.title || memory.title;
  }

  return { users, userContracts, contractsTitles };
};

export const discoveriesToMemories = (
  discoveries: LocalMemoryType
): NewDiscoveredMemory[] => {
  const memories: NewDiscoveredMemory[] = [];
  const seen = new Set<string>();

  for (const owner of discoveries.users) {
    const contracts = discoveries.userContracts[owner] ?? [];
    for (const address of contracts) {
      const key = address.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      memories.push({
        address,
        owner,
        title: discoveries.contractsTitles[address] ?? "",
        info: null,
      });
    }
  }

  return memories;
};
