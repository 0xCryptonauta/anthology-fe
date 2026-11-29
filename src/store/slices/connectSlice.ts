import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { LocalId } from "@src/types/connect";
import { generateLocalId } from "@src/utils/localId";
import {
  QR_ART_DEFAULTS,
  resolveQrArtSettings,
  type QrArtSettings,
} from "@src/utils/qrArt";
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
  qrGif: QrGifMeta | null;
  qrGifEnabled: boolean;
  qrArtSettings: QrArtSettings;
}

const initialState: ConnectState = {
  deviceId: null,
  nametag: "",
  qrGif: null,
  qrGifEnabled: true,
  qrArtSettings: { ...QR_ART_DEFAULTS },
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
  setQrGifMeta,
  clearQrGifMeta,
  setQrGifEnabled,
  setQrArtSettings,
  resetConnectStore,
} = connectSlice.actions;
export default connectSlice.reducer;
