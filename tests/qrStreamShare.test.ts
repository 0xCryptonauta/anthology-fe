import { describe, expect, test } from "bun:test";
import {
  buildFrameText,
  buildMemoryGifFilename,
  formatFilenameDate,
  formatShareDate,
} from "../src/utils/qrStreamShare";
import type { LoadedJson } from "../src/utils/validateJsonContentType";

const NOV_30_2026 = new Date(2026, 10, 30, 12, 0, 0).getTime();
const SHARE_URL = "https://memory.inbytes.xyz";

const bytes = (value: string) => new TextEncoder().encode(value).length;

const single = (
  title: string,
  contractAddr = "0x12345678901234567890"
): LoadedJson => ({
  anthology: {
    contractAddr,
    title,
    anthology: [],
    defaultSkin: "media",
  },
});

const group = (
  contracts: { address: string; title: string }[]
): LoadedJson => ({
  localMemory: {
    users: ["0x0000000000000000000000000000000000000000"],
    userContracts: {
      "0x0000000000000000000000000000000000000000": contracts.map(
        ({ address }) => address
      ),
    },
    contractsTitles: Object.fromEntries(
      contracts.map(({ address, title }) => [address, title])
    ),
    anthologies: {},
    defaultSkin: {},
  },
});

describe("shared date formatting", () => {
  test("uses the local calendar date with slashes for the frame label", () => {
    expect(formatShareDate(NOV_30_2026)).toBe("2026/11/30");
  });

  test("uses the local calendar date with dashes for filenames", () => {
    expect(formatFilenameDate(NOV_30_2026)).toBe("2026-11-30");
  });
});

describe("buildFrameText", () => {
  test("builds the fixed public label with the nametag and date", () => {
    expect(buildFrameText("Ana", NOV_30_2026)).toBe(
      `Shared by: Ana at 2026/11/30 -> Connect at: ${SHARE_URL}`
    );
  });

  test("trims whitespace from the nametag", () => {
    expect(buildFrameText("  Ana  ", NOV_30_2026)).toBe(
      `Shared by: Ana at 2026/11/30 -> Connect at: ${SHARE_URL}`
    );
  });

  test("stays within 100 UTF-8 bytes for a 13-character ASCII nametag", () => {
    const text = buildFrameText("a".repeat(13), NOV_30_2026);

    expect(bytes(text)).toBe(80);
    expect(text).toBe(
      `Shared by: ${"a".repeat(13)} at 2026/11/30 -> Connect at: ${SHARE_URL}`
    );
  });

  test("stays within 100 UTF-8 bytes for a legacy 32-character nametag", () => {
    const text = buildFrameText("a".repeat(32), NOV_30_2026);

    expect(bytes(text)).toBe(99);
    expect(text.endsWith(`-> Connect at: ${SHARE_URL}`)).toBe(true);
  });

  test("shortens non-ASCII nametags so the URL survives the byte cap", () => {
    const text = buildFrameText("記".repeat(13), NOV_30_2026);

    expect(bytes(text)).toBe(100);
    expect(text).toBe(
      `Shared by: ${"記".repeat(11)} at 2026/11/30 -> Connect at: ${SHARE_URL}`
    );
  });

  test("never splits an emoji in half while trimming", () => {
    const text = buildFrameText("😀".repeat(13), NOV_30_2026);

    expect(bytes(text)).toBeLessThanOrEqual(100);
    expect(text.endsWith(`-> Connect at: ${SHARE_URL}`)).toBe(true);
    expect(text).not.toContain("\uFFFD");
  });
});

describe("buildMemoryGifFilename", () => {
  test("uses the display title for a single anthology", () => {
    expect(
      buildMemoryGifFilename(single("[Family][2024]Summer Trip"), NOV_30_2026)
    ).toBe("Summer_Trip.gif");
  });

  test("uses the selected anthology title when the group has one anthology", () => {
    expect(
      buildMemoryGifFilename(
        group([{ address: "0xaaa", title: "[Work]Roadmap" }]),
        NOV_30_2026
      )
    ).toBe("Roadmap.gif");
  });

  test("counts duplicate addresses once", () => {
    const payload: LoadedJson = {
      localMemory: {
        users: ["0xuser1", "0xuser2"],
        userContracts: {
          "0xuser1": ["0xaaa"],
          "0xuser2": ["0xaaa"],
        },
        contractsTitles: { "0xaaa": "Roadmap" },
        anthologies: {},
        defaultSkin: {},
      },
    };

    expect(buildMemoryGifFilename(payload, NOV_30_2026)).toBe("Roadmap.gif");
  });

  test("uses the date when the group has more than one anthology", () => {
    expect(
      buildMemoryGifFilename(
        group([
          { address: "0xaaa", title: "Roadmap" },
          { address: "0xbbb", title: "Notes" },
        ]),
        NOV_30_2026
      )
    ).toBe("memories_2026-11-30.gif");
  });

  test("replaces illegal filename characters", () => {
    expect(
      buildMemoryGifFilename(single("[Work]Q3/Q4: Plan?"), NOV_30_2026)
    ).toBe("Q3_Q4_Plan.gif");
  });

  test("falls back to the date when the anthology has no display title", () => {
    expect(buildMemoryGifFilename(single("[Cat][Sub]"), NOV_30_2026)).toBe(
      "memories_2026-11-30.gif"
    );
  });

  test("falls back to the date for an empty payload", () => {
    expect(buildMemoryGifFilename({}, NOV_30_2026)).toBe(
      "memories_2026-11-30.gif"
    );
  });

  test("caps very long titles without splitting a surrogate pair", () => {
    const name = buildMemoryGifFilename(
      single(`[Cat]${"😀".repeat(120)}`),
      NOV_30_2026
    );

    expect(name.endsWith(".gif")).toBe(true);
    expect(name).not.toContain("\uFFFD");
    expect([...name].length).toBeLessThanOrEqual(84);
  });
});
