import { describe, expect, test } from "bun:test";
import {
  migratePersistedState,
  type PersistedRootState,
} from "../src/store/persistMigration";

const persisted = (
  version: number,
  connect: Record<string, unknown>
): PersistedRootState => ({
  _persist: { version, rehydrated: true },
  connect,
});

describe("persistMigration", () => {
  test("version 1 turns the scan progress bar off once", () => {
    const state = persisted(0, {
      nametag: "Ana",
      qrScanProgressBarEnabled: true,
    });

    const migrated = migratePersistedState(state, 1);

    expect(migrated?.connect?.qrScanProgressBarEnabled).toBe(false);
    expect(migrated?.connect?.nametag).toBe("Ana");
  });

  test("leaves newer persisted state untouched", () => {
    const state = persisted(1, { qrScanProgressBarEnabled: true });

    expect(migratePersistedState(state, 1)).toBe(state);
  });

  test("leaves a missing store untouched", () => {
    expect(migratePersistedState(undefined, 1)).toBeUndefined();
  });
});
