import { describe, expect, test } from "bun:test";
import { PRESETS } from "@orozcoh/qr-stream";
import {
  runQrGifExport,
  type QrGifExportJob,
} from "../src/utils/qrGifExportJob";
import type { SerializedGifArt } from "../src/utils/qrGifArtSerialization";

const bytes = new TextEncoder().encode(
  JSON.stringify({ hello: "world", secret: "anthology" })
);

const baseJob = (overrides: Partial<QrGifExportJob> = {}): QrGifExportJob => ({
  data: bytes,
  filename: "memory_share.json",
  preset: "balanced",
  frameText:
    "Shared by Ana on 2026/11/30 • Connect at: https://memory.inbytes.xyz <<<<<<<<<<<<<<<<<<<<<<<<<<<<<",
  fps: 10,
  scale: 2,
  limits: { maxInputBytes: 1024 * 1024 },
  ...overrides,
});

const isGif = (value: Uint8Array) =>
  String.fromCharCode(...value.slice(0, 3)) === "GIF";

const makeArt = (): SerializedGifArt => {
  const size = PRESETS.balanced.version * 4 + 17;
  const data = new Uint8ClampedArray(size * size * 4);

  for (let index = 0; index < size * size; index += 1) {
    const value = index % 2 === 0 ? 0 : 255;
    data[index * 4] = value;
    data[index * 4 + 1] = value;
    data[index * 4 + 2] = value;
    data[index * 4 + 3] = 255;
  }

  return {
    size,
    frameCount: 1,
    durationMs: 20,
    truncated: false,
    animated: false,
    frames: [{ data, durationMs: 20 }],
  };
};

describe("runQrGifExport", () => {
  test("encodes a plain transfer and reports progress", async () => {
    const progress: number[] = [];
    const result = await runQrGifExport(baseJob(), {
      onProgress: ({ frame }) => progress.push(frame),
    });

    expect(isGif(result.bytes)).toBe(true);
    expect(result.frameCount).toBeGreaterThan(0);
    expect(progress.length).toBeGreaterThan(0);
    expect(progress[progress.length - 1]).toBe(result.frameCount);
  });

  test("encodes an encrypted transfer", async () => {
    const result = await runQrGifExport(
      baseJob({ passphrase: "correct horse battery staple" })
    );

    expect(isGif(result.bytes)).toBe(true);
  });

  test("composites the serialized GIF art", async () => {
    const result = await runQrGifExport(
      baseJob({
        art: makeArt(),
        artOptions: { maxDarkLuma: 0.4, duotone: true },
      })
    );

    expect(isGif(result.bytes)).toBe(true);
    expect(result.width).toBeGreaterThan(0);
  });
});
