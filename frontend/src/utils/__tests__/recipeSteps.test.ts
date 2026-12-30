import {
    blankStep,
    filledStepTexts,
    neighbourStepId,
    toFormSteps,
} from "utils/recipeSteps";

const STEPS = [
    { id: 4, text: "Chop." },
    { id: 2, text: "Boil." },
    { id: 7, text: "Serve." },
];

describe("recipe steps", () => {
    it("should give a new step an id no other step has", () => {
        expect(blankStep(STEPS)).toEqual({ id: 8, text: "" });
        expect(blankStep()).toEqual({ id: 1, text: "" });
    });

    it("should keep the order of a recipe's steps", () => {
        expect(toFormSteps(["Chop.", "Boil."])).toEqual([
            { id: 1, text: "Chop." },
            { id: 2, text: "Boil." },
        ]);
    });

    it("should give a recipe without steps one blank field", () => {
        expect(toFormSteps([])).toEqual([{ id: 1, text: "" }]);
    });

    it("should leave blank steps out of a save", () => {
        expect(filledStepTexts([...STEPS, { id: 8, text: "  \n" }])).toEqual([
            "Chop.",
            "Boil.",
            "Serve.",
        ]);
    });

    it("should name the next step as the neighbour, or the previous one at the end", () => {
        expect(neighbourStepId(STEPS, 4)).toBe(2);
        expect(neighbourStepId(STEPS, 7)).toBe(2);
        expect(neighbourStepId([STEPS[0]], 4)).toBeNull();
    });
});
