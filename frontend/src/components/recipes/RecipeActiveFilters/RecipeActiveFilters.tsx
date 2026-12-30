import type React from "react";
import { useTranslation } from "react-i18next";

import type { RecipeFilterParams } from "types/recipe";

import type { ActiveFilterEntry } from "hooks/useListFilters";

import { ActiveFilterChips } from "components/ui/ActiveFilterChips";

import { activeFilterChips } from "utils/filters/activeFilterChips";

interface RecipeActiveFiltersProps {
    total: number;
    activeFilters: ActiveFilterEntry<RecipeFilterParams>[];
    hasActiveFilters: boolean;
    resetFilters: () => void;
}

export const RecipeActiveFilters: React.FC<RecipeActiveFiltersProps> = ({
    total,
    activeFilters,
    hasActiveFilters,
    resetFilters,
}) => {
    const { t } = useTranslation("recipes");

    return (
        <ActiveFilterChips
            countLabel={t("filterPanel.recipeCount", { count: total })}
            chips={activeFilterChips(activeFilters, t)}
            hasActiveFilters={hasActiveFilters}
            onClearAll={resetFilters}
            clearAllLabel={t("filterPanel.clearAll")}
            removeLabel={t("filterPanel.removeFilter")}
        />
    );
};
