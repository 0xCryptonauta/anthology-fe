import type { UseQrStreamReaderResult } from "@orozcoh/qr-stream/react";

export type QrStreamReaderProgress = UseQrStreamReaderResult["progress"];

/**
 * The receiver bar tracks distinct symbols collected, not solved blocks, so it
 * moves continuously during a long scan. It caps at 99% until the fountain
 * completes, because the decoder needs more than `k` symbols to solve every
 * block.
 */
export const computeCollectedPercent = (
  progress: QrStreamReaderProgress
): number => {
  const { solved, k, received } = progress;

  if (!Number.isFinite(k) || k <= 0) return 0;
  if (Number.isFinite(solved) && solved >= k) return 100;
  if (!Number.isFinite(received)) return 0;

  return Math.max(0, Math.min(99, Math.round((received / k) * 100)));
};
