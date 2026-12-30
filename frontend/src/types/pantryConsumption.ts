import type { CalorieIntakeItem } from "types/calorie";

export interface CookRecordRequest {
    recipe_id?: number;
    menu_id?: number;
    portions: number;
    log_calories: boolean;
}

export interface CookedIngredient {
    ingredient_id: number;
    slug: string;
    name: string;
    unit_name: string;
    needed: number;
    quantity: number;
}

export interface SkippedIngredient {
    ingredient_id: number;
    slug: string;
    name: string;
}

export interface CookSummary {
    consumptionId: number;
    deducted: CookedIngredient[];
    skipped: SkippedIngredient[];
    calorieIntake: CalorieIntakeItem | null;
}

// one portion's worth of an ingredient, taken from the page the cook button sits on
export interface CookRequirement {
    ingredient_id: number;
    slug: string;
    name: string;
    unit_name: string;
    quantity: number;
}

export interface CookingHistoryEntry {
    id: number;
    // null once the recipe or menu is deleted
    recipe_id: number | null;
    menu_id: number | null;
    title: string;
    portions: number;
    photo_key: string | null;
    cooked_at: string;
    undone_at: string | null;
    // 0 when the cooking can no longer be undone
    undo_ms_left: number;
}

export interface CookingHistoryItem extends Omit<
    CookingHistoryEntry,
    "undo_ms_left"
> {
    // by this device's clock
    undoUntil: number;
}
