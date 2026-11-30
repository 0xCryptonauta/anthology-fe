import type { UseQrStreamReaderResult } from "@orozcoh/qr-stream/react";

export type QrStreamReaderProgress = UseQrStreamReaderResult["progress"];

/**
 * Continuous 0-1 version of the collected-symbol progress. The overlay uses
 * this so the animation moves smoothly between block counts.
 */
export const computeCollectedFraction = (
  progress: QrStreamReaderProgress
): number => {
  const { solved, k, received } = progress;

  if (!Number.isFinite(k) || k <= 0) return 0;
  if (Number.isFinite(solved) && solved >= k) return 1;
  if (!Number.isFinite(received)) return 0;

  return Math.max(0, Math.min(0.99, received / k));
};

/**
 * The receiver bar tracks distinct symbols collected, not solved blocks, so it
 * moves continuously during a long scan. It caps at 99% until the fountain
 * completes, because the decoder needs more than `k` symbols to solve every
 * block.
 */
export const computeCollectedPercent = (
  progress: QrStreamReaderProgress
): number => Math.round(computeCollectedFraction(progress) * 100);

export const QR_LOADING_MIN_SECONDS = 1;

/**
 * Delay the visual loading animation so a fast transfer cannot jump from 0 to
 * 100 in a flash. Actual progress is never sped up; slow transfers are
 * unchanged. `elapsedMs` is measured from the first collected block.
 */
export const computeDisplayedProgress = (
  actual: number,
  elapsedMs: number,
  minSeconds = QR_LOADING_MIN_SECONDS
): number => {
  const clampedActual = Number.isFinite(actual)
    ? Math.min(1, Math.max(0, actual))
    : 0;
  const elapsed = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
  const durationMs = Math.max(0.001, minSeconds) * 1000;

  return Math.min(clampedActual, elapsed / durationMs);
};
