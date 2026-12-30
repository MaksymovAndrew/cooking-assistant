import type React from "react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { MAIN_CONTENT_ID } from "constants/landmarks";
import type { RecipeDetails } from "types/recipe";

import { cx } from "utils/cx";

import styles from "./CookModeView.module.scss";

interface CookModeStepProps {
    recipe: RecipeDetails;
    step: number;
    closingText: string;
}

export const CookModeStep: React.FC<CookModeStepProps> = ({
    recipe,
    step,
    closingText,
}) => {
    const { t } = useTranslation("recipes");
    const bodyRef = useRef<HTMLElement>(null);
    const stepCount = recipe.steps.length;

    // a long step scrolls inside its area, and the next one has to start from its first line
    useEffect(() => {
        if (bodyRef.current) {
            bodyRef.current.scrollTop = 0;
        }
    }, [step]);

    return (
        <>
            <div className={styles["cook-mode__progress"]} aria-hidden="true">
                {recipe.steps.map((text, index) => (
                    <span
                        key={`${index}-${text}`}
                        className={cx(
                            styles["cook-mode__segment"],
                            index < step &&
                                styles["cook-mode__segment--reached"],
                        )}
                    />
                ))}
            </div>
            <main
                id={MAIN_CONTENT_ID}
                ref={bodyRef}
                className={styles["cook-mode__body"]}
            >
                <div aria-live="polite" aria-atomic="true">
                    <p className={styles["cook-mode__count"]}>
                        {t("cookMode.step", { step, total: stepCount })}
                    </p>
                    <p
                        className={styles["cook-mode__text"]}
                        lang={recipe.language}
                    >
                        {recipe.steps[step - 1]}
                    </p>
                    {step === stepCount && (
                        <p className={styles["cook-mode__closing"]}>
                            {closingText}
                        </p>
                    )}
                </div>
            </main>
        </>
    );
};
