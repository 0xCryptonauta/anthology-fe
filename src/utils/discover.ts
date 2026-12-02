import type { Address } from "@src/types/common";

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
