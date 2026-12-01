export type QrGifExportErrorKind =
  | "too-large"
  | "art"
  | "unsupported"
  | "generic";

interface QrGifExportErrorInput {
  code?: string;
  message?: string;
  details?: unknown;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

/**
 * Map the library's error shape to the four messages the share panel knows
 * how to explain. Unknown failures stay generic and keep the raw message in
 * the console.
 */
export const classifyQrGifExportError = ({
  code,
  message = "",
  details,
}: QrGifExportErrorInput): QrGifExportErrorKind => {
  if (code === "UNSUPPORTED_RUNTIME") return "unsupported";

  if (
    code === "ART_DECODE_FAILED" ||
    code === "ART_LOAD_FAILED" ||
    (code === "INVALID_ARGUMENT" && /art/i.test(message))
  ) {
    return "art";
  }

  if (code?.includes("TOO_LARGE")) return "too-large";

  if (
    code === "RENDER_FAILED" &&
    ((isRecord(details) && typeof details.maxBytes === "number") ||
      /maximum size|too large|maxBytes/i.test(message))
  ) {
    return "too-large";
  }

  if (
    code === "INVALID_ARGUMENT" &&
    /frame count|frame limit|maxFrames/i.test(message)
  ) {
    return "too-large";
  }

  return "generic";
};
