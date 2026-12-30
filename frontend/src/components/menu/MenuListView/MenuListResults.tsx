import type React from "react";

import type { Menu } from "types/menu";

import { MenuCard } from "components/menu/MenuCard";
import type { ListPaging } from "components/ui/ListResults";
import { ListResults } from "components/ui/ListResults";

import { MenuListEmptyState } from "./MenuListEmptyState";

export interface MenuListResultsProps extends ListPaging {
    menus: Menu[];
    noMenus: boolean;
    emptyTitle: string;
    emptyDescription: string;
    hasActiveFilters: boolean;
    mine?: boolean;
}

interface Props extends MenuListResultsProps {
    total: number;
    searchQuery: string | null;
    clearFilters: () => void;
}

export const MenuListResults: React.FC<Props> = ({
    menus,
    noMenus,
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
        isEmpty={noMenus}
        emptyState={
            <MenuListEmptyState
                hasActiveFilters={hasActiveFilters}
                emptyTitle={emptyTitle}
                emptyDescription={emptyDescription}
                searchQuery={searchQuery}
                clearFilters={clearFilters}
            />
        }
    >
        {menus.map((menu) => (
            <MenuCard
                key={menu.id}
                menu={menu}
                mine={mine || Boolean(menu.isOwner)}
            />
        ))}
    </ListResults>
);
