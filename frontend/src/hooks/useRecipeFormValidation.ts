import { useCallback, useState } from "react";

import type {
    RecipeFormChangeMessages,
    RecipeFormCreateMessages,
} from "types/recipeForm";

import { useFocusFirstInvalid } from "hooks/useFocusFirstInvalid";

import type {
    RecipeFormErrors,
    RecipeFormValues,
} from "utils/recipeFormValidation";
import {
    cookingTimeError,
    hasRecipeFormErrors,
    recipeFormErrors,
    stepsError,
} from "utils/recipeFormValidation";

const NO_ERRORS: RecipeFormErrors = {
    titleError: null,
    stepsError: null,
    ingredientsError: null,
    typeError: null,
    cookingTimeError: null,
};

export const useRecipeFormValidation = () => {
    const [errors, setErrors] = useState<RecipeFormErrors>(NO_ERRORS);
    const { attachForm, focusFirstInvalid } = useFocusFirstInvalid();

    const validateCreate = useCallback(
        (values: RecipeFormValues, messages: RecipeFormCreateMessages) => {
            const next = recipeFormErrors(values, messages);

            setErrors(next);

            if (hasRecipeFormErrors(next)) {
                focusFirstInvalid();

                return false;
            }

            return true;
        },
        [focusFirstInvalid],
    );

    // an edit only re-checks the steps and the cooking time; the other fields keep what they showed
    const validateChange = useCallback(
        (
            values: Pick<
                RecipeFormValues,
                "steps" | "cookingHours" | "cookingMinutes"
            >,
            messages: RecipeFormChangeMessages,
        ) => {
            const next = {
                stepsError: stepsError(values.steps, messages),
                cookingTimeError: cookingTimeError(
                    values.cookingHours,
                    values.cookingMinutes,
                    messages,
                ),
            };

            setErrors((current) => ({ ...current, ...next }));

            if (Object.values(next).some((error) => error !== null)) {
                focusFirstInvalid();

                return false;
            }

            return true;
        },
        [focusFirstInvalid],
    );

    return { ...errors, attachForm, validateCreate, validateChange };
};
