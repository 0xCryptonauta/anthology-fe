import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { LocalId } from "@src/types/connect";
import { generateLocalId } from "@src/utils/localId";
import {
  QR_ART_DEFAULTS,
  resolveQrArtSettings,
  type QrArtSettings,
} from "@src/utils/qrArt";
import {
  DEFAULT_QR_LOADING_ANIMATION,
  type QrLoadingAnimation,
} from "@src/utils/qrLoadingAnimations";
import { MAX_NAMETAG_LENGTH } from "@src/utils/shareEnvelope";

/** Redux keeps only the tiny metadata; the GIF Blob lives in IndexedDB. */
export interface QrGifMeta {
  name: string;
  size: number;
  updatedAt: number;
}

export interface ConnectState {
  deviceId: LocalId | null;
  nametag: string;
  qrStreamPassphrase: string;
  /** Separate from the QR passphrase; used for encrypted JSON downloads. */
  jsonPassphrase: string;
  qrGif: QrGifMeta | null;
  qrGifEnabled: boolean;
  qrArtSettings: QrArtSettings;
  qrLoadingAnimation: QrLoadingAnimation;
  qrLoadingAnimationEnabled: boolean;
  qrScanProgressBarEnabled: boolean;
}

const initialState: ConnectState = {
  deviceId: null,
  nametag: "",
  qrStreamPassphrase: "",
  jsonPassphrase: "",
  qrGif: null,
  qrGifEnabled: true,
  qrArtSettings: { ...QR_ART_DEFAULTS },
  qrLoadingAnimation: DEFAULT_QR_LOADING_ANIMATION,
  qrLoadingAnimationEnabled: true,
  qrScanProgressBarEnabled: false,
};

export const connectSlice = createSlice({
  name: "connect",
  initialState,
  reducers: {
    ensureDeviceId: {
      reducer(state, action: PayloadAction<LocalId>) {
        if (!state.deviceId) state.deviceId = action.payload;
      },
      prepare() {
        return { payload: generateLocalId() };
      },
    },
    setNametag(state, action: PayloadAction<string>) {
      state.nametag = action.payload.trim().slice(0, MAX_NAMETAG_LENGTH);
    },
    setQrStreamPassphrase(state, action: PayloadAction<string>) {
      state.qrStreamPassphrase = action.payload.trim();
    },
    setJsonPassphrase(state, action: PayloadAction<string>) {
      state.jsonPassphrase = action.payload.trim();
    },
    setQrGifMeta(state, action: PayloadAction<QrGifMeta>) {
      state.qrGif = action.payload;
    },
    clearQrGifMeta(state) {
      state.qrGif = null;
    },
    setQrGifEnabled(state, action: PayloadAction<boolean>) {
      state.qrGifEnabled = action.payload;
    },
    setQrArtSettings(state, action: PayloadAction<Partial<QrArtSettings>>) {
      state.qrArtSettings = resolveQrArtSettings({
        ...state.qrArtSettings,
        ...action.payload,
      });
    },
    setQrLoadingAnimation(
      state,
      action: PayloadAction<QrLoadingAnimation>
    ) {
      state.qrLoadingAnimation = action.payload;
    },
    setQrLoadingAnimationEnabled(
      state,
      action: PayloadAction<boolean>
    ) {
      state.qrLoadingAnimationEnabled = action.payload;
    },
    setQrScanProgressBarEnabled(
      state,
      action: PayloadAction<boolean>
    ) {
      state.qrScanProgressBarEnabled = action.payload;
    },
    resetConnectStore() {
      return {
        ...initialState,
        qrArtSettings: { ...QR_ART_DEFAULTS },
      };
    },
  },
});

export const {
  ensureDeviceId,
  setNametag,
  setQrStreamPassphrase,
  setJsonPassphrase,
  setQrGifMeta,
  clearQrGifMeta,
  setQrGifEnabled,
  setQrArtSettings,
  setQrLoadingAnimation,
  setQrLoadingAnimationEnabled,
  setQrScanProgressBarEnabled,
  resetConnectStore,
} = connectSlice.actions;
export default connectSlice.reducer;
