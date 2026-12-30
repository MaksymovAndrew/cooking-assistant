import type React from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ROUTES } from "constants/routes";
import type { MenuListParams } from "types/menu";

import type { ActiveFilterEntry } from "hooks/useListFilters";

import { ListPage } from "components/layout/ListPage";
import { MenuActiveFilters } from "components/menu/MenuActiveFilters";
import type { MenuFilterPanelProps } from "components/menu/MenuFilterPanel";
import { MenuFilterPanel } from "components/menu/MenuFilterPanel";

import type { MenuListResultsProps } from "./MenuListResults";
import { MenuListResults } from "./MenuListResults";

interface MenuListViewProps extends MenuFilterPanelProps, MenuListResultsProps {
    resetFilters: () => void;
    heading: string;
    subtitle: string;
    activeFilters: ActiveFilterEntry<MenuListParams>[];
}

export const MenuListView: React.FC<MenuListViewProps> = ({
    filters,
    setValue,
    setValues,
    resetFilters,
    activeCount,
    categories,
    heading,
    subtitle,
    hasActiveFilters,
    activeFilters,
    searchPlaceholder,
    total,
    ...results
}) => {
    const { t } = useTranslation();
    // remount SearchField on reset, or a pending debounce re-applies the search just cleared
    const [searchResetKey, setSearchResetKey] = useState(0);

    const handleResetFilters = () => {
        resetFilters();
        setSearchResetKey((key) => key + 1);
    };

    return (
        <ListPage
            heading={heading}
            subtitle={subtitle}
            createHref={ROUTES.addMenu}
            createLabel={t("menu:menuListView.newMenu")}
        >
            <MenuFilterPanel
                filters={filters}
                setValue={setValue}
                setValues={setValues}
                activeCount={activeCount}
                categories={categories}
                searchPlaceholder={searchPlaceholder}
                total={total}
                searchResetKey={searchResetKey}
            />
            <MenuActiveFilters
                total={total}
                activeFilters={activeFilters}
                hasActiveFilters={hasActiveFilters}
                resetFilters={handleResetFilters}
            />
            <MenuListResults
                {...results}
                hasActiveFilters={hasActiveFilters}
                total={total}
                searchQuery={filters.search || null}
                clearFilters={handleResetFilters}
            />
        </ListPage>
    );
};
