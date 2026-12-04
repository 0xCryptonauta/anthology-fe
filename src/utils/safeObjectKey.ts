// Every inherited Object.prototype name (constructor, toString, valueOf, …)
// is unsafe as a map key built from share data, plus `prototype`.
const UNSAFE_OBJECT_KEYS = new Set([
  ...Object.getOwnPropertyNames(Object.prototype),
  "prototype",
]);

/** Keys that must never be used to index plain objects built from share data. */
export const isSafeObjectKey = (key: string): boolean =>
  !UNSAFE_OBJECT_KEYS.has(key);

export const hasOnlySafeObjectKeys = (
  value: Record<string, unknown>
): boolean => Object.keys(value).every(isSafeObjectKey);
