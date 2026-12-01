import {
  createQrStreamWriter,
  type PresetName,
  type TransferLimits,
} from "@orozcoh/qr-stream";
import {
  encodeQrStreamGif,
  type QrStreamGifResult,
} from "@orozcoh/qr-stream/gif-export";
import type { ArtRasterOptions } from "@orozcoh/qr-stream/qr";
import {
  createArtSource,
  type SerializedGifArt,
} from "./qrGifArtSerialization";

export interface QrGifExportJob {
  data: Uint8Array;
  filename: string;
  preset: PresetName;
  passphrase?: string;
  frameText: string;
  fps: number;
  scale: number;
  limits: TransferLimits;
  art?: SerializedGifArt;
  artOptions?: ArtRasterOptions;
}

export interface QrGifExportProgress {
  frame: number;
  total?: number;
  bytes: number;
}

export interface QrGifExportRunOptions {
  signal?: AbortSignal;
  onProgress?: (progress: QrGifExportProgress) => void;
}

export type QrGifWorkerRequest =
  | { type: "start"; job: QrGifExportJob }
  | { type: "cancel" };

export type QrGifWorkerResponse =
  | { type: "progress"; progress: QrGifExportProgress }
  | { type: "done"; bytes: Uint8Array }
  | { type: "cancelled" }
  | {
      type: "error";
      code?: string;
      message: string;
      details?: unknown;
    };

export const runQrGifExport = async (
  job: QrGifExportJob,
  { signal, onProgress }: QrGifExportRunOptions = {}
): Promise<QrStreamGifResult> => {
  // A worker cannot receive the live writer object, so rebuild the same
  // transfer from the share envelope. Content and settings match; the session
  // id is fresh, which is correct for a standalone GIF.
  const writer = await createQrStreamWriter(job.data, {
    filename: job.filename,
    preset: job.preset,
    frameText: job.frameText,
    passphrase: job.passphrase || undefined,
    limits: job.limits,
  });
  const art = job.art ? createArtSource(job.art) : undefined;

  return encodeQrStreamGif({
    writer,
    frames: Math.max(1, Math.ceil(writer.k * 1.25)),
    fps: job.fps,
    scale: job.scale,
    signal,
    onProgress,
    ...(art ? { art, artOptions: job.artOptions } : {}),
  });
};
