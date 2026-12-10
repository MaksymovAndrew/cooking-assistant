import { Plus } from "lucide-react";
import type React from "react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import type { MenuDetailRecipe } from "types/menu";

import { UtensilsMarkSimple } from "components/icons";
import { MenuRecipeCard } from "components/menu/MenuRecipeCard";
import { EmptyState } from "components/ui/EmptyState";
import { LinkButton } from "components/ui/LinkButton";
import { SearchField } from "components/ui/SearchField";

import styles from "./MenuRecipesPanel.module.scss";

interface MenuRecipesPanelProps {
    recipes: MenuDetailRecipe[];
    isOwner: boolean;
    addRecipesTo: string;
}

const ICON_SIZE = 16;

export const MenuRecipesPanel: React.FC<MenuRecipesPanelProps> = ({
    recipes,
    isOwner,
    addRecipesTo,
}) => {
    const { t } = useTranslation("menu");
    const [query, setQuery] = useState("");
    const trimmedQuery = query.trim().toLowerCase();

    const visibleRecipes = useMemo(
        () =>
            trimmedQuery
                ? recipes.filter((recipe) =>
                      recipe.title.toLowerCase().includes(trimmedQuery),
                  )
                : recipes,
        [recipes, trimmedQuery],
    );

    // a menu is created with at least one recipe, so an empty one lost them to their authors
    if (recipes.length === 0) {
        return (
            <EmptyState
                icon={UtensilsMarkSimple}
                title={t("menuDetailsPage.recipesRemoved")}
                description={
                    isOwner
                        ? t("menuDetailsPage.recipesRemovedOwnerHint")
                        : t("menuDetailsPage.recipesRemovedVisitorHint")
                }
                action={
                    isOwner && (
                        <LinkButton href={addRecipesTo} size="lg">
                            <Plus size={ICON_SIZE} aria-hidden="true" />
                            {t("menuDetailsPage.addRecipes")}
                        </LinkButton>
                    )
                }
            />
        );
    }

    return (
        <div className={styles["menu-recipes-panel"]}>
            <div className={styles["menu-recipes-panel__header"]}>
                <span className={styles["menu-recipes-panel__heading"]}>
                    {t("menuDetailsPage.recipes")}{" "}
                    <span className={styles["menu-recipes-panel__count"]}>
                        {recipes.length}
                    </span>
                </span>
                <SearchField
                    value={query}
                    onChange={setQuery}
                    placeholder={t("menuDetailsPage.searchPlaceholder")}
                    className={styles["menu-recipes-panel__search"]}
                />
            </div>
            {visibleRecipes.length === 0 ? (
                <p className={styles["menu-recipes-panel__no-results"]}>
                    {t("menuDetailsPage.noSearchResults")}
                </p>
            ) : (
                <div className={styles["menu-recipes-panel__grid"]}>
                    {visibleRecipes.map((recipe) => (
                        <MenuRecipeCard
                            key={recipe.recipe_id}
                            recipe={{
                                id: recipe.recipe_id,
                                title: recipe.title,
                                language: recipe.language,
                                type_name: recipe.type_name,
                                cooking_time: recipe.cooking_time,
                                calories_per_portion:
                                    recipe.calories_per_portion,
                                photo_key: recipe.photo_key,
                                ratingAverage: recipe.ratingAverage,
                                ratingCount: recipe.ratingCount,
                            }}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};
