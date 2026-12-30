import type React from "react";
import { useTranslation } from "react-i18next";

import type { RecipeDetailIngredient } from "types/recipe";

import { useLocale } from "hooks/useLocale";

import { resolveIngredientName } from "utils/ingredientName";
import { quantityWithUnit } from "utils/referenceLabels";
import { sortIngredientsByName } from "utils/sortIngredientsByName";

import styles from "./PortionIngredientList.module.scss";

interface PortionIngredientListProps {
    ingredients: RecipeDetailIngredient[];
    portions: number;
}

// what to have at hand while cooking: names and amounts, no pantry or calories
export const PortionIngredientList: React.FC<PortionIngredientListProps> = ({
    ingredients,
    portions,
}) => {
    const { t } = useTranslation("recipes");
    const locale = useLocale();

    return (
        <ul className={styles["portion-ingredient-list"]}>
            {sortIngredientsByName(ingredients, t, locale).map((ingredient) => (
                <li
                    key={ingredient.id}
                    className={styles["portion-ingredient-list__row"]}
                >
                    <span className={styles["portion-ingredient-list__name"]}>
                        {resolveIngredientName(t, ingredient)}
                    </span>
                    <span className={styles["portion-ingredient-list__amount"]}>
                        {quantityWithUnit(
                            t,
                            locale,
                            ingredient.quantity_recipe_ingredients * portions,
                            ingredient.unit_name,
                        )}
                    </span>
                </li>
            ))}
        </ul>
    );
};
