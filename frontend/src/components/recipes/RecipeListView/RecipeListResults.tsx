import type React from "react";

import type { RecipeSearchResultItem } from "types/recipe";

import { RecipeCard } from "components/cards/RecipeCard";
import type { ListPaging } from "components/ui/ListResults";
import { ListResults } from "components/ui/ListResults";

import { exceedsCalorieBudget } from "utils/calories";

import { RecipeListEmptyState } from "./RecipeListEmptyState";

export interface RecipeListResultsProps extends ListPaging {
    recipes: RecipeSearchResultItem[];
    calorieGoal: number | null;
    calorieRemaining: number | null;
    noRecipes: boolean;
    isPantryEmpty: boolean;
    emptyTitle: string;
    emptyDescription: string;
    hasActiveFilters: boolean;
    mine?: boolean;
}

interface Props extends RecipeListResultsProps {
    total: number;
    searchQuery: string | null;
    clearFilters: () => void;
}

export const RecipeListResults: React.FC<Props> = ({
    recipes,
    calorieGoal,
    calorieRemaining,
    noRecipes,
    isPantryEmpty,
    emptyTitle,
    emptyDescription,
    hasActiveFilters,
    mine = false,
    searchQuery,
    clearFilters,
    ...paging
}) => (
    <ListResults
        {...paging}
        isEmpty={noRecipes}
        emptyState={
            <RecipeListEmptyState
                hasActiveFilters={hasActiveFilters}
                isPantryEmpty={isPantryEmpty}
                emptyTitle={emptyTitle}
                emptyDescription={emptyDescription}
                searchQuery={searchQuery}
                clearFilters={clearFilters}
            />
        }
    >
        {recipes.map((recipe) => (
            <RecipeCard
                key={recipe.id}
                recipe={recipe}
                mine={mine || recipe.isOwner}
                exceedsBudget={exceedsCalorieBudget(
                    recipe.calories_per_portion,
                    calorieGoal,
                    calorieRemaining,
                )}
            />
        ))}
    </ListResults>
);
