import type React from "react";
import { useTranslation } from "react-i18next";

import type { MenuListParams } from "types/menu";

import type { ActiveFilterEntry } from "hooks/useListFilters";

import { ActiveFilterChips } from "components/ui/ActiveFilterChips";

import { activeFilterChips } from "utils/filters/activeFilterChips";

interface MenuActiveFiltersProps {
    total: number;
    activeFilters: ActiveFilterEntry<MenuListParams>[];
    hasActiveFilters: boolean;
    resetFilters: () => void;
}

export const MenuActiveFilters: React.FC<MenuActiveFiltersProps> = ({
    total,
    activeFilters,
    hasActiveFilters,
    resetFilters,
}) => {
    const { t } = useTranslation("menu");

    return (
        <ActiveFilterChips
            countLabel={t("categoryFilter.menuCount", { count: total })}
            chips={activeFilterChips(activeFilters, t)}
            hasActiveFilters={hasActiveFilters}
            onClearAll={resetFilters}
            clearAllLabel={t("categoryFilter.reset")}
            removeLabel={t("categoryFilter.removeFilter")}
        />
    );
};
