import { CookingPot } from "lucide-react";
import type React from "react";
import { useRef } from "react";
import { useTranslation } from "react-i18next";

import { menuDetailsPath, recipeDetailsPath } from "constants/routes";
import type { CookingHistoryItem } from "types/pantryConsumption";

import { useLocale } from "hooks/useLocale";

import { Link } from "components/ui/Link";
import { RecordPhoto } from "components/ui/RecordPhoto";

import { formatCookingTime } from "utils/cookingHistory";
import { cx } from "utils/cx";
import { mediaUrl } from "utils/mediaUrl";

import styles from "./CookingHistory.module.scss";
import { UndoCookingButton } from "./UndoCookingButton";

interface CookingHistoryRowProps {
    item: CookingHistoryItem;
}

const ICON_SIZE = 22;

const recordPath = ({
    recipe_id,
    menu_id,
}: CookingHistoryItem): string | null => {
    if (recipe_id !== null) {
        return recipeDetailsPath(recipe_id);
    }

    return menu_id === null ? null : menuDetailsPath(menu_id);
};

export const CookingHistoryRow: React.FC<CookingHistoryRowProps> = ({
    item,
}) => {
    const { t } = useTranslation("ingredients");
    const locale = useLocale();
    const rowRef = useRef<HTMLLIElement>(null);
    const path = recordPath(item);
    const isUndone = item.undone_at !== null;
    const title =
        item.menu_id === null
            ? item.title
            : t("cookingHistory.menuTitle", { title: item.title });

    return (
        <li
            ref={rowRef}
            tabIndex={-1}
            className={cx(
                styles["cooking-history__row"],
                isUndone && styles["cooking-history__row--undone"],
            )}
        >
            <span className={styles["cooking-history__photo"]}>
                <RecordPhoto
                    src={mediaUrl(item.photo_key, "card")}
                    fallback={
                        <CookingPot size={ICON_SIZE} aria-hidden="true" />
                    }
                />
            </span>
            <div className={styles["cooking-history__text"]}>
                {path === null ? (
                    <span className={styles["cooking-history__title"]}>
                        {title}
                    </span>
                ) : (
                    <Link
                        href={path}
                        className={cx(
                            styles["cooking-history__title"],
                            styles["cooking-history__title--link"],
                        )}
                    >
                        {title}
                    </Link>
                )}
                <p className={styles["cooking-history__meta"]}>
                    <time dateTime={item.cooked_at}>
                        {formatCookingTime(item.cooked_at, locale)}
                    </time>
                    <span>
                        {t("cookingHistory.portions", {
                            count: item.portions,
                        })}
                    </span>
                    {isUndone && (
                        <span className={styles["cooking-history__note"]}>
                            {t("cookingHistory.undone")}
                        </span>
                    )}
                    {path === null && (
                        <span className={styles["cooking-history__note"]}>
                            {t("cookingHistory.recordDeleted")}
                        </span>
                    )}
                </p>
            </div>
            <UndoCookingButton
                consumptionId={item.id}
                title={title}
                undoUntil={item.undoUntil}
                onUndone={() => {
                    rowRef.current?.focus();
                }}
            />
        </li>
    );
};
