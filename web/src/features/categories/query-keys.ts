export const categoryKeys = {
  all: ["categories"] as const,
  list: () => [...categoryKeys.all, "list"] as const,
  subcategories: (categoryCode: string) =>
    [...categoryKeys.all, categoryCode, "subcategories"] as const,
};
