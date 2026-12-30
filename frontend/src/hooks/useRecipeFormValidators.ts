import { useCallback } from "react";

import type {
    RecipeFormChangeMessages,
    RecipeFormCreateMessages,
    RecipeFormIngredient,
    RecipeFormStep,
} from "types/recipeForm";

import { useRecipeFormValidation } from "hooks/useRecipeFormValidation";

interface RecipeFormValues {
    title: string;
    steps: RecipeFormStep[];
    selectedIngredients: RecipeFormIngredient[];
    selectedTypeId: number | null;
    cookingHours: string;
    cookingMinutes: string;
}

export const useRecipeFormValidators = (values: RecipeFormValues) => {
    const {
        titleError,
        stepsError,
        ingredientsError,
        typeError,
        cookingTimeError,
        attachForm,
        validateCreate: validateCreateValues,
        validateChange: validateChangeValues,
    } = useRecipeFormValidation();

    const {
        title,
        steps,
        selectedIngredients,
        selectedTypeId,
        cookingHours,
        cookingMinutes,
    } = values;

    const validateCreate = useCallback(
        (messages: RecipeFormCreateMessages) =>
            validateCreateValues(
                {
                    title,
                    steps,
                    selectedIngredients,
                    selectedTypeId,
                    cookingHours,
                    cookingMinutes,
                },
                messages,
            ),
        [
            title,
            steps,
            selectedIngredients,
            selectedTypeId,
            cookingHours,
            cookingMinutes,
            validateCreateValues,
        ],
    );

    const validateChange = useCallback(
        (messages: RecipeFormChangeMessages) =>
            validateChangeValues(
                { steps, cookingHours, cookingMinutes },
                messages,
            ),
        [steps, cookingHours, cookingMinutes, validateChangeValues],
    );

    return {
        titleError,
        stepsError,
        ingredientsError,
        typeError,
        cookingTimeError,
        attachForm,
        validateCreate,
        validateChange,
    };
};
