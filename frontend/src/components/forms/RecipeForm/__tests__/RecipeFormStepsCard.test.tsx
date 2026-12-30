import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type React from "react";
import { useEffect } from "react";

import { MAX_RECIPE_STEPS, RECIPE_STEP_LENGTH } from "constants/recipeSteps";

import { useRecipeForm } from "hooks/useRecipeForm";

import { RecipeFormStepsCard } from "components/forms/RecipeForm/RecipeFormStepsCard";

import { toFormSteps } from "utils/recipeSteps";

import { renderWithRouter } from "test/router";

const ADD_STEP = "Add step";

const UNSAVED = "Unsaved";

const StepsForm: React.FC<{ texts: string[] }> = ({ texts }) => {
    const form = useRecipeForm();
    const { setInitialValues } = form;

    useEffect(() => {
        setInitialValues({
            title: "",
            description: "",
            steps: toFormSteps(texts),
            language: "en",
            cookingHours: "",
            cookingMinutes: "",
            selectedTypeId: null,
            selectedIngredients: [],
            caloriesOverride: "",
            photoKey: null,
        });
    }, [texts, setInitialValues]);

    return (
        <>
            <RecipeFormStepsCard form={form} id="recipe-steps" />
            {form.isDirty && <p>{UNSAVED}</p>}
        </>
    );
};

const renderSteps = (texts: string[]) =>
    renderWithRouter(<StepsForm texts={texts} />);

const stepTexts = () =>
    screen
        .getAllByRole<HTMLTextAreaElement>("textbox")
        .map((field) => field.value);

const addStep = () =>
    userEvent.click(screen.getByRole("button", { name: ADD_STEP }));

describe("RecipeFormStepsCard", () => {
    it("should start with one field that cannot be moved or removed", () => {
        renderSteps([]);

        expect(screen.getAllByRole("listitem")).toHaveLength(1);
        expect(screen.getAllByRole("button")).toEqual([
            screen.getByRole("button", { name: ADD_STEP }),
        ]);
    });

    it("should add a step and put the cursor into it", async () => {
        renderSteps(["Chop."]);

        await addStep();
        await userEvent.keyboard("Boil.");

        expect(stepTexts()).toEqual(["Chop.", "Boil."]);
        expect(screen.getByText(UNSAVED)).toBeInTheDocument();
    });

    it("should go to the last step instead of piling up blank ones", async () => {
        renderSteps(["Chop."]);

        await addStep();
        await userEvent.click(screen.getByLabelText("Step 1"));
        await addStep();

        expect(stepTexts()).toEqual(["Chop.", ""]);
        expect(screen.getByLabelText("Step 2")).toHaveFocus();
    });

    it("should move a step together with its text", async () => {
        renderSteps(["Chop.", "Boil.", "Serve."]);

        await userEvent.click(
            screen.getByRole("button", { name: "Move Step 3 up" }),
        );

        expect(stepTexts()).toEqual(["Chop.", "Serve.", "Boil."]);
    });

    it("should remove a step and take the cursor to its neighbour", async () => {
        renderSteps(["Chop.", "Boil.", "Serve."]);

        await userEvent.click(
            screen.getByRole("button", { name: "Remove Step 3" }),
        );

        expect(stepTexts()).toEqual(["Chop.", "Boil."]);
        expect(screen.getByLabelText("Step 2")).toHaveFocus();
    });

    it("should stop at the most steps a recipe holds and say so", () => {
        renderSteps(Array.from({ length: MAX_RECIPE_STEPS }, () => "Stir."));

        expect(screen.getByRole("button", { name: ADD_STEP })).toBeDisabled();
        expect(
            screen.getByText(`${MAX_RECIPE_STEPS} steps is the maximum.`),
        ).toBeInTheDocument();
    });

    it("should count the characters only close to the limit", () => {
        renderSteps(["Chop."]);

        expect(
            screen.queryByText(`/ ${RECIPE_STEP_LENGTH}`, { exact: false }),
        ).not.toBeInTheDocument();

        fireEvent.change(screen.getByLabelText("Step 1"), {
            target: { value: "a".repeat(RECIPE_STEP_LENGTH - 50) },
        });

        expect(
            screen.getByText(`950 / ${RECIPE_STEP_LENGTH}`),
        ).toBeInTheDocument();
    });
});
