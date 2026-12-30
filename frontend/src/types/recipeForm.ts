import type { Locale } from "constants/locales";
import type { CatalogIngredientRef } from "types/catalogIngredientRef";

export interface RecipeFormIngredient extends CatalogIngredientRef {
    id: number;
    name: string;
    quantity: number;
    unit_name: string;
    calories_per_unit: number | null;
}

export interface RecipeFormStep {
    // the form's own id: it keeps a step's field and focus when the step moves
    id: number;
    text: string;
}

export interface RecipeFormInitialValues {
    title: string;
    description: string;
    steps: RecipeFormStep[];
    language: Locale;
    cookingHours: string;
    cookingMinutes: string;
    selectedTypeId: number | null;
    selectedIngredients: RecipeFormIngredient[];
    // text until submit, like the cooking time; empty means "compute automatically"
    caloriesOverride: string;
    photoKey: string | null;
}

export interface RecipeFormCreateMessages {
    errorTitle: string;
    errorSteps: string;
    errorIngredients: string;
    errorType: string;
    errorCookingTimeFormat: string;
    errorCookingTimeInvalid: string;
}

export interface RecipeFormChangeMessages {
    errorSteps: string;
    errorCookingTimeFormat: string;
    errorCookingTimeInvalid: string;
}
