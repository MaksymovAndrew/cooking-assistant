import type { TFunction } from "i18next";

import type { ActiveFilterEntry } from "hooks/useListFilters";

import type { ActiveFilterChip } from "components/ui/ActiveFilterChips";

// a filter without a chipLabel narrows the list but shows no chip
export const activeFilterChips = <TParams>(
    activeFilters: ActiveFilterEntry<TParams>[],
    t: TFunction,
): ActiveFilterChip[] =>
    activeFilters.flatMap(({ def, value, remove }) =>
        def.chipLabel
            ? [
                  {
                      key: def.key,
                      label: def.chipLabel(value, t),
                      onRemove: remove,
                  },
              ]
            : [],
    );
