import { parseContractTitle } from "./parseContractsCategories";
import type { LoadedJson } from "./validateJsonContentType";

const FRAME_TEXT_LIMIT_BYTES = 100;
const FRAME_TEXT_PADDING = "·";
const FRAME_TEXT_ODD_PADDING = "-";
const SHARE_URL = "https://memory.inbytes.xyz";
const MAX_FILENAME_TITLE_CODEPOINTS = 80;

const pad2 = (value: number) => String(value).padStart(2, "0");

/** Local calendar date used by the public frame label: `2026/11/30`. */
export const formatShareDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  return `${date.getFullYear()}/${pad2(date.getMonth() + 1)}/${pad2(
    date.getDate()
  )}`;
};

/** Local calendar date safe for filenames: `2026-11-30`. */
export const formatFilenameDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(
    date.getDate()
  )}`;
};

/** Compact UI date for a scanned checkpoint: `15 Oct 2026` / `15 oct 2026`. */
export const formatScanDate = (
  timestamp: number,
  locale: "en" | "es"
): string => {
  if (!Number.isFinite(timestamp)) return "";

  return new Intl.DateTimeFormat(locale === "es" ? "es" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(timestamp));
};

const utf8Bytes = (value: string): number =>
  new TextEncoder().encode(value).length;

const truncateCodePoints = (value: string, limit: number): string => {
  const codePoints = [...value];
  return codePoints.length > limit
    ? codePoints.slice(0, limit).join("")
    : value;
};

const buildLabel = (name: string, date: string): string =>
  `Shared by "${name}" on "${date}" • Connect at: ${SHARE_URL}`;

/**
 * Build the fixed public label carried by every frame. The label must stay
 * within the library's 100 UTF-8 byte cap, so a non-ASCII nametag is shortened
 * until the whole label fits. The remaining space is padded with dots (and a
 * single dash if one byte is left) so a generic scanner shows a visual gap
 * before the binary payload. The URL is never sacrificed.
 */
export const buildFrameText = (
  nametag: string,
  timestamp: number
): string => {
  const date = formatShareDate(timestamp);
  let name = nametag.trim();

  while (
    utf8Bytes(buildLabel(name, date)) > FRAME_TEXT_LIMIT_BYTES &&
    name.length > 0
  ) {
    name = [...name].slice(0, -1).join("");
  }

  const base = buildLabel(name, date);
  const remaining = FRAME_TEXT_LIMIT_BYTES - utf8Bytes(base);
  if (remaining <= 0) return base;

  const dots = FRAME_TEXT_PADDING.repeat(Math.floor(remaining / 2));
  return `${base}${dots}${remaining % 2 === 1 ? FRAME_TEXT_ODD_PADDING : ""}`;
};

const displayTitle = (raw: string): string => {
  const parsed = parseContractTitle(raw);
  const title =
    parsed.title === raw
      ? raw.replace(/^(\[[^\]]*\]\s*)+/, "").trim()
      : parsed.title;
  return title.trim();
};

const sanitizeFilenamePart = (value: string): string =>
  truncateCodePoints(
    value
      .normalize("NFC")
      .replace(/\p{Cc}/gu, "")
      .replace(/[\\/:*?"<>|]/g, "_")
      .replace(/\s+/g, "_")
      .replace(/_+/g, "_")
      .replace(/^[._-]+|[._-]+$/g, ""),
    MAX_FILENAME_TITLE_CODEPOINTS
  );

interface SharedAnthology {
  address: string;
  title: string;
}

/** Anthologies carried by the share payload, deduplicated by address. */
export const getSharedAnthologies = (
  payload: LoadedJson
): SharedAnthology[] => {
  if (payload.anthology) {
    return [
      {
        address: payload.anthology.contractAddr,
        title: payload.anthology.title,
      },
    ];
  }

  const memory = payload.localMemory;
  if (!memory) return [];

  const seen = new Set<string>();
  const anthologies: SharedAnthology[] = [];

  for (const addresses of Object.values(memory.userContracts ?? {})) {
    if (!Array.isArray(addresses)) continue;
    for (const address of addresses) {
      if (seen.has(address)) continue;
      seen.add(address);
      anthologies.push({
        address,
        title: memory.contractsTitles?.[address] ?? "",
      });
    }
  }

  return anthologies;
};

/**
 * One anthology uses its display title; a multi-anthology memory uses the
 * share date. The result is always safe to hand to a browser download.
 */
export const buildMemoryGifFilename = (
  payload: LoadedJson,
  timestamp: number
): string => {
  const anthologies = getSharedAnthologies(payload);

  if (anthologies.length === 1) {
    const safeTitle = sanitizeFilenamePart(
      displayTitle(anthologies[0].title)
    );
    if (safeTitle) return `${safeTitle}.gif`;
  }

  return `memories_${formatFilenameDate(timestamp)}.gif`;
};
