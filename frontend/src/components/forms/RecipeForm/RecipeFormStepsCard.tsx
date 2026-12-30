import { Plus } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";

import { MAX_RECIPE_STEPS } from "constants/recipeSteps";

import { useDragReorder } from "hooks/useDragReorder";
import type { useRecipeForm } from "hooks/useRecipeForm";
import { useStepFocus } from "hooks/useStepFocus";

import { Button } from "components/ui/Button";
import { FormCard } from "components/ui/FormCard";
import { FormField } from "components/ui/FormField";

import { isBlankStep, neighbourStepId } from "utils/recipeSteps";

import { RecipeFormStepRow } from "./RecipeFormStepRow";
import styles from "./RecipeFormSteps.module.scss";

interface RecipeFormStepsCardProps {
    form: ReturnType<typeof useRecipeForm>;
    id: string;
}

const ADD_ICON_SIZE = 18;

export const RecipeFormStepsCard: React.FC<RecipeFormStepsCardProps> = ({
    form,
    id,
}) => {
    const { t } = useTranslation("recipes");
    const { steps, changeStep, addStep, removeStep, reorderSteps } = form;
    const { attachField, focusStep } = useStepFocus();
    const { dragProps, move } = useDragReorder(
        steps.map((step) => step.id),
        reorderSteps,
    );
    // the first written step answers the error, without waiting for the next submit
    const error = steps.every(isBlankStep) ? form.stepsError : null;
    const isFull = steps.length >= MAX_RECIPE_STEPS;

    const remove = (stepId: number) => {
        const neighbour = neighbourStepId(steps, stepId);

        removeStep(stepId);

        if (neighbour !== null) {
            focusStep(neighbour);
        }
    };

    return (
        <FormCard>
            <FormField
                htmlFor={id}
                label={t("recipeForm.stepsLabel")}
                error={error}
            >
                <ol
                    className={styles["recipe-form-steps"]}
                    aria-label={t("recipeForm.stepsLabel")}
                >
                    {steps.map((step, index) => (
                        <RecipeFormStepRow
                            key={step.id}
                            id={index === 0 ? id : `${id}-${step.id}`}
                            step={step}
                            index={index}
                            count={steps.length}
                            hasError={Boolean(error)}
                            dragProps={dragProps(step.id)}
                            attachField={attachField(step.id)}
                            onChange={(text) => {
                                changeStep(step.id, text);
                            }}
                            onMove={(direction) => {
                                move(step.id, direction);
                            }}
                            onRemove={() => {
                                remove(step.id);
                            }}
                        />
                    ))}
                </ol>
            </FormField>
            <Button
                type="button"
                variant="secondary"
                className={styles["recipe-form-steps__add"]}
                disabled={isFull}
                onClick={() => {
                    focusStep(addStep());
                }}
            >
                <Plus size={ADD_ICON_SIZE} aria-hidden="true" />
                {t("recipeForm.addStep")}
            </Button>
            {isFull && (
                <p className={styles["recipe-form-steps__limit"]} role="status">
                    {t("recipeForm.stepsLimit", { max: MAX_RECIPE_STEPS })}
                </p>
            )}
        </FormCard>
    );
};
