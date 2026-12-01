import { describe, expect, test } from "bun:test";
import { classifyQrGifExportError } from "../src/utils/qrGifExportError";

describe("classifyQrGifExportError", () => {
  test("classifies the encoder size cap as too large", () => {
    expect(
      classifyQrGifExportError({
        code: "RENDER_FAILED",
        message: "The GIF exceeds the maximum size.",
        details: { bytes: 70_000_000, maxBytes: 67_108_864 },
      })
    ).toBe("too-large");
  });

  test("classifies library wire/input size codes as too large", () => {
    expect(
      classifyQrGifExportError({
        code: "WIRE_TOO_LARGE",
        message: "wire payload exceeds the configured limit",
      })
    ).toBe("too-large");
    expect(
      classifyQrGifExportError({
        code: "INPUT_TOO_LARGE",
        message: "input is larger than the configured limit",
      })
    ).toBe("too-large");
  });

  test("classifies a frame-count overflow as too large", () => {
    expect(
      classifyQrGifExportError({
        code: "INVALID_ARGUMENT",
        message: "aligned frame count 12000 exceeds the 10000-frame limit",
      })
    ).toBe("too-large");
  });

  test("classifies missing runtime APIs as unsupported", () => {
    expect(
      classifyQrGifExportError({
        code: "UNSUPPORTED_RUNTIME",
        message: "Web Crypto is not available",
      })
    ).toBe("unsupported");
  });

  test("classifies art size mismatches as art", () => {
    expect(
      classifyQrGifExportError({
        code: "INVALID_ARGUMENT",
        message:
          "art is 57 modules per side; QR version 25 needs 117 modules per side",
      })
    ).toBe("art");
  });

  test("classifies art decode failures as art", () => {
    expect(
      classifyQrGifExportError({
        code: "ART_DECODE_FAILED",
        message: "The GIF could not be decoded.",
      })
    ).toBe("art");
  });

  test("falls back to generic for anything else", () => {
    expect(
      classifyQrGifExportError({
        code: "CRYPTO_FAILED",
        message: "failed to encrypt the payload",
      })
    ).toBe("generic");
    expect(classifyQrGifExportError({ message: "unknown" })).toBe("generic");
  });
});
