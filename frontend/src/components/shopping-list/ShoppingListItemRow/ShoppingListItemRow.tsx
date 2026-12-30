import type React from "react";
import { useTranslation } from "react-i18next";

import type { MoveDirection } from "types/reorder";
import type { ShoppingListItem } from "types/shoppingList";

import { flipTarget } from "hooks/useFlipAnimation";

import { TrashMark } from "components/icons";
import { MoveButtons } from "components/ui/MoveButtons";

import { cx } from "utils/cx";
import { shoppingListItemName } from "utils/shoppingListItem";

import { ShoppingListCheckbox } from "./ShoppingListCheckbox";
import { ShoppingListItemLabel } from "./ShoppingListItemLabel";
import styles from "./ShoppingListItemRow.module.scss";

interface ShoppingListItemRowProps {
    item: ShoppingListItem;
    onToggle: (item: ShoppingListItem) => void;
    onRemove: (item: ShoppingListItem) => void;
    // null for a bought item, which keeps its place and can't be reordered
    onMove: ((item: ShoppingListItem, direction: MoveDirection) => void) | null;
    isFirst: boolean;
    isLast: boolean;
}

const TRASH_ICON_SIZE = 18;

export const ShoppingListItemRow: React.FC<ShoppingListItemRowProps> = ({
    item,
    onToggle,
    onRemove,
    onMove,
    isFirst,
    isLast,
}) => {
    const { t } = useTranslation("shoppingList");
    const name = shoppingListItemName(t, item);
    const checkboxId = `shopping-list-item-${item.id}`;

    return (
        <li
            {...flipTarget(`item-${item.id}`)}
            className={cx(
                styles["shopping-list-item-row"],
                item.checked && styles["shopping-list-item-row--checked"],
            )}
        >
            <ShoppingListCheckbox
                id={checkboxId}
                checked={item.checked}
                onChange={() => {
                    onToggle(item);
                }}
            />
            <ShoppingListItemLabel
                item={item}
                name={name}
                checkboxId={checkboxId}
            />
            <div className={styles["shopping-list-item-row__actions"]}>
                {onMove && (
                    <MoveButtons
                        name={name}
                        buttonClassName={
                            styles["shopping-list-item-row__move-button"]
                        }
                        isFirst={isFirst}
                        isLast={isLast}
                        onMove={(direction) => {
                            onMove(item, direction);
                        }}
                    />
                )}
                <button
                    type="button"
                    aria-label={t("item.remove", { name })}
                    className={styles["shopping-list-item-row__remove"]}
                    onClick={() => {
                        onRemove(item);
                    }}
                >
                    <TrashMark size={TRASH_ICON_SIZE} />
                </button>
            </div>
        </li>
    );
};
