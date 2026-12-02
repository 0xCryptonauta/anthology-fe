import type {
  Address,
  ContractTitlesType,
  UserContractsType,
} from "@src/types/common";

export const sameAddress = (
  a?: string | null,
  b?: string | null
): boolean => Boolean(a && b && a.toLowerCase() === b.toLowerCase());

export const filterDiscoverableUsers = (
  users: Address[],
  ownAddress?: string | null
): Address[] =>
  ownAddress
    ? users.filter((user) => !sameAddress(user, ownAddress))
    : users;

export const findOwnDiscoverEntry = (
  users: Address[],
  ownAddress?: string | null
): Address | undefined =>
  ownAddress
    ? users.find((user) => sameAddress(user, ownAddress))
    : undefined;

export interface DiscoveriesPayload {
  users: Address[];
  userContracts: UserContractsType;
  contractsTitles: ContractTitlesType;
}

export const pickDiscoveries = (factory: {
  users: Address[];
  userContracts: UserContractsType;
  contractsTitles: ContractTitlesType;
}): DiscoveriesPayload => {
  const userContracts: UserContractsType = {};
  const contractsTitles: ContractTitlesType = {};

  for (const user of factory.users) {
    const contracts = factory.userContracts[user] ?? [];
    userContracts[user] = contracts;
    for (const contract of contracts) {
      contractsTitles[contract] = factory.contractsTitles[contract] ?? "";
    }
  }

  return { users: factory.users, userContracts, contractsTitles };
};
