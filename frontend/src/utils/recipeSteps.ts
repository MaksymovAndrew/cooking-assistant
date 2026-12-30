import type { RecipeFormStep } from "types/recipeForm";

export const isBlankStep = (step: RecipeFormStep): boolean =>
    step.text.trim() === "";

export const blankStep = (steps: RecipeFormStep[] = []): RecipeFormStep => ({
    id: Math.max(0, ...steps.map((step) => step.id)) + 1,
    text: "",
});

// a form always has a field to write in, even for a recipe that somehow has no steps
export const toFormSteps = (texts: string[]): RecipeFormStep[] =>
    texts.length === 0
        ? [blankStep()]
        : texts.map((text, index) => ({ id: index + 1, text }));

export const filledStepTexts = (steps: RecipeFormStep[]): string[] =>
    steps.filter((step) => !isBlankStep(step)).map((step) => step.text.trim());

// the step that takes focus once the given one is gone
export const neighbourStepId = (
    steps: RecipeFormStep[],
    id: number,
): number | null => {
    const index = steps.findIndex((step) => step.id === id);
    const rest = steps.filter((step) => step.id !== id);

    return rest.length === 0 ? null : rest[Math.min(index, rest.length - 1)].id;
};
