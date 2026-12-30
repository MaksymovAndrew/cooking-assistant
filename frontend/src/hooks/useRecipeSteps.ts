import { useCallback, useState } from "react";

import type { RecipeFormStep } from "types/recipeForm";

import { moveTo } from "utils/listOrder";
import { blankStep, isBlankStep } from "utils/recipeSteps";

const FIRST_STEPS = [blankStep()];

export const useRecipeSteps = () => {
    const [steps, setSteps] = useState<RecipeFormStep[]>(FIRST_STEPS);

    const changeStep = useCallback((id: number, text: string) => {
        setSteps((prev) =>
            prev.map((step) => (step.id === id ? { ...step, text } : step)),
        );
    }, []);

    // returns the step to write in: the last one while it is still blank, so blanks never pile up
    const addStep = (): number => {
        const last = steps[steps.length - 1];

        if (isBlankStep(last)) {
            return last.id;
        }

        const step = blankStep(steps);

        setSteps([...steps, step]);

        return step.id;
    };

    const removeStep = useCallback((id: number) => {
        setSteps((prev) => prev.filter((step) => step.id !== id));
    }, []);

    const reorderSteps = useCallback((fromId: number, toId: number) => {
        setSteps((prev) => {
            const ids = prev.map((step) => step.id);

            return moveTo(prev, ids.indexOf(fromId), ids.indexOf(toId));
        });
    }, []);

    return { steps, setSteps, changeStep, addStep, removeStep, reorderSteps };
};
