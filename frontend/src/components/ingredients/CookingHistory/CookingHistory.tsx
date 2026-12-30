import { CookingPot } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";

import { ROUTES } from "constants/routes";

import { useCookingHistory } from "hooks/useCookingHistory";
import { useLocale } from "hooks/useLocale";
import { useTodayDateKey } from "hooks/useTodayDateKey";

import { AsyncContent } from "components/ui/AsyncContent";
import { EmptyState } from "components/ui/EmptyState";
import { LinkButton } from "components/ui/LinkButton";
import { ListLoadMoreFooter } from "components/ui/LoadMore";

import { cookingDayLabel } from "utils/cookingHistory";

import styles from "./CookingHistory.module.scss";
import { CookingHistoryRow } from "./CookingHistoryRow";

const SKELETON_ROWS = 6;

export const CookingHistory: React.FC = () => {
    const { t } = useTranslation("ingredients");
    const locale = useLocale();
    const todayKey = useTodayDateKey();
    const { days, isLoading, isError, retry, paging } = useCookingHistory();

    return (
        <AsyncContent
            isLoading={isLoading}
            isError={isError}
            onRetry={retry}
            rows={SKELETON_ROWS}
        >
            {days.length === 0 ? (
                <EmptyState
                    icon={CookingPot}
                    title={t("cookingHistory.emptyTitle")}
                    description={t("cookingHistory.emptyDescription")}
                    action={
                        <LinkButton href={ROUTES.allRecipes}>
                            {t("cookingHistory.browseRecipes")}
                        </LinkButton>
                    }
                />
            ) : (
                <>
                    {days.map(({ key, items }) => (
                        <section
                            key={key}
                            className={styles["cooking-history__day"]}
                        >
                            <h2 className={styles["cooking-history__date"]}>
                                {cookingDayLabel(t, key, todayKey, locale)}
                            </h2>
                            <ul className={styles["cooking-history__list"]}>
                                {items.map((item) => (
                                    <CookingHistoryRow
                                        key={item.id}
                                        item={item}
                                    />
                                ))}
                            </ul>
                        </section>
                    ))}
                    <ListLoadMoreFooter {...paging} />
                </>
            )}
        </AsyncContent>
    );
};
