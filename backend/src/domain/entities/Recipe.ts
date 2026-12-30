import { ERROR_CODES } from "constants/errorCodes";
import type { Locale } from "constants/locales";
import { ValidationError } from "domain/errors/AppError";

// raw request shape: validation unifies both quantity names
export interface RecipeIngredientInput {
    id: number;
    quantity?: number;
    quantity_recipe_ingredients?: number;
}

export interface RecipeIngredient {
    id: number;
    quantity_recipe_ingredients: number;
}

export interface RecipeCreationInput {
    title?: string;
    description: string | null;
    steps: string[];
    language: Locale;
    person_id?: number;
    ingredients: RecipeIngredientInput[];
    type_id?: number;
    cooking_time?: number;
    // per portion; null or undefined means computed from the ingredients
    calories_override?: number | null;
}

export type RecipeCreationData = Omit<RecipeCreationInput, "ingredients"> & {
    ingredients: RecipeIngredient[];
};

export type RecipeUpdateData = Omit<RecipeCreationData, "person_id">;

// the rules the request schema leaves to the domain
function assertHasIngredients(ingredients: RecipeIngredient[]): void {
    if (ingredients.length === 0) {
        throw new ValidationError(ERROR_CODES.RECIPE_INGREDIENTS_EMPTY);
    }
}

function assertHasSteps(steps: string[]): void {
    if (steps.length === 0) {
        throw new ValidationError(ERROR_CODES.RECIPE_STEPS_EMPTY);
    }
}

export class Recipe {
    declare title?: string;
    declare description: string | null;
    declare steps: string[];
    declare language: Locale;
    declare person_id?: number;
    declare ingredients: RecipeIngredient[];
    declare type_id?: number;
    declare cooking_time?: number;
    declare calories_override?: number | null;

    static forCreation({
        title,
        description,
        steps,
        language,
        person_id,
        ingredients,
        type_id,
        cooking_time,
        calories_override,
    }: RecipeCreationData): Recipe {
        assertHasIngredients(ingredients);
        assertHasSteps(steps);

        return new Recipe({
            title,
            description,
            steps,
            language,
            person_id,
            ingredients,
            type_id,
            cooking_time,
            calories_override,
        });
    }

    static forUpdate({
        title,
        description,
        steps,
        language,
        ingredients,
        type_id,
        cooking_time,
        calories_override,
    }: RecipeUpdateData): Recipe {
        assertHasIngredients(ingredients);
        assertHasSteps(steps);

        return new Recipe({
            title,
            description,
            steps,
            language,
            ingredients,
            type_id,
            cooking_time,
            calories_override,
        });
    }

    private constructor(data: Partial<Recipe>) {
        Object.assign(this, data);
    }
}

export default Recipe;
