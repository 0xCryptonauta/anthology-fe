import { describe, expect, test } from "bun:test";
import { createSafePersistStorage } from "../src/utils/persistStorage";

const throwingBacking = {
  getItem: () => {
    throw new Error("quota");
  },
  setItem: () => {
    throw new Error("quota");
  },
  removeItem: () => {
    throw new Error("quota");
  },
};

describe("createSafePersistStorage", () => {
  test("catches a quota failure on write and reports it once", async () => {
    const errors: unknown[] = [];
    const storage = createSafePersistStorage(throwingBacking, (error) =>
      errors.push(error)
    );

    await expect(storage.setItem("root", "{}")).resolves.toBeUndefined();
    expect(errors).toHaveLength(1);
  });

  test("returns null and reports a read failure", async () => {
    const errors: unknown[] = [];
    const storage = createSafePersistStorage(throwingBacking, (error) =>
      errors.push(error)
    );

    await expect(storage.getItem("root")).resolves.toBeNull();
    expect(errors).toHaveLength(1);
  });

  test("swallows remove failures", async () => {
    const errors: unknown[] = [];
    const storage = createSafePersistStorage(throwingBacking, (error) =>
      errors.push(error)
    );

    await expect(storage.removeItem("root")).resolves.toBeUndefined();
    expect(errors).toHaveLength(1);
  });

  test("passes values through a working backing", async () => {
    const values = new Map<string, string>();
    const storage = createSafePersistStorage(
      {
        getItem: (key) => values.get(key) ?? null,
        setItem: (key, value) => {
          values.set(key, value);
        },
        removeItem: (key) => {
          values.delete(key);
        },
      },
      () => {
        throw new Error("should not report");
      }
    );

    await storage.setItem("root", "{}");
    await expect(storage.getItem("root")).resolves.toBe("{}");
    await storage.removeItem("root");
    await expect(storage.getItem("root")).resolves.toBeNull();
  });
});
