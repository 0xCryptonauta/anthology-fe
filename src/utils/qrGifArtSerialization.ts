import type { GifArt } from "@orozcoh/qr-stream/gif";
import type { ArtFrame, ArtSource } from "@orozcoh/qr-stream/qr";

const FALLBACK_FRAME_DURATION_MS = 20;

export interface SerializedArtFrame {
  data: Uint8ClampedArray;
  durationMs: number;
}

/** Plain-data form of `GifArt`; its frame methods cannot cross a worker. */
export interface SerializedGifArt {
  size: number;
  frameCount: number;
  durationMs: number;
  truncated: boolean;
  animated: boolean;
  frames: SerializedArtFrame[];
}

export const serializeGifArt = (art: GifArt): SerializedGifArt => {
  const frames: SerializedArtFrame[] = [];

  for (let index = 0; index < art.frameCount; index += 1) {
    const frame = art.frameAt(index) as ArtFrame & { durationMs?: number };
    const duration = frame.durationMs;
    frames.push({
      data: frame.data,
      durationMs:
        Number.isFinite(duration) && (duration ?? 0) > 0
          ? (duration as number)
          : FALLBACK_FRAME_DURATION_MS,
    });
  }

  return {
    size: art.size,
    frameCount: frames.length,
    durationMs: art.durationMs,
    truncated: art.truncated,
    animated: art.animated,
    frames,
  };
};

/** Rebuild the library's frame-sampling contract from plain data. */
export const createArtSource = (art: SerializedGifArt): ArtSource => {
  const ends: number[] = [];
  let totalMs = 0;

  for (const frame of art.frames) {
    totalMs += frame.durationMs;
    ends.push(totalMs);
  }

  const durationMs = totalMs > 0 ? totalMs : art.durationMs;
  const animated = art.animated && art.frames.length > 1 && durationMs > 0;

  return {
    size: art.size,
    frameCount: art.frames.length,
    durationMs,
    frameIndexAt(elapsedMs: number): number {
      if (!animated || !Number.isFinite(elapsedMs)) return 0;

      const elapsed = ((elapsedMs % durationMs) + durationMs) % durationMs;
      let low = 0;
      let high = ends.length - 1;

      while (low < high) {
        const mid = (low + high) >> 1;
        if (elapsed < ends[mid]) high = mid;
        else low = mid + 1;
      }

      return low;
    },
    frameAt(index: number): ArtFrame {
      return { data: art.frames[index].data };
    },
  };
};
