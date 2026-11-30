import type { TranslationKey } from "@src/i18n/translations";

/**
 * Effects available as QR loading animations. The list is the single source of
 * truth for the Settings dropdown and the scanner overlay.
 */
export const QR_LOADING_ANIMATIONS = [
  { id: "ink-bloom", labelKey: "settings.qrAnimationInkBloom" },
  { id: "scratch", labelKey: "settings.qrAnimationScratch" },
  { id: "random-scratch", labelKey: "settings.qrAnimationRandomScratch" },
  { id: "ascii-bloom", labelKey: "settings.qrAnimationAsciiBloom" },
] as const satisfies ReadonlyArray<{
  id: string;
  labelKey: TranslationKey;
}>;

export type QrLoadingAnimation =
  (typeof QR_LOADING_ANIMATIONS)[number]["id"];

export const DEFAULT_QR_LOADING_ANIMATION: QrLoadingAnimation = "ink-bloom";

export const isQrLoadingAnimation = (
  value: unknown
): value is QrLoadingAnimation =>
  typeof value === "string" &&
  QR_LOADING_ANIMATIONS.some((animation) => animation.id === value);

/** Repair the value read from an older persisted store. */
export const resolveQrLoadingAnimation = (
  value: unknown
): QrLoadingAnimation =>
  isQrLoadingAnimation(value) ? value : DEFAULT_QR_LOADING_ANIMATION;

export const qrLoadingAnimationLabelKey = (
  value: QrLoadingAnimation
): TranslationKey =>
  QR_LOADING_ANIMATIONS.find((animation) => animation.id === value)
    ?.labelKey ?? "settings.qrAnimationInkBloom";
