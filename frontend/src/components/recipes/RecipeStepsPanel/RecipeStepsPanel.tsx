import { ChefHat } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";

import { cookRecipePath } from "constants/routes";
import type { RecipeDetails } from "types/recipe";

import { LinkButton } from "components/ui/LinkButton";
import { StepNumber } from "components/ui/StepNumber";

import styles from "./RecipeStepsPanel.module.scss";

interface RecipeStepsPanelProps {
    recipe: RecipeDetails;
    portionCount: number;
}

const COOK_ICON_SIZE = 18;

export const RecipeStepsPanel: React.FC<RecipeStepsPanelProps> = ({
    recipe,
    portionCount,
}) => {
    const { t } = useTranslation("recipes");

    return (
        <section className={styles["recipe-steps-panel"]}>
            <div className={styles["recipe-steps-panel__header"]}>
                <h2 className={styles["recipe-steps-panel__label"]}>
                    {t("recipeDetailsPage.howToCook")}
                </h2>
                {recipe.steps.length > 1 && (
                    <LinkButton
                        variant="secondary"
                        href={cookRecipePath(recipe.id, portionCount)}
                    >
                        <ChefHat size={COOK_ICON_SIZE} aria-hidden="true" />
                        {t("cookMode.start")}
                    </LinkButton>
                )}
            </div>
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
