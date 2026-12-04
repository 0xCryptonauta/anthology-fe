import { describe, expect, test } from "bun:test";
import {
  PWA_INSTALL_PROMPT_COOLDOWN_MS,
  PWA_INSTALL_PROMPT_MIN_LAUNCHES,
  shouldShowInstallPrompt,
} from "../src/utils/pwaInstallPrompt";
import {
  dappSlice,
  recordPwaInstallLaunch,
} from "../src/store/slices/dappSlice";

const DAY = 24 * 60 * 60 * 1000;
const NOW = 1_800_000_000_000;

const base = {
  onHome: true,
  installed: false,
  canInstall: true,
  dismissedAt: null as number | null,
  now: NOW,
  launchCount: PWA_INSTALL_PROMPT_MIN_LAUNCHES,
};

describe("shouldShowInstallPrompt", () => {
  test("shows when installable, not installed and never dismissed", () => {
    expect(shouldShowInstallPrompt(base)).toBe(true);
  });

  test("stays hidden away from the home page", () => {
    expect(shouldShowInstallPrompt({ ...base, onHome: false })).toBe(false);
  });

  test("stays hidden when the browser offers no install mechanism", () => {
    expect(shouldShowInstallPrompt({ ...base, canInstall: false })).toBe(false);
  });

  test("stays hidden once the app is installed", () => {
    expect(shouldShowInstallPrompt({ ...base, installed: true })).toBe(false);
  });

  test("respects the seven-day cooldown after a dismissal", () => {
    expect(
      shouldShowInstallPrompt({
        ...base,
        dismissedAt: NOW - (PWA_INSTALL_PROMPT_COOLDOWN_MS - 1),
      })
    ).toBe(false);

    expect(
      shouldShowInstallPrompt({
        ...base,
        dismissedAt: NOW - PWA_INSTALL_PROMPT_COOLDOWN_MS,
      })
    ).toBe(true);
  });

  test("uses a one-week cooldown", () => {
    expect(PWA_INSTALL_PROMPT_COOLDOWN_MS).toBe(7 * DAY);
  });

  test("waits for the third app launch", () => {
    expect(PWA_INSTALL_PROMPT_MIN_LAUNCHES).toBe(3);
    expect(shouldShowInstallPrompt({ ...base, launchCount: 0 })).toBe(false);
    expect(shouldShowInstallPrompt({ ...base, launchCount: 2 })).toBe(false);
    expect(shouldShowInstallPrompt({ ...base, launchCount: 3 })).toBe(true);
  });

  test("records launches in the persisted dapp state", () => {
    const initial = dappSlice.reducer(undefined, { type: "@@INIT" });
    expect(initial.pwaInstallPromptLaunchCount).toBe(0);

    const next = dappSlice.reducer(initial, recordPwaInstallLaunch());
    expect(next.pwaInstallPromptLaunchCount).toBe(1);
  });
});
