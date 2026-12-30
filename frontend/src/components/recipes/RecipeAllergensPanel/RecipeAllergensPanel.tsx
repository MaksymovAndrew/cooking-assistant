import { Ban } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";

import { useAvoidedIngredients } from "hooks/useAvoidedIngredients";

import { cx } from "utils/cx";
import { resolveAllergen } from "utils/ingredientName";

import styles from "./RecipeAllergensPanel.module.scss";

const ALLERGEN_ICON_SIZE = 11;

interface RecipeAllergensPanelProps {
    allergens: string[];
}

export const RecipeAllergensPanel: React.FC<RecipeAllergensPanelProps> = ({
    allergens,
}) => {
    const { t } = useTranslation("recipes");
    const { isAllergenAvoided } = useAvoidedIngredients();

    if (allergens.length === 0) {
        return null;
    }

    return (
        <div className={styles["recipe-allergens-panel"]}>
            <h2 className={styles["recipe-allergens-panel__label"]}>
                <span className={styles["recipe-allergens-panel__dot"]} />
                {t("recipeDetailsPage.allergens")}
            </h2>
            <div className={styles["recipe-allergens-panel__list"]}>
                {allergens.map((allergen) => {
                    const isAvoided = isAllergenAvoided(allergen);

                    return (
                        <span
                            key={allergen}
                            className={cx(
                                styles["recipe-allergens-panel__allergen"],
                                isAvoided &&
                                    styles[
                                        "recipe-allergens-panel__allergen--avoided"
                                    ],
                            )}
                        >
                            {isAvoided && (
                                <Ban
                                    size={ALLERGEN_ICON_SIZE}
                                    aria-hidden="true"
                                />
                            )}
                            {resolveAllergen(t, allergen)}
                            {isAvoided && (
                                <span
                                    className={
                                        styles[
                                            "recipe-allergens-panel__sr-only"
                                        ]
                                    }
                                >
                                    {t("dietPreferences:avoidedRow")}
                                </span>
                            )}
                        </span>
                    );
                })}
            </div>
        </div>
    );
};
