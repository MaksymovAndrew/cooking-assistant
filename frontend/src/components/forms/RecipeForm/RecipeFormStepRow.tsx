import { X } from "lucide-react";
import type React from "react";
import { useRef } from "react";
import { useTranslation } from "react-i18next";

import { RECIPE_STEP_LENGTH, STEP_COUNTER_FROM } from "constants/recipeSteps";
import type { RecipeFormStep } from "types/recipeForm";
import type { MoveDirection } from "types/reorder";

import type { DragRowProps } from "hooks/useDragReorder";

import { GripMark } from "components/icons";
import { MoveButtons } from "components/ui/MoveButtons";
import { StepNumber } from "components/ui/StepNumber";
import { Textarea } from "components/ui/Textarea";

import { cx } from "utils/cx";

import styles from "./RecipeFormSteps.module.scss";

interface RecipeFormStepRowProps {
    id: string;
    step: RecipeFormStep;
    index: number;
    count: number;
    hasError: boolean;
    dragProps: DragRowProps;
    attachField: (field: HTMLTextAreaElement | null) => void;
    onChange: (text: string) => void;
    onMove: (direction: MoveDirection) => void;
    onRemove: () => void;
}

const ICON_SIZE = 16;

export const RecipeFormStepRow: React.FC<RecipeFormStepRowProps> = ({
    id,
    step,
    index,
    count,
    hasError,
    dragProps,
    attachField,
    onChange,
    onMove,
    onRemove,
}) => {
    const { t } = useTranslation("recipes");
    const rowRef = useRef<HTMLLIElement>(null);
    const name = t("recipeForm.stepName", { number: index + 1 });
    const isOnly = count === 1;
    const counterId = `${id}-counter`;
    const hasCounter = step.text.length > STEP_COUNTER_FROM;
    // only the grip drags: a draggable row would steal selecting text inside the field
    const { draggable, onDragStart, onDragEnd, onDragOver, onDrop } = dragProps;

    return (
        <li
            ref={rowRef}
            className={cx(
                styles["recipe-form-steps__row"],
                isOnly && styles["recipe-form-steps__row--only"],
            )}
            onDragOver={onDragOver}
            onDrop={onDrop}
        >
            <span className={styles["recipe-form-steps__number"]}>
                {!isOnly && (
                    <span
                        className={styles["recipe-form-steps__grip"]}
                        draggable={draggable}
                        onDragStart={(event) => {
                            if (rowRef.current) {
                                event.dataTransfer.setDragImage(
                                    rowRef.current,
                                    0,
                                    0,
                                );
                            }

                            onDragStart();
                        }}
                        onDragEnd={onDragEnd}
                    >
                        <GripMark size={ICON_SIZE} />
                    </span>
                )}
                <StepNumber value={index + 1} />
            </span>
            <div className={styles["recipe-form-steps__field"]}>
                <Textarea
                    ref={attachField}
                    id={id}
                    autoGrow
                    rows={1}
                    maxLength={RECIPE_STEP_LENGTH}
                    aria-label={name}
                    aria-describedby={hasCounter ? counterId : undefined}
                    placeholder={t("recipeForm.stepPlaceholder")}
                    value={step.text}
                    hasError={hasError}
                    onChange={(event) => {
                        onChange(event.target.value);
                    }}
                />
                {hasCounter && (
                    <span
                        id={counterId}
                        className={cx(
                            styles["recipe-form-steps__counter"],
                            step.text.length >= RECIPE_STEP_LENGTH &&
                                styles["recipe-form-steps__counter--full"],
                        )}
                    >
                        {step.text.length} / {RECIPE_STEP_LENGTH}
                    </span>
                )}
            </div>
            {!isOnly && (
                <div className={styles["recipe-form-steps__controls"]}>
                    <MoveButtons
                        name={name}
                        size="lg"
                        isFirst={index === 0}
                        isLast={index === count - 1}
                        onMove={onMove}
                    />
                    <button
                        type="button"
                        aria-label={t("common:chip.remove", { name })}
                        className={styles["recipe-form-steps__remove"]}
                        onClick={onRemove}
                    >
                        <X size={ICON_SIZE} aria-hidden="true" />
                    </button>
                </div>
            )}
        </li>
    );
};
