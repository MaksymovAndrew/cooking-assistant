import type { PaginatedResult } from "types/pagination";
import type {
    CookingHistoryEntry,
    CookingHistoryItem,
    CookRecordRequest,
    CookSummary,
} from "types/pantryConsumption";

import { API_ROUTES } from "api/endpoints";

import { toCookingHistoryItem } from "utils/cookingHistory";

import { baseApi } from "./baseApi";
import { listTag } from "./cacheTags";
import { offsetPagedQuery } from "./infiniteQueryHelpers";

// cooking moves stock, the pantry recipe filter, menus' missing ingredients and maybe the calorie diary
const COOKING_INVALIDATES = [
    "Pantry",
    "CookingHistory",
    listTag("Recipe"),
    "Menu",
    "Calories",
] as const;

export const pantryConsumptionApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        getCookingHistory: build.infiniteQuery<
            PaginatedResult<CookingHistoryItem>,
            null,
            number
        >({
            ...offsetPagedQuery(API_ROUTES.userIngredients.cook),
            transformResponse: ({
                items,
                total,
            }: PaginatedResult<CookingHistoryEntry>) => ({
                items: items.map((entry) =>
                    toCookingHistoryItem(entry, Date.now()),
                ),
                total,
            }),
            providesTags: ["CookingHistory"],
        }),
        cookRecord: build.mutation<CookSummary, CookRecordRequest>({
            query: (data) => ({
                url: API_ROUTES.userIngredients.cook,
                method: "POST",
                data,
            }),
            invalidatesTags: COOKING_INVALIDATES,
        }),
        undoCooking: build.mutation<null, number>({
            query: (consumptionId) => ({
                url: API_ROUTES.userIngredients.undoCook(consumptionId),
                method: "POST",
            }),
            invalidatesTags: COOKING_INVALIDATES,
        }),
    }),
});

export const {
    useGetCookingHistoryInfiniteQuery,
    useCookRecordMutation,
    useUndoCookingMutation,
} = pantryConsumptionApi;
