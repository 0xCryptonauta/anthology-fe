import { describe, expect, test } from "bun:test";
import {
  MAX_QR_GIF_BYTES,
  QR_ART_DEFAULTS,
  formatQrGifSize,
  resolveQrArtSettings,
  toArtRasterOptions,
  validateQrGifFile,
} from "../src/utils/qrArt";

describe("validateQrGifFile", () => {
  test("accepts a GIF exactly at the 5 MiB limit", () => {
    expect(
      validateQrGifFile({
        type: "image/gif",
        name: "art.gif",
        size: MAX_QR_GIF_BYTES,
      })
    ).toBeNull();
  });

  test("rejects a GIF one byte over the limit", () => {
    expect(
      validateQrGifFile({
        type: "image/gif",
        name: "art.gif",
        size: MAX_QR_GIF_BYTES + 1,
      })
    ).toBe("size");
  });

  test("accepts an empty MIME type only when the name ends in .gif", () => {
    expect(
      validateQrGifFile({ type: "", name: "art.GIF", size: 1024 })
    ).toBeNull();
    expect(
      validateQrGifFile({ type: "", name: "art.png", size: 1024 })
    ).toBe("type");
  });

  test("rejects a non-GIF MIME type", () => {
    expect(
      validateQrGifFile({ type: "image/png", name: "art.png", size: 1024 })
    ).toBe("type");
  });
});

describe("resolveQrArtSettings", () => {
  test("defaults to 70% clamp with both toggles on", () => {
    expect(resolveQrArtSettings(undefined)).toEqual(QR_ART_DEFAULTS);
    expect(QR_ART_DEFAULTS).toEqual({
      clamp: 70,
      duotone: true,
      keepFunctionPatternsBlack: true,
    });
  });

  test("clamps persisted values into the 40-70 range", () => {
    expect(resolveQrArtSettings({ clamp: 10 }).clamp).toBe(40);
    expect(resolveQrArtSettings({ clamp: 99 }).clamp).toBe(70);
    expect(resolveQrArtSettings({ clamp: Number.NaN }).clamp).toBe(70);
  });

  test("snaps the clamp to the slider step", () => {
    expect(resolveQrArtSettings({ clamp: 43 }).clamp).toBe(45);
    expect(resolveQrArtSettings({ clamp: 67 }).clamp).toBe(65);
  });

  test("keeps supplied booleans and fills the missing ones", () => {
    expect(resolveQrArtSettings({ duotone: false })).toEqual({
      clamp: 70,
      duotone: false,
      keepFunctionPatternsBlack: true,
    });
    expect(resolveQrArtSettings({ keepFunctionPatternsBlack: false })).toEqual({
      clamp: 70,
      duotone: true,
      keepFunctionPatternsBlack: false,
    });
  });
});

describe("toArtRasterOptions", () => {
  test("maps percent clamp and booleans to the renderer options", () => {
    expect(
      toArtRasterOptions({
        clamp: 70,
        duotone: true,
        keepFunctionPatternsBlack: true,
      })
    ).toEqual({
      maxDarkLuma: 0.7,
      duotone: true,
      keepFunctionPatternsBlack: true,
    });
  });
});

describe("formatQrGifSize", () => {
  test("uses megabytes for large files and rounded-up kilobytes below 1 MiB", () => {
    expect(formatQrGifSize(MAX_QR_GIF_BYTES)).toBe("5.0 MB");
    expect(formatQrGifSize(1536)).toBe("2 KB");
  });
});
