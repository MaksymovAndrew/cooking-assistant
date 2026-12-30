import { act, renderHook } from "@testing-library/react";

import { useRecipeFormValidation } from "hooks/useRecipeFormValidation";

const MESSAGES = {
    errorTitle: "Title is required.",
    errorSteps: "Add at least one step.",
    errorIngredients: "Add at least one ingredient.",
    errorType: "Select a recipe type.",
    errorCookingTimeFormat: "Enter hours and minutes.",
    errorCookingTimeInvalid: "Cooking time is invalid.",
};

const CHANGE_MESSAGES = {
    errorSteps: "Add at least one step.",
    errorCookingTimeFormat: "Enter hours and minutes.",
    errorCookingTimeInvalid: "Cooking time is invalid.",
};

const VALID_CREATE = {
    title: "Borscht",
    steps: [{ id: 1, text: "Boil beets." }],
    selectedIngredients: [
        {
            id: 1,
            slug: "beet",
            name: "Beet",
            quantity: 1,
            unit_name: "kg",
            calories_per_unit: null,
        },
    ],
    selectedTypeId: 2,
    cookingHours: "1",
    cookingMinutes: "30",
};

describe("useRecipeFormValidation", () => {
    it("should flag every invalid field in one pass", () => {
        const { result } = renderHook(() => useRecipeFormValidation());

        act(() => {
            result.current.validateCreate(
                { ...VALID_CREATE, title: "", steps: [{ id: 1, text: "" }] },
                MESSAGES,
            );
        });

        expect(result.current.titleError).toBe(MESSAGES.errorTitle);
        expect(result.current.stepsError).toBe(MESSAGES.errorSteps);
    });

    it("should return true and clear all errors when all create fields are valid", () => {
        const { result } = renderHook(() => useRecipeFormValidation());

        let valid = false;

        act(() => {
            valid = result.current.validateCreate(VALID_CREATE, MESSAGES);
        });

        expect(valid).toBe(true);
        expect(result.current.titleError).toBeNull();
        expect(result.current.stepsError).toBeNull();
        expect(result.current.ingredientsError).toBeNull();
        expect(result.current.typeError).toBeNull();
        expect(result.current.cookingTimeError).toBeNull();
    });

    it("should validateChange: return false when cooking time is empty", () => {
        const { result } = renderHook(() => useRecipeFormValidation());

        let valid = true;

        act(() => {
            valid = result.current.validateChange(
                { ...VALID_CREATE, cookingHours: "", cookingMinutes: "" },
                CHANGE_MESSAGES,
            );
        });

        expect(valid).toBe(false);
        expect(result.current.cookingTimeError).toBe(
            CHANGE_MESSAGES.errorCookingTimeFormat,
        );
    });

    it("should validateChange: return false when every step is blank", () => {
        const { result } = renderHook(() => useRecipeFormValidation());

        let valid = true;

        act(() => {
            valid = result.current.validateChange(
                { ...VALID_CREATE, steps: [{ id: 1, text: " " }] },
                CHANGE_MESSAGES,
            );
        });

        expect(valid).toBe(false);
        expect(result.current.stepsError).toBe(CHANGE_MESSAGES.errorSteps);
        expect(result.current.cookingTimeError).toBeNull();
    });

    it("should validateChange: return true for a valid cooking time", () => {
        const { result } = renderHook(() => useRecipeFormValidation());

        let valid = false;

        act(() => {
            valid = result.current.validateChange(
                { ...VALID_CREATE, cookingHours: "0", cookingMinutes: "45" },
                CHANGE_MESSAGES,
            );
        });

        expect(valid).toBe(true);
        expect(result.current.cookingTimeError).toBeNull();
    });

    it("should validateChange: keep the other fields' errors and re-check only the steps and the cooking time", () => {
        const { result } = renderHook(() => useRecipeFormValidation());

        act(() => {
            result.current.validateCreate(
                { ...VALID_CREATE, title: "", cookingHours: "" },
                MESSAGES,
            );
        });

        let valid = false;

        act(() => {
            valid = result.current.validateChange(
                { ...VALID_CREATE, cookingHours: "0", cookingMinutes: "30" },
                CHANGE_MESSAGES,
            );
        });

        expect(valid).toBe(true);
        expect(result.current.titleError).toBe(MESSAGES.errorTitle);
        expect(result.current.cookingTimeError).toBeNull();
    });
});
