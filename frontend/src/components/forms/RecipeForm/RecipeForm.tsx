import type React from "react";
import { useTranslation } from "react-i18next";

import { ROUTES } from "constants/routes";
import type { FormPageKey } from "types/formPage";
import type { Ingredient } from "types/ingredient";
import type { RecipeTypeSummary } from "types/recipeType";

import type { useRecipeForm } from "hooks/useRecipeForm";

import { RecordForm } from "components/forms/RecordForm";

import { formatRecipeDuration } from "utils/cookingTimeUtils";

import { RecipeFormFields } from "./RecipeFormFields";
import { RecipeFormIngredientsCard } from "./RecipeFormIngredientsCard";

interface RecipeFormProps {
    form: ReturnType<typeof useRecipeForm>;
    allIngredients: Ingredient[];
    allTypes: RecipeTypeSummary[];
    keyPrefix: FormPageKey<"Recipe">;
    idPrefix: string;
    submitLabel: string;
    onSubmit: () => void;
}

const MINUTES_PER_HOUR = 60;

export const RecipeForm: React.FC<RecipeFormProps> = ({
    form,
    allIngredients,
    allTypes,
    keyPrefix,
    idPrefix,
    submitLabel,
    onSubmit,
}) => {
    const { t } = useTranslation("recipes");

    const totalMinutes =
        (Number(form.cookingHours) || 0) * MINUTES_PER_HOUR +
        (Number(form.cookingMinutes) || 0);
    const summaryDuration = formatRecipeDuration(t, totalMinutes);

    return (
        <RecordForm
            form={form}
            fields={
                <RecipeFormFields
                    form={form}
                    allTypes={allTypes}
                    keyPrefix={keyPrefix}
                    idPrefix={idPrefix}
                />
            }
            picker={
                <RecipeFormIngredientsCard
                    form={form}
                    allIngredients={allIngredients}
                    keyPrefix={keyPrefix}
                />
            }
            summary={t("recipeForm.summary", {
                count: form.selectedIngredients.length,
                duration: summaryDuration,
            })}
            cancelHref={ROUTES.allRecipes}
            cancelLabel={t("recipeForm.cancel")}
            submitLabel={submitLabel}
            onSubmit={onSubmit}
            discardCopy={{
                title: t("recipeForm.discardTitle"),
                message: t("recipeForm.discardMessage"),
                confirmLabel: t("recipeForm.discardConfirm"),
                cancelLabel: t("recipeForm.discardCancel"),
            }}
        />
    );
};
