import { describe, expect, test } from "bun:test";
import {
  parseContractTitle,
  parseContractsCategories,
  parseContractsCategoriesSorted,
} from "../src/utils/parseContractsCategories";

const contract = "0x12345678901234567890" as const;
const item = (title: string) => ({
  address: contract,
  title,
  originalIndex: 0,
});

describe("parseContractTitle", () => {
  test("splits category, subcategory, and title", () => {
    expect(parseContractTitle("[Poetry][Haiku]Spring Rain")).toEqual({
      category: "Poetry",
      subcategory: "Haiku",
      title: "Spring Rain",
    });
  });

  test("splits category-only titles", () => {
    expect(parseContractTitle("[Essays]The Long Road")).toEqual({
      category: "Essays",
      subcategory: null,
      title: "The Long Road",
    });
  });

  test("leaves plain titles alone", () => {
    expect(parseContractTitle("My Anthology")).toEqual({
      category: null,
      subcategory: null,
      title: "My Anthology",
    });
  });

  test("leaves blank titles alone", () => {
    expect(parseContractTitle("  ")).toEqual({
      category: null,
      subcategory: null,
      title: "  ",
    });
  });

  test("treats a missing title as empty", () => {
    expect(parseContractTitle(undefined)).toEqual({
      category: null,
      subcategory: null,
      title: "",
    });
    expect(parseContractTitle(null)).toEqual({
      category: null,
      subcategory: null,
      title: "",
    });
  });
});

describe("parseContractsCategories prototype-key categories", () => {
  for (const category of ["__proto__", "constructor", "toString"]) {
    test(`keeps ${category} as a literal category`, () => {
      const { categories } = parseContractsCategories([
        item(`[${category}]Evil`),
      ]);

      expect(Object.keys(categories)).toContain(category);
      expect(categories[category].items[0]?.title).toBe("Evil");
    });
  }

  test("keeps a prototype-key subcategory literal", () => {
    const { categories } = parseContractsCategories([
      item("[__proto__][constructor]Evil"),
    ]);

    expect(categories["__proto__"].subcategories["constructor"][0]?.title).toBe(
      "Evil"
    );
  });

  test("sorts prototype-key categories without throwing", () => {
    const { categories } = parseContractsCategoriesSorted([
      item("[constructor]Second"),
      item("[__proto__]First"),
    ]);

    expect(Object.keys(categories)).toEqual(["__proto__", "constructor"]);
    expect(categories["__proto__"].items[0]?.title).toBe("First");
  });

  test("still groups ordinary categories", () => {
    const { categories, uncategorized } = parseContractsCategories([
      item("[Poetry]Spring Rain"),
      item("Plain"),
    ]);

    expect(categories["Poetry"].items[0]?.title).toBe("Spring Rain");
    expect(uncategorized[0]?.title).toBe("Plain");
  });
});
