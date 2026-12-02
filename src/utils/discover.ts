export const sameAddress = (
  a?: string | null,
  b?: string | null
): boolean => Boolean(a && b && a.toLowerCase() === b.toLowerCase());
