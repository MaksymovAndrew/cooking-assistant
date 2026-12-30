import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import {
    flattenPages,
    getPaginatedTotal,
} from "redux/services/infiniteQueryHelpers";
import { useGetCookingHistoryInfiniteQuery } from "redux/services/pantryConsumptionApi";

import { groupCookingsByDay } from "utils/cookingHistory";
import { getQueryErrorMessage } from "utils/queryError";
import { hasFailedWithoutData } from "utils/queryStatus";

export const useCookingHistory = () => {
    const { t } = useTranslation();
    const query = useGetCookingHistoryInfiniteQuery(null);
    const items = useMemo(() => flattenPages(query.data), [query.data]);
    const days = useMemo(() => groupCookingsByDay(items), [items]);
    const isError = hasFailedWithoutData(query);

    return {
        days,
        isLoading: query.isLoading,
        isError,
        retry: () => {
            void query.refetch();
        },
        paging: {
            total: getPaginatedTotal(query.data),
            loadedCount: items.length,
            hasNextPage: query.hasNextPage,
            isFetchingNextPage: query.isFetchingNextPage,
            fetchNextPage: () => {
                void query.fetchNextPage();
            },
            loadMoreError:
                query.isError && !isError
                    ? getQueryErrorMessage(t, query.error)
                    : null,
        },
    };
};
