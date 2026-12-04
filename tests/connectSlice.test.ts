import { describe, expect, test } from "bun:test";
import {
  clearQrGifMeta,
  connectSlice,
  ensureDeviceId,
  resetConnectStore,
  setNametag,
  setQrArtSettings,
  setQrGifEnabled,
  setQrGifMeta,
  setJsonPassphrase,
  setQrLoadingAnimation,
  setQrLoadingAnimationEnabled,
  setQrScanProgressBarEnabled,
  setQrStreamPassphrase,
} from "../src/store/slices/connectSlice";
import { QR_ART_DEFAULTS } from "../src/utils/qrArt";
import { DEFAULT_QR_LOADING_ANIMATION } from "../src/utils/qrLoadingAnimations";

const reducer = connectSlice.reducer;
const init = { type: "@@INIT" };

describe("connectSlice", () => {
  test("ensureDeviceId sets a 1x id once", () => {
    let state = reducer(undefined, init);
    state = reducer(state, ensureDeviceId());
    expect(state.deviceId).toMatch(/^1x[0-9a-f]{20}$/);
    const first = state.deviceId;
    state = reducer(state, ensureDeviceId());
    expect(state.deviceId).toBe(first);
  });

  test("setNametag trims and caps at 13 chars", () => {
    let state = reducer(undefined, init);
    state = reducer(state, setNametag("  Ana  "));
    expect(state.nametag).toBe("Ana");
    state = reducer(state, setNametag("x".repeat(40)));
    expect(state.nametag).toHaveLength(13);
  });

  test("starts with QR art enabled and the 70% defaults", () => {
    const state = reducer(undefined, init);
    expect(state.qrGif).toBeNull();
    expect(state.qrGifEnabled).toBe(true);
    expect(state.qrArtSettings).toEqual(QR_ART_DEFAULTS);
    expect(state.qrLoadingAnimation).toBe(DEFAULT_QR_LOADING_ANIMATION);
    expect(state.qrLoadingAnimationEnabled).toBe(true);
    expect(state.qrScanProgressBarEnabled).toBe(false);
  });

  test("stores the loading animation and its toggle", () => {
    let state = reducer(undefined, init);
    state = reducer(state, setQrLoadingAnimation("ascii-bloom"));
    state = reducer(state, setQrLoadingAnimationEnabled(false));
    expect(state.qrLoadingAnimation).toBe("ascii-bloom");
    expect(state.qrLoadingAnimationEnabled).toBe(false);
  });

  test("stores, trims, and clears the QR stream passphrase", () => {
    let state = reducer(undefined, init);
    expect(state.qrStreamPassphrase).toBe("");

    state = reducer(state, setQrStreamPassphrase("  hunter2  "));
    expect(state.qrStreamPassphrase).toBe("hunter2");

    state = reducer(state, setQrStreamPassphrase(""));
    expect(state.qrStreamPassphrase).toBe("");
  });

  test("keeps the JSON and QR passphrases separate", () => {
    let state = reducer(undefined, init);
    expect(state.jsonPassphrase).toBe("");

    state = reducer(state, setJsonPassphrase("  json key  "));
    expect(state.jsonPassphrase).toBe("json key");
    expect(state.qrStreamPassphrase).toBe("");

    state = reducer(state, setQrStreamPassphrase("qr key"));
    expect(state.jsonPassphrase).toBe("json key");
    expect(state.qrStreamPassphrase).toBe("qr key");

    state = reducer(state, setJsonPassphrase(""));
    expect(state.jsonPassphrase).toBe("");
    expect(state.qrStreamPassphrase).toBe("qr key");
  });

  test("stores the scan progress bar toggle", () => {
    let state = reducer(undefined, init);
    state = reducer(state, setQrScanProgressBarEnabled(false));
    expect(state.qrScanProgressBarEnabled).toBe(false);
    state = reducer(state, setQrScanProgressBarEnabled(true));
    expect(state.qrScanProgressBarEnabled).toBe(true);
  });

  test("stores and clears the QR GIF metadata", () => {
    let state = reducer(undefined, init);
    state = reducer(
      state,
      setQrGifMeta({ name: "art.gif", size: 2048, updatedAt: 100 })
    );
    expect(state.qrGif).toEqual({
      name: "art.gif",
      size: 2048,
      updatedAt: 100,
    });
    state = reducer(state, clearQrGifMeta());
    expect(state.qrGif).toBeNull();
  });

  test("toggles GIF art without touching the stored GIF", () => {
    let state = reducer(undefined, init);
    state = reducer(
      state,
      setQrGifMeta({ name: "art.gif", size: 2048, updatedAt: 100 })
    );
    state = reducer(state, setQrGifEnabled(false));
    expect(state.qrGifEnabled).toBe(false);
    expect(state.qrGif?.name).toBe("art.gif");
  });

  test("merges partial art settings and normalizes the clamp", () => {
    let state = reducer(undefined, init);
    state = reducer(state, setQrArtSettings({ clamp: 43, duotone: false }));
    expect(state.qrArtSettings).toEqual({
      clamp: 45,
      duotone: false,
      keepFunctionPatternsBlack: true,
    });
    state = reducer(state, setQrArtSettings({ clamp: 90 }));
    expect(state.qrArtSettings.clamp).toBe(70);
    expect(state.qrArtSettings.duotone).toBe(false);
  });

  test("resetConnectStore clears the GIF and restores defaults", () => {
    let state = reducer(undefined, init);
    state = reducer(
      state,
      setQrGifMeta({ name: "art.gif", size: 2048, updatedAt: 100 })
    );
    state = reducer(state, setQrGifEnabled(false));
    state = reducer(state, setQrArtSettings({ clamp: 40, duotone: false }));
    state = reducer(state, setQrLoadingAnimation("scratch"));
    state = reducer(state, setQrLoadingAnimationEnabled(false));
    state = reducer(state, setQrScanProgressBarEnabled(false));
    state = reducer(state, setQrStreamPassphrase("hunter2"));
    state = reducer(state, setJsonPassphrase("json key"));
    state = reducer(state, resetConnectStore());
    expect(state.qrGif).toBeNull();
    expect(state.qrGifEnabled).toBe(true);
    expect(state.qrStreamPassphrase).toBe("");
    expect(state.jsonPassphrase).toBe("");
    expect(state.qrArtSettings).toEqual(QR_ART_DEFAULTS);
    expect(state.qrLoadingAnimation).toBe(DEFAULT_QR_LOADING_ANIMATION);
    expect(state.qrLoadingAnimationEnabled).toBe(true);
    expect(state.qrScanProgressBarEnabled).toBe(false);
  });
});
