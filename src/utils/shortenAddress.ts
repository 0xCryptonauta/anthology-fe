export function shortenAddress(
  address: string,
  initlen: number = 6,
  endlen: number = 4
): string {
  if (address.length <= 20) {
    return address;
  }
  return `${address?.substring(0, initlen)}...${address?.substring(
    address?.length - endlen
  )}`;
}

/** Memory headers show 5 characters after 0x and the last 5. */
export const shortenMemoryAddress = (address: string): string =>
  shortenAddress(address, 7, 5);
