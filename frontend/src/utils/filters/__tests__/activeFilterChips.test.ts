import i18next from "i18next";

import type { MenuListParams } from "types/menu";

import type { ActiveFilterEntry } from "hooks/useListFilters";

import { activeFilterChips } from "utils/filters/activeFilterChips";
import { MENU_FILTER_DEFS } from "utils/filters/menuFilterDefs";

const t = i18next.getFixedT(null, "menu");
const [SEARCH_DEF] = MENU_FILTER_DEFS;

const makeEntry = (
    def: ActiveFilterEntry<MenuListParams>["def"],
): ActiveFilterEntry<MenuListParams> => ({
    def,
    value: "soup",
    remove: jest.fn(),
});

describe("activeFilterChips", () => {
    it("should turn an active filter into a chip that removes it", () => {
        const entry = makeEntry(SEARCH_DEF);

        expect(activeFilterChips([entry], t)).toEqual([
            { key: SEARCH_DEF.key, label: "“soup”", onRemove: entry.remove },
        ]);
    });

    it("should show no chip for a filter without a chip label", () => {
        const unlabelled = { ...SEARCH_DEF, chipLabel: undefined };

        expect(activeFilterChips([makeEntry(unlabelled)], t)).toEqual([]);
    });
});
