import type React from "react";
import { useTranslation } from "react-i18next";

import type { ShoppingListItem } from "types/shoppingList";

import { useLocale } from "hooks/useLocale";

import { shoppingListItemQuantity } from "utils/shoppingListItem";

import styles from "./ShoppingListItemRow.module.scss";

interface ShoppingListItemLabelProps {
    item: ShoppingListItem;
    name: string;
    checkboxId: string;
}

export const ShoppingListItemLabel: React.FC<ShoppingListItemLabelProps> = ({
    item,
    name,
    checkboxId,
}) => {
    const { t } = useTranslation("shoppingList");
    const quantity = shoppingListItemQuantity(t, useLocale(), item);

    return (
        <label
            htmlFor={checkboxId}
            className={styles["shopping-list-item-row__body"]}
        >
            <span className={styles["shopping-list-item-row__title"]}>
                <span className={styles["shopping-list-item-row__name"]}>
                    {name}
                </span>
                {quantity !== null && (
                    <span
                        className={styles["shopping-list-item-row__quantity"]}
                    >
                        {quantity}
                    </span>
                )}
            </span>
            {item.note !== null && (
                <span className={styles["shopping-list-item-row__note"]}>
                    {item.note}
                </span>
            )}
        </label>
    );
};
