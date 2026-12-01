import { describe, expect, test } from "bun:test";
import type { GifArt } from "@orozcoh/qr-stream/gif";
import {
  createArtSource,
  serializeGifArt,
  type SerializedGifArt,
} from "../src/utils/qrGifArtSerialization";

const SIZE = 25;

const frameData = (value: number) =>
  new Uint8ClampedArray(SIZE * SIZE * 4).fill(value);

const makeArt = (): GifArt => {
  const frames = [
    { data: frameData(10), durationMs: 100 },
    { data: frameData(20), durationMs: 50 },
    { data: frameData(30), durationMs: 50 },
  ];

  return {
    size: SIZE,
    frameCount: frames.length,
    durationMs: 200,
    truncated: false,
    animated: true,
    frameDurationsMs: frames.map((frame) => frame.durationMs),
    frameIndexAt: () => 0,
    frameAt: (index) => frames[index],
  };
};

describe("serializeGifArt", () => {
  test("copies the metadata and per-frame durations", () => {
    const serialized = serializeGifArt(makeArt());

    expect(serialized.size).toBe(SIZE);
    expect(serialized.frameCount).toBe(3);
    expect(serialized.durationMs).toBe(200);
    expect(serialized.animated).toBe(true);
    expect(serialized.frames.map((frame) => frame.durationMs)).toEqual([
      100, 50, 50,
    ]);
    expect(serialized.frames[1].data[0]).toBe(20);
  });

  test("defaults invalid frame durations to 20ms", () => {
    const serialized = serializeGifArt({
      ...makeArt(),
      frameDurationsMs: [100, 0, Number.NaN],
    });

    expect(serialized.frames.map((frame) => frame.durationMs)).toEqual([
      100, 20, 20,
    ]);
  });
});

describe("createArtSource", () => {
  test("samples frames by cumulative duration and wraps", () => {
    const art = createArtSource(serializeGifArt(makeArt()));

    expect(art.size).toBe(SIZE);
    expect(art.frameCount).toBe(3);
    expect(art.durationMs).toBe(200);
    expect(art.frameIndexAt(0)).toBe(0);
    expect(art.frameIndexAt(99)).toBe(0);
    expect(art.frameIndexAt(100)).toBe(1);
    expect(art.frameIndexAt(149)).toBe(1);
    expect(art.frameIndexAt(150)).toBe(2);
    expect(art.frameIndexAt(199)).toBe(2);
    expect(art.frameIndexAt(200)).toBe(0);
    expect(art.frameIndexAt(-1)).toBe(2);
    expect(art.frameAt(1).data[0]).toBe(20);
  });

  test("keeps a static art source on its only frame", () => {
    const serialized: SerializedGifArt = {
      size: SIZE,
      frameCount: 1,
      durationMs: 20,
      truncated: false,
      animated: false,
      frames: [{ data: frameData(7), durationMs: 20 }],
    };
    const art = createArtSource(serialized);

    expect(art.frameIndexAt(0)).toBe(0);
    expect(art.frameIndexAt(12_345)).toBe(0);
    expect(art.frameAt(0).data[0]).toBe(7);
  });
});
