import { PAGE_SIZE } from "constants/pagination";
import type { CookSummary } from "types/pantryConsumption";

import { API_ROUTES } from "api/endpoints";

import { pantryConsumptionApi } from "redux/services/pantryConsumptionApi";
import { recipesApi } from "redux/services/recipesApi";
import { userIngredientsApi } from "redux/services/userIngredientsApi";

import { mockedDelete, mockedGet, mockedPost } from "test/apiClientMock";
import { makeTestStore } from "test/store";

jest.mock("api/client");

const SUMMARY: CookSummary = {
    consumptionId: 42,
    deducted: [],
    skipped: [],
    calorieIntake: null,
};

describe("pantryConsumptionApi", () => {
    it("should refetch the pantry after cooking and after undoing it", async () => {
        mockedGet.mockResolvedValue({ data: [] });
        mockedPost.mockResolvedValue({ data: SUMMARY });
        const store = makeTestStore();
        const fetchPantry = () =>
            store.dispatch(
                userIngredientsApi.endpoints.getUserIngredients.initiate(null),
            );

        await fetchPantry();
        const afterFirstFetch = mockedGet.mock.calls.length;

        await store.dispatch(
            pantryConsumptionApi.endpoints.cookRecord.initiate({
                recipe_id: 5,
                portions: 1,
                log_calories: false,
            }),
        );
        await fetchPantry();
        const afterCooking = mockedGet.mock.calls.length;

        await store.dispatch(
            pantryConsumptionApi.endpoints.undoCooking.initiate(42),
        );
        await fetchPantry();

        expect(afterCooking).toBeGreaterThan(afterFirstFetch);
        expect(mockedGet.mock.calls.length).toBeGreaterThan(afterCooking);
    });

    it("should refetch the cooking history after a recipe is deleted, since its rows lose their link", async () => {
        mockedGet.mockResolvedValue({ data: { items: [], total: 0 } });
        mockedDelete.mockResolvedValue({ data: null });
        const store = makeTestStore();
        const history = store.dispatch(
            pantryConsumptionApi.endpoints.getCookingHistory.initiate(null),
        );

        await history;
        mockedGet.mockClear();

        await store.dispatch(recipesApi.endpoints.deleteRecipe.initiate("5"));
        await store.dispatch(
            pantryConsumptionApi.endpoints.getCookingHistory.initiate(null),
        );

        expect(mockedGet).toHaveBeenCalledWith(
            API_ROUTES.userIngredients.cook,
            { params: { limit: PAGE_SIZE, offset: 0 } },
        );
        history.unsubscribe();
    });
});
