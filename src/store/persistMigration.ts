/**
 * One-time redux-persist migrations.
 *
 * The scan progress bar used to be on by default. Existing stores therefore
 * persisted `true` even if the user never touched the switch, which would
 * keep the bar on after the default changed to off. Version 1 resets it once;
 * later user choices persist normally.
 */
export type PersistedRootState = {
  _persist: { version: number; rehydrated: boolean };
  connect?: Record<string, unknown>;
  [key: string]: unknown;
};

export const migratePersistedState = (
  state: PersistedRootState | undefined,
  targetVersion: number
): PersistedRootState | undefined => {
  if (!state) return state;

  const storedVersion = state._persist?.version ?? -1;
  if (targetVersion >= 1 && storedVersion < 1) {
    const connect =
      state.connect && typeof state.connect === "object"
        ? state.connect
        : {};

    return {
      ...state,
      connect: {
        ...connect,
        qrScanProgressBarEnabled: false,
      },
    };
  }

  return state;
};
