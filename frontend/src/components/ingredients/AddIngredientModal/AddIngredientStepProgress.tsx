import type React from "react";
import { useTranslation } from "react-i18next";

import styles from "./AddIngredientModal.module.scss";

interface AddIngredientStepProgressProps {
    // the quantity field points here, so its step is read out with it
    labelId: string;
    stepNumber: number;
    stepCount: number;
}

const FULL_PERCENT = 100;

export const AddIngredientStepProgress: React.FC<
    AddIngredientStepProgressProps
> = ({ labelId, stepNumber, stepCount }) => {
    const { t } = useTranslation("ingredients");

    return (
        <div className={styles["add-ingredient-modal__progress"]}>
            <span
                id={labelId}
                className={styles["add-ingredient-modal__step-count"]}
            >
                {t("addIngredientModal.stepCount", {
                    current: stepNumber,
                    total: stepCount,
                })}
            </span>
            <span
                className={styles["add-ingredient-modal__progress-track"]}
                aria-hidden="true"
            >
                <span
                    className={styles["add-ingredient-modal__progress-fill"]}
                    style={{
                        width: `${(stepNumber / stepCount) * FULL_PERCENT}%`,
                    }}
                />
            </span>
        </div>
    );
};
