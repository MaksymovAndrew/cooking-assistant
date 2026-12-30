import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import type { CookSummary } from "types/pantryConsumption";
import type { RecipeDetails } from "types/recipe";

import { API_ROUTES } from "api/endpoints";

import { ModalRoot } from "components/modals";

import { CookModeView } from "app/[locale]/(public)/recipe/[id]/cook/CookModeView";
import { mockedPost, mockGetByUrl } from "test/apiClientMock";
import { TEST_AUTHOR, TEST_UNRATED } from "test/constants";
import { mockNavigate, renderWithProviders } from "test/router";

jest.mock("api/client");

const RECIPE_PATH = "/recipe/7";
const STEP_ONE = "Нарезать.";
const STEP_TWO = "Обжарить.";
const STEP_THREE = "Сварить.";
const COOKED_BUTTON = { name: "Cooked it" };
const NEXT_BUTTON = { name: "Next" };
const BACK_BUTTON = { name: "Back" };

const RECIPE: RecipeDetails = {
    id: 7,
    title: "Борщ",
    language: "ru",
    description: null,
    steps: [STEP_ONE, STEP_TWO, STEP_THREE],
    ingredients: [
        {
            id: 1,
            slug: "beetroot",
            name: "Beetroot",
            category: "vegetables",
            unit_name: "g",
            quantity_recipe_ingredients: 150,
            allergens: [],
            calories_per_unit: null,
        },
    ],
    type_id: 2,
    type_name: "Soup",
    cooking_time: 60,
    creation_date: "2024-01-01",
    isOwner: false,
    photo_key: null,
    ...TEST_UNRATED,
    author: TEST_AUTHOR,
    isFavourite: false,
    containsAvoided: false,
    tags: [],
    calories_per_portion: null,
    calories_override: null,
};
const GUEST_RECIPE: RecipeDetails = {
    ...RECIPE,
    isFavourite: null,
    containsAvoided: null,
    tags: null,
};
const SUMMARY: CookSummary = {
    consumptionId: 42,
    deducted: [],
    skipped: [],
    calorieIntake: null,
};

const renderCookMode = (query = "", recipe = RECIPE) => {
    mockGetByUrl({ [API_ROUTES.userIngredients.list]: [] });

    return renderWithProviders(
        <>
            <CookModeView recipe={recipe} />
            <ModalRoot />
        </>,
        { initialEntries: [`${RECIPE_PATH}/cook${query}`] },
    );
};

const press = (button: { name: string }) =>
    userEvent.click(screen.getByRole("button", button));

describe("CookModeView", () => {
    it("should walk through the steps one at a time and keep the current one in the address", async () => {
        renderCookMode("?portions=2");

        expect(screen.getByText(STEP_ONE)).toHaveAttribute("lang", "ru");
        expect(screen.getByRole("button", BACK_BUTTON)).toBeDisabled();

        await press(NEXT_BUTTON);

        expect(screen.getByText("Step 2 of 3")).toBeInTheDocument();
        expect(screen.getByText(STEP_TWO)).toBeInTheDocument();
        expect(screen.queryByText(STEP_ONE)).not.toBeInTheDocument();
        expect(window.location.search).toBe("?portions=2&step=2");

        await press(BACK_BUTTON);

        expect(screen.getByText(STEP_ONE)).toBeInTheDocument();
    });

    it("should follow the arrow keys and stop at both ends", async () => {
        renderCookMode("?step=2");

        await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");

        expect(screen.getByText(STEP_THREE)).toBeInTheDocument();
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

        await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}");

        expect(screen.getByText(STEP_ONE)).toBeInTheDocument();
    });

    it("should leave Alt with an arrow to the browser", async () => {
        renderCookMode("?step=2");

        await userEvent.keyboard("{Alt>}{ArrowLeft}{/Alt}");

        expect(screen.getByText(STEP_TWO)).toBeInTheDocument();
    });

    it("should open at the nearest valid step and portions for a hand-typed address", () => {
        renderCookMode("?step=99&portions=soup");

        expect(screen.getByText(STEP_THREE)).toBeInTheDocument();
        expect(screen.getByText("1 portion")).toBeInTheDocument();
    });

    it("should show the ingredients for the chosen portions and hold the step meanwhile", async () => {
        renderCookMode("?portions=3");
        await press({ name: "Ingredients" });

        const sheet = await screen.findByRole("dialog", {
            name: "Ingredients",
        });

        expect(within(sheet).getByText("450 g")).toBeInTheDocument();

        await userEvent.keyboard("{ArrowRight}");

        expect(screen.getByText(STEP_ONE)).toBeInTheDocument();
    });

    it("should take nothing from the pantry until the cooking is confirmed, then return to the recipe", async () => {
        mockedPost.mockResolvedValue({ data: SUMMARY });
        renderCookMode("?portions=2&step=3");
        await press(COOKED_BUTTON);

        const dialog = await screen.findByRole("dialog");

        expect(mockedPost).not.toHaveBeenCalled();
        expect(mockNavigate).not.toHaveBeenCalled();

        await userEvent.click(
            within(dialog).getByRole("button", COOKED_BUTTON),
        );

        expect(mockedPost).toHaveBeenCalledWith(
            API_ROUTES.userIngredients.cook,
            expect.objectContaining({ recipe_id: 7, portions: 2 }),
        );
        expect(mockNavigate).toHaveBeenCalledWith(RECIPE_PATH);
    });

    it("should stay on the last step when the cooking could not be saved", async () => {
        mockedPost.mockRejectedValue(new Error("offline"));
        renderCookMode("?step=3");
        await press(COOKED_BUTTON);

        const dialog = await screen.findByRole("dialog");

        await userEvent.click(
            within(dialog).getByRole("button", COOKED_BUTTON),
        );

        expect(mockNavigate).not.toHaveBeenCalled();
    });

    it("should lead a guest back to the recipe instead of offering the pantry", async () => {
        renderCookMode("?step=3", GUEST_RECIPE);

        expect(
            screen.queryByRole("button", COOKED_BUTTON),
        ).not.toBeInTheDocument();

        await press({ name: "Finish" });

        expect(mockNavigate).toHaveBeenCalledWith(RECIPE_PATH);
    });
});
