export const PANTRY_TAB = {
    products: "products",
    cooked: "cooked",
} as const;

export type PantryTab = (typeof PANTRY_TAB)[keyof typeof PANTRY_TAB];
