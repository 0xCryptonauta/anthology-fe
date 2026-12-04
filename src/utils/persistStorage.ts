/** Fired when redux-persist cannot write to localStorage (usually quota). */
export const PERSIST_QUOTA_EVENT = "anthology:persist-quota-exceeded";

export interface PersistStorageLike {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

type BackingStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/**
 * Wrap localStorage so a full quota cannot turn every Redux action into an
 * unhandled rejection. Reads fail closed (null) and writes report once per
 * failure through `onError`.
 */
export const createSafePersistStorage = (
  backing: BackingStorage,
  onError: (error: unknown) => void
): PersistStorageLike => ({
  getItem: async (key) => {
    try {
      return backing.getItem(key);
    } catch (error) {
      onError(error);
      return null;
    }
  },
  setItem: async (key, value) => {
    try {
      backing.setItem(key, value);
    } catch (error) {
      onError(error);
    }
  },
  removeItem: async (key) => {
    try {
      backing.removeItem(key);
    } catch (error) {
      onError(error);
    }
  },
});
