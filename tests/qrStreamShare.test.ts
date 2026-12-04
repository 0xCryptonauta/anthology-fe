import { describe, expect, test } from "bun:test";
import {
  buildFrameText,
  buildMemoryGifFilename,
  formatFilenameDate,
  formatScanDate,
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

  test("formats the scan date day-first in English", () => {
    expect(formatScanDate(NOV_30_2026, "en")).toBe("30 Nov 2026");
  });

  test("formats the scan date day-first in Spanish", () => {
    expect(formatScanDate(NOV_30_2026, "es")).toBe("30 nov 2026");
  });

  test("omits an invalid scan date", () => {
    expect(formatScanDate(Number.NaN, "en")).toBe("");
  });
});

const label = (name: string) =>
  `Shared by ${name} on 2026/11/30 • Connect at: ${SHARE_URL}`;
const filled = (name: string, marks: number) =>
  `${label(name)} ${"<".repeat(marks)}`;

describe("buildFrameText", () => {
  test("builds the unquoted label and fills only the tail with markers", () => {
    expect(buildFrameText("Ana", NOV_30_2026)).toBe(filled("Ana", 29));
    expect(bytes(buildFrameText("Ana", NOV_30_2026))).toBe(100);
  });

  test("trims whitespace from the nametag", () => {
    expect(buildFrameText("  Ana  ", NOV_30_2026)).toBe(filled("Ana", 29));
  });

  test("pads a 13-character ASCII nametag to exactly 100 bytes", () => {
    expect(buildFrameText("a".repeat(13), NOV_30_2026)).toBe(
      filled("a".repeat(13), 19)
    );
  });

  test("adds one trailing marker when two bytes remain", () => {
    expect(buildFrameText("a".repeat(31), NOV_30_2026)).toBe(
      filled("a".repeat(31), 1)
    );
  });

  test("keeps a legacy 32-character nametag and uses the last byte", () => {
    const text = buildFrameText("a".repeat(32), NOV_30_2026);

    expect(bytes(text)).toBe(100);
    expect(text).toBe(`${label("a".repeat(32))}<`);
  });

  test("trims a legacy 34-character nametag to fit the byte cap", () => {
    const text = buildFrameText("a".repeat(34), NOV_30_2026);

    expect(bytes(text)).toBe(100);
    expect(text).toBe(label("a".repeat(33)));
  });

  test("trims non-ASCII nametags and keeps the URL", () => {
    const text = buildFrameText("記".repeat(13), NOV_30_2026);

    expect(bytes(text)).toBe(100);
    expect(text).toBe(label("記".repeat(11)));
  });

  test("never splits an emoji in half while trimming", () => {
    const text = buildFrameText("😀".repeat(13), NOV_30_2026);

    expect(bytes(text)).toBe(100);
    expect(text).toBe(`${label("😀".repeat(8))}<`);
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
