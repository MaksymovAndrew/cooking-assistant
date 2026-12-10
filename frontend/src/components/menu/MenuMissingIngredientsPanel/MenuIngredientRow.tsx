import { Check } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";

import { useLocale } from "hooks/useLocale";

import { cx } from "utils/cx";
import { resolveIngredientName } from "utils/ingredientName";
import type { AggregatedIngredient } from "utils/menuUtils";
import { quantityWithUnit } from "utils/referenceLabels";

import styles from "./MenuMissingIngredientsPanel.module.scss";

interface MenuIngredientRowProps {
    ingredient: AggregatedIngredient;
}

const CHECK_ICON_SIZE = 13;

export const MenuIngredientRow: React.FC<MenuIngredientRowProps> = ({
    ingredient: { slug, name, quantity, missingQuantity, unit, sufficient },
}) => {
    const { t } = useTranslation("menu");
    const locale = useLocale();

    return (
        <li
            className={cx(
                styles["menu-missing-ingredients-panel__row"],
                !sufficient &&
                    styles["menu-missing-ingredients-panel__row--missing"],
            )}
        >
            {sufficient ? (
                <Check
                    size={CHECK_ICON_SIZE}
                    aria-label={t("menuDetailsPage.haveEnough")}
                    className={styles["menu-missing-ingredients-panel__check"]}
                />
            ) : (
                <span
                    aria-hidden="true"
                    className={
                        styles["menu-missing-ingredients-panel__missing-dot"]
                    }
                />
            )}
            <span className={styles["menu-missing-ingredients-panel__name"]}>
                {resolveIngredientName(t, { slug, name })}
            </span>
            <span className={styles["menu-missing-ingredients-panel__qty"]}>
                {quantityWithUnit(
                    t,
                    locale,
                    sufficient ? quantity : missingQuantity,
                    unit,
                )}
            </span>
        </li>
    );
};
