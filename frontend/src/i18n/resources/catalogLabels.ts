interface Catalog {
    category: Record<string, string>;
    allergen: Record<string, string>;
}

// the 700-odd ingredient names load on demand (loadCatalog.ts); only these short lists ship with the page
export const catalogLabels = ({ category, allergen }: Catalog): Catalog => ({
    category,
    allergen,
});
