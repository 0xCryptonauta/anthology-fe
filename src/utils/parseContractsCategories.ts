import { Categories, MemoirContent } from "@src/types/common";

export interface ParsedContractTitle {
  category: string | null;
  subcategory: string | null;
  title: string;
}

/** Split a `[Category][Subcategory]Title` anthology title for display. */
export const parseContractTitle = (
  raw?: string | null
): ParsedContractTitle => {
  const value = raw ?? "";
  if (!value.trim()) {
    return { category: null, subcategory: null, title: value };
  }

  const match =
    value.match(/\[(.*?)\](?:\[(.*?)\])?\s*(.*)$/) ||
    value.match(/^([^[]+)$/);

  if (!match) {
    return { category: null, subcategory: null, title: value };
  }

  const [, category, subcategory, item] =
    match.length === 4 ? match : [null, null, null, match[1]];

  return {
    category: category || null,
    subcategory: subcategory || null,
    title: item?.trim() || value,
  };
};

export const parseContractsCategories = (
  contracts: MemoirContent[]
): { categories: Categories; uncategorized: MemoirContent[] } => {
  // Null-prototype maps keep names like `__proto__` and `constructor` as
  // ordinary category keys instead of resolving to Object.prototype members.
  const categories = Object.create(null) as Categories;
  const uncategorized: MemoirContent[] = [];

  contracts?.forEach(({ address, title, originalIndex }) => {
    if (!title.trim()) {
      uncategorized.push({ address, title, originalIndex });
      return;
    }

    const match =
      title.match(/\[(.*?)\](?:\[(.*?)\])?\s*(.*)$/) ||
      title.match(/^([^[]+)$/);

    if (match) {
      const [, category, subcategory, item] =
        match.length === 4 ? match : [null, null, null, match[1]];

      const contractData = {
        address,
        title: item?.trim() || title,
        originalIndex,
      };

      if (category) {
        if (!categories[category]) {
          categories[category] = {
            items: [],
            subcategories: Object.create(
              null
            ) as Categories[string]["subcategories"],
          };
        }

        if (subcategory) {
          if (!categories[category].subcategories[subcategory]) {
            categories[category].subcategories[subcategory] = [];
          }
          categories[category].subcategories[subcategory].push(contractData);
        } else {
          categories[category].items.push(contractData);
        }
      } else {
        uncategorized.push(contractData);
      }
    }
  });

  return { categories, uncategorized };
};

// Note: Objects in JS preserve insertion order, but callers often iterate keys
// expecting alphabetical order. Provide a helper to produce a new Categories
// object with sorted category / subcategory keys and items sorted by title.
export const parseContractsCategoriesSorted = (
  contracts: MemoirContent[]
): { categories: Categories; uncategorized: MemoirContent[] } => {
  const { categories, uncategorized } = parseContractsCategories(contracts);

  const byTitle = (a: MemoirContent, b: MemoirContent) =>
    a.title.localeCompare(b.title);

  const sortedCategories = Object.create(null) as Categories;

  Object.keys(categories)
    .sort((a, b) => a.localeCompare(b))
    .forEach((catKey) => {
      const cat = categories[catKey];
      const sortedSubcats = Object.create(
        null
      ) as Categories[string]["subcategories"];

      Object.keys(cat.subcategories)
        .sort((a, b) => a.localeCompare(b))
        .forEach((subKey) => {
          sortedSubcats[subKey] = [...cat.subcategories[subKey]].sort(byTitle);
        });

      sortedCategories[catKey] = {
        items: [...cat.items].sort(byTitle),
        subcategories: sortedSubcats,
      };
    });

  return {
    categories: sortedCategories,
    uncategorized: [...uncategorized].sort(byTitle),
  };
};
