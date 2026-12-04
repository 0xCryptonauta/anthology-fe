import type { Address } from "@src/types/common";
import type { LoadedJson } from "@src/utils/validateJsonContentType";

export interface PreviewAnthology {
  address: Address;
  title: string;
  memoirCount: number;
}

export const MAX_PREVIEW_ITEMS = 200;

export interface PreviewWindow {
  visible: PreviewAnthology[];
  hidden: number;
}

/** Bound the preview DOM without changing the reported counts. */
export const previewWindow = (
  items: PreviewAnthology[],
  max = MAX_PREVIEW_ITEMS
): PreviewWindow => {
  const visible = items.slice(0, max);
  return { visible, hidden: items.length - visible.length };
};

/**
 * Flatten either share payload into the anthology rows the scan preview shows.
 * A single share has one row; a memory has one row per anthology.
 */
export const buildPreviewItems = (
  kind: "single" | "group",
  data: LoadedJson
): PreviewAnthology[] => {
  if (kind === "single" && data.anthology) {
    return [
      {
        address: data.anthology.contractAddr,
        title: data.anthology.title,
        memoirCount: data.anthology.anthology.length,
      },
    ];
  }

  const local = data.localMemory;
  if (!local) return [];

  return Object.entries(local.anthologies).map(([address, memoirs]) => {
    const ownTitle = Object.prototype.hasOwnProperty.call(
      local.contractsTitles,
      address
    )
      ? local.contractsTitles[address as Address]
      : undefined;

    return {
      address: address as Address,
      title: typeof ownTitle === "string" ? ownTitle : address,
      memoirCount: memoirs.length,
    };
  });
};
