import type React from "react";
import { useTranslation } from "react-i18next";

import type { RecipeFormIngredient } from "types/recipeForm";
import type { MoveDirection } from "types/reorder";

import type { DragRowProps } from "hooks/useDragReorder";
import { useEditableQuantity } from "hooks/useEditableQuantity";

import { NumberInput } from "components/ui/NumberInput";
import { ReorderableRow } from "components/ui/ReorderableRow";

import { resolveIngredientName } from "utils/ingredientName";
import { unitName } from "utils/referenceLabels";

import styles from "./SelectedIngredientsList.module.scss";

interface SelectedIngredientRowProps {
    ingredient: RecipeFormIngredient;
    onQuantityChange: (id: number, quantity: number) => void;
    onRemove: (id: number) => void;
    dragProps: DragRowProps;
    isFirst: boolean;
    isLast: boolean;
    onMove: (direction: MoveDirection) => void;
}

export const SelectedIngredientRow: React.FC<SelectedIngredientRowProps> = ({
    ingredient,
    onQuantityChange,
    onRemove,
    dragProps,
    isFirst,
    isLast,
    onMove,
}) => {
    const { t } = useTranslation();
    const name = resolveIngredientName(t, ingredient);
    const quantity = useEditableQuantity(
        ingredient.quantity,
        (value) => {
            onQuantityChange(ingredient.id, value);
        },
        1,
    );

    return (
        <ReorderableRow
            name={name}
            dragProps={dragProps}
            isFirst={isFirst}
            isLast={isLast}
            onMove={onMove}
            onRemove={() => {
                onRemove(ingredient.id);
            }}
        >
            <NumberInput
                min={1}
                aria-label={t("chip.quantity", { name })}
                value={quantity.text}
                onChange={quantity.onChange}
                onBlur={quantity.onBlur}
                className={styles["selected-ingredients-list__quantity"]}
            />
            <span className={styles["selected-ingredients-list__unit"]}>
                {unitName(t, ingredient.unit_name, Number(quantity.text))}
            </span>
        </ReorderableRow>
    );
};
