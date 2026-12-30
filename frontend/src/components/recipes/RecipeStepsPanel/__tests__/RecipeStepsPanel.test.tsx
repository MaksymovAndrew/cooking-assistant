import { screen, within } from "@testing-library/react";

import type { RecipeDetails } from "types/recipe";

import { RecipeStepsPanel } from "components/recipes/RecipeStepsPanel";

import { TEST_AUTHOR, TEST_UNRATED } from "test/constants";
import { renderWithRouter } from "test/router";

const RECIPE: RecipeDetails = {
    id: 1,
    title: "Borscht",
    description: "Бабушкин рецепт.",
    steps: ["Нарезать.", "Сварить."],
    language: "ru",
    ingredients: [],
    type_id: null,
    type_name: null,
    cooking_time: null,
    creation_date: "2024-01-01",
    isOwner: false,
    isFavourite: null,
    containsAvoided: null,
    tags: null,
    calories_per_portion: null,
    calories_override: null,
    photo_key: null,
    ...TEST_UNRATED,
    author: TEST_AUTHOR,
};

const COOK_LINK = { name: "Cook step by step" };

describe("RecipeStepsPanel", () => {
    it("should lead to the step-by-step view with the portions chosen on the page", () => {
        renderWithRouter(<RecipeStepsPanel recipe={RECIPE} portionCount={3} />);

        expect(screen.getByRole("link", COOK_LINK)).toHaveAttribute(
            "href",
            "/recipe/1/cook?portions=3",
        );
    });

    it("should not offer a step-by-step view of a single step", () => {
        renderWithRouter(
            <RecipeStepsPanel
                recipe={{ ...RECIPE, steps: ["Сварить."] }}
                portionCount={1}
            />,
        );

        expect(screen.queryByRole("link", COOK_LINK)).not.toBeInTheDocument();
    });

    it("should list the steps in order, marked with the recipe's own language", () => {
        renderWithRouter(<RecipeStepsPanel recipe={RECIPE} portionCount={1} />);

        const list = screen.getByRole("list");

        expect(list).toHaveAttribute("lang", "ru");
        expect(
            within(list)
                .getAllByRole("listitem")
                .map((item) => item.textContent),
        ).toEqual(["1Нарезать.", "2Сварить."]);
        expect(screen.getByText("Бабушкин рецепт.")).toHaveAttribute(
            "lang",
            "ru",
        );
    });
});
