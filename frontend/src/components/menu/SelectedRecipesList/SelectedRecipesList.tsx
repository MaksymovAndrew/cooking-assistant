import type React from "react";
import { useTranslation } from "react-i18next";

import type { RecipeListItem } from "types/recipe";

import { useDragReorder } from "hooks/useDragReorder";

import { ReorderableRow } from "components/ui/ReorderableRow";

import { recipeTypeLabel } from "utils/referenceLabels";

import styles from "./SelectedRecipesList.module.scss";

interface SelectedRecipesListProps {
    recipes: RecipeListItem[];
    onRemove: (id: number) => void;
    onReorder: (fromId: number, toId: number) => void;
}

export const SelectedRecipesList: React.FC<SelectedRecipesListProps> = ({
    recipes,
    onRemove,
    onReorder,
}) => {
    const { t } = useTranslation();
    const { dragProps, move } = useDragReorder(
        recipes.map((recipe) => recipe.id),
        onReorder,
    );

    return (
        <div className={styles["selected-recipes-list"]}>
            {recipes.map((recipe, index) => (
                <ReorderableRow
                    key={recipe.id}
                    name={recipe.title}
                    dragProps={dragProps(recipe.id)}
                    isFirst={index === 0}
                    isLast={index === recipes.length - 1}
                    onMove={(direction) => {
                        move(recipe.id, direction);
                    }}
                    onRemove={() => {
                        onRemove(recipe.id);
                    }}
                >
                    <span className={styles["selected-recipes-list__type"]}>
                        {recipeTypeLabel(t, recipe.type_name)}
                    </span>
                </ReorderableRow>
            ))}
        </div>
    );
};
