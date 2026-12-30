import type React from "react";
import { useTranslation } from "react-i18next";

import type { FormPageKey } from "types/formPage";
import type { Ingredient } from "types/ingredient";

import type { useRecipeForm } from "hooks/useRecipeForm";

import { PickerCard } from "components/forms/PickerCard";
import { IngredientPicker } from "components/recipes/IngredientPicker";
import { SelectedIngredientsList } from "components/recipes/SelectedIngredientsList";

interface RecipeFormIngredientsCardProps {
    form: ReturnType<typeof useRecipeForm>;
    allIngredients: Ingredient[];
    keyPrefix: FormPageKey<"Recipe">;
}

export const RecipeFormIngredientsCard: React.FC<
    RecipeFormIngredientsCardProps
> = ({ form, allIngredients, keyPrefix }) => {
    const { t } = useTranslation("recipes");

    return (
        <PickerCard
            title={t(`${keyPrefix}.ingredientsLabel`)}
            countLabel={t("recipeForm.itemsAdded", {
                count: form.selectedIngredients.length,
            })}
            hint={t("recipeForm.perPortionHint")}
            picker={
                <IngredientPicker
                    allIngredients={allIngredients}
                    selectedIds={form.selectedIngredients.map((i) => i.id)}
                    label={t(`${keyPrefix}.ingredientsLabel`)}
                    onToggle={form.toggleIngredientSelection}
                />
            }
            selected={
                form.selectedIngredients.length > 0 && (
                    <SelectedIngredientsList
                        ingredients={form.selectedIngredients}
                        onQuantityChange={form.updateIngredientQuantity}
                        onRemove={form.removeIngredient}
                        onReorder={form.reorderIngredients}
                    />
                )
            }
            error={form.ingredientsError}
            reorderHint={t("recipeForm.reorderHint")}
        />
    );
};
