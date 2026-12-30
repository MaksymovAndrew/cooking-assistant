import type React from "react";
import { useTranslation } from "react-i18next";

import type { RecipeDetails } from "types/recipe";

import { StepNumber } from "components/ui/StepNumber";

import styles from "./RecipeStepsPanel.module.scss";

interface RecipeStepsPanelProps {
    recipe: RecipeDetails;
}

export const RecipeStepsPanel: React.FC<RecipeStepsPanelProps> = ({
    recipe,
}) => {
    const { t } = useTranslation("recipes");

    return (
        <section className={styles["recipe-steps-panel"]}>
            <h2 className={styles["recipe-steps-panel__label"]}>
                {t("recipeDetailsPage.howToCook")}
            </h2>
            {recipe.description && (
                <p
                    className={styles["recipe-steps-panel__description"]}
                    lang={recipe.language}
                >
                    {recipe.description}
                </p>
            )}
            <ol
                className={styles["recipe-steps-panel__list"]}
                lang={recipe.language}
            >
                {recipe.steps.map((step, index) => (
                    <li
                        key={`${index}-${step}`}
                        className={styles["recipe-steps-panel__step"]}
                    >
                        <StepNumber value={index + 1} />
                        <p className={styles["recipe-steps-panel__text"]}>
                            {step}
                        </p>
                    </li>
                ))}
            </ol>
        </section>
    );
};
