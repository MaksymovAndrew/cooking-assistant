import type React from "react";
import { useTranslation } from "react-i18next";

import type { FormPageKey } from "types/formPage";
import type { RecipeListItem } from "types/recipe";

import type { useMenuForm } from "hooks/useMenuForm";

import { PickerCard } from "components/forms/PickerCard";
import { RecipePicker } from "components/menu/RecipePicker";
import { SelectedRecipesList } from "components/menu/SelectedRecipesList";

import { recipeIdsOf } from "utils/menuFormRecipes";

interface MenuFormRecipesCardProps {
    form: ReturnType<typeof useMenuForm>;
    selectedRecipes: RecipeListItem[];
    keyPrefix: FormPageKey<"Menu">;
}

export const MenuFormRecipesCard: React.FC<MenuFormRecipesCardProps> = ({
    form,
    selectedRecipes,
    keyPrefix,
}) => {
    const { t } = useTranslation("menu");

    return (
        <PickerCard
            title={t(`${keyPrefix}.recipesLabel`)}
            countLabel={t("menuForm.recipesAdded", {
                count: selectedRecipes.length,
            })}
            picker={
                <RecipePicker
                    selectedIds={recipeIdsOf(selectedRecipes)}
                    label={t(`${keyPrefix}.recipesLabel`)}
                    onToggle={form.toggleRecipeSelection}
                />
            }
            selected={
                selectedRecipes.length > 0 && (
                    <SelectedRecipesList
                        recipes={selectedRecipes}
                        onRemove={form.removeRecipe}
                        onReorder={form.reorderSelectedRecipes}
                    />
                )
            }
            error={form.errors.recipesError}
            reorderHint={t("menuForm.reorderHint")}
        />
    );
};
