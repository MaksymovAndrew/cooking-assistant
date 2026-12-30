import { PANTRY_TAB, type PantryTab } from "constants/pantryTabs";

import { useFilterSearchParams } from "./useFilterSearchParams";

const TAB_PARAM = "tab";

// kept in the address, so Back from a cooked recipe returns to the history
export const usePantryTab = () => {
    const { currentParams, setSearchParams } = useFilterSearchParams();
    const tab: PantryTab =
        currentParams.get(TAB_PARAM) === PANTRY_TAB.cooked
            ? PANTRY_TAB.cooked
            : PANTRY_TAB.products;

    const setTab = (next: PantryTab) => {
        const params = new URLSearchParams(currentParams);

        if (next === PANTRY_TAB.products) {
            params.delete(TAB_PARAM);
        } else {
            params.set(TAB_PARAM, next);
        }

        setSearchParams(params, { replace: true });
    };

    return { tab, setTab };
};
