import { useCallback, useState } from "react";

import type { Locale } from "constants/locales";
import type { RecipeFormInitialValues } from "types/recipeForm";

import { useDirtyRef } from "hooks/useDirtyRef";
import { useLocale } from "hooks/useLocale";
import { useRecipeFormValidators } from "hooks/useRecipeFormValidators";
import { useRecipeSteps } from "hooks/useRecipeSteps";
import { useRecordPhotoDraft } from "hooks/useRecordPhotoDraft";
import { useSelectedIngredients } from "hooks/useSelectedIngredients";

import { differsFromSnapshot } from "utils/formSnapshot";
import { toFormSteps } from "utils/recipeSteps";

const BLANK_SNAPSHOT: Omit<RecipeFormInitialValues, "language"> = {
    title: "",
    description: "",
    steps: toFormSteps([]),
    cookingHours: "",
    cookingMinutes: "",
    selectedTypeId: null,
    selectedIngredients: [],
    caloriesOverride: "",
    photoKey: null,
};

export const useRecipeForm = () => {
    const locale = useLocale();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [language, setLanguage] = useState<Locale>(locale);
    const [cookingHours, setCookingHours] = useState("");
    const [cookingMinutes, setCookingMinutes] = useState("");
    const [selectedTypeId, setSelectedTypeId] = useState<number | null>(null);
    const [caloriesOverride, setCaloriesOverride] = useState("");
    const [initialSnapshot, setInitialSnapshot] =
        useState<RecipeFormInitialValues>({
            ...BLANK_SNAPSHOT,
            language: locale,
        });
    const photo = useRecordPhotoDraft("recipe");
    const { reset: resetPhoto } = photo;
    const { setSteps, ...stepsState } = useRecipeSteps();
    const { steps } = stepsState;

    const { setSelectedIngredients, ...ingredients } = useSelectedIngredients();
    const { selectedIngredients } = ingredients;

    const validation = useRecipeFormValidators({
        title,
        steps,
        selectedIngredients,
        selectedTypeId,
        cookingHours,
        cookingMinutes,
    });

    const setInitialValues = useCallback(
        (values: RecipeFormInitialValues) => {
            setTitle(values.title);
            setDescription(values.description);
            setSteps(values.steps);
            setLanguage(values.language);
            setCookingHours(values.cookingHours);
            setCookingMinutes(values.cookingMinutes);
            setSelectedTypeId(values.selectedTypeId);
            setSelectedIngredients(values.selectedIngredients);
            setCaloriesOverride(values.caloriesOverride);
            resetPhoto(values.photoKey);
            setInitialSnapshot(values);
        },
        [setSelectedIngredients, setSteps, resetPhoto],
    );

    // the photo keeps its own dirty state: a picked file is not a value that serializes
    const current: RecipeFormInitialValues = {
        title,
        description,
        steps,
        language,
        cookingHours,
        cookingMinutes,
        selectedTypeId,
        selectedIngredients,
        caloriesOverride,
        photoKey: initialSnapshot.photoKey,
    };
    const isDirty =
        photo.isDirty || differsFromSnapshot(current, initialSnapshot);

    const { isDirtyRef, markClean } = useDirtyRef(isDirty);

    return {
        title,
        setTitle,
        description,
        setDescription,
        language,
        setLanguage,
        cookingHours,
        setCookingHours,
        cookingMinutes,
        setCookingMinutes,
        selectedTypeId,
        setSelectedTypeId,
        caloriesOverride,
        setCaloriesOverride,
        photo,
        ...stepsState,
        ...ingredients,
        ...validation,
        setInitialValues,
        isDirty,
        isDirtyRef,
        markClean,
    };
};
