import type { ArtRasterOptions } from "@orozcoh/qr-stream/qr";

/** The live mapping from GIF pixels to QR modules. */
export interface QrArtSettings {
  /** Dark-module clamp, as a percentage (40-70). */
  clamp: number;
  /** Colour light modules too. */
  duotone: boolean;
  /** Keep the finder blocks and timing lines black/white. */
  keepFunctionPatternsBlack: boolean;
}

/** The GIF uploaded in Settings is capped well below the library default. */
export const MAX_QR_GIF_BYTES = 5 * 1024 * 1024;
export const QR_ART_CLAMP_MIN = 40;
export const QR_ART_CLAMP_MAX = 70;
export const QR_ART_CLAMP_STEP = 5;

export const QR_ART_DEFAULTS: QrArtSettings = {
  clamp: 70,
  duotone: true,
  keepFunctionPatternsBlack: true,
};

export type QrGifValidationError = "type" | "size";

/**
 * Pre-check a picked file before it reaches IndexedDB. An empty MIME type is
 * common on Android; in that case the extension is the only signal.
 */
export const validateQrGifFile = (file: {
  type: string;
  name?: string;
  size: number;
}): QrGifValidationError | null => {
  const type = file.type.trim().toLowerCase();
  const name = (file.name ?? "").toLowerCase();
  const looksLikeGif =
    type === "image/gif" || (type === "" && name.endsWith(".gif"));

  if (!looksLikeGif) return "type";
  if (file.size > MAX_QR_GIF_BYTES) return "size";
  return null;
};

const normalizeClamp = (value: unknown): number => {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return QR_ART_DEFAULTS.clamp;
  }

  const clamped = Math.min(
    QR_ART_CLAMP_MAX,
    Math.max(QR_ART_CLAMP_MIN, value)
  );
  return Math.round(clamped / QR_ART_CLAMP_STEP) * QR_ART_CLAMP_STEP;
};

/** Fill defaults and repair values from an older persisted store. */
export const resolveQrArtSettings = (
  settings?: Partial<QrArtSettings> | null
): QrArtSettings => ({
  clamp: normalizeClamp(settings?.clamp),
  duotone:
    typeof settings?.duotone === "boolean"
      ? settings.duotone
      : QR_ART_DEFAULTS.duotone,
  keepFunctionPatternsBlack:
    typeof settings?.keepFunctionPatternsBlack === "boolean"
      ? settings.keepFunctionPatternsBlack
      : QR_ART_DEFAULTS.keepFunctionPatternsBlack,
});

export const toArtRasterOptions = (
  settings: QrArtSettings
): ArtRasterOptions => {
  const resolved = resolveQrArtSettings(settings);
  return {
    maxDarkLuma: resolved.clamp / 100,
    duotone: resolved.duotone,
    keepFunctionPatternsBlack: resolved.keepFunctionPatternsBlack,
  };
};

export const formatQrGifSize = (bytes: number): string => {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.ceil(bytes / 1024))} KB`;
};
