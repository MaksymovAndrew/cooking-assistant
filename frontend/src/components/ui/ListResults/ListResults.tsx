import type React from "react";
import { useTranslation } from "react-i18next";

import { ErrorState } from "components/ui/ErrorState";
import { ListLoadMoreFooter } from "components/ui/LoadMore";

import styles from "./ListResults.module.scss";

// what a paged list view hands down untouched
export interface ListPaging {
    error: string | null;
    onRetry: () => void;
    loadedCount: number;
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    fetchNextPage: () => void;
    loadMoreError: string | null;
}

interface ListResultsProps extends ListPaging {
    total: number;
    isEmpty: boolean;
    emptyState: React.ReactNode;
    // the cards
    children: React.ReactNode;
}

export const ListResults: React.FC<ListResultsProps> = ({
    error,
    onRetry,
    isEmpty,
    emptyState,
    children,
    ...footer
}) => {
    const { t } = useTranslation();

    if (error) {
        return (
            <ErrorState
                title={t("errorState.title")}
                description={error}
                onRetry={onRetry}
                retryLabel={t("errorState.retry")}
            />
        );
    }

    if (isEmpty) {
        return emptyState;
    }

    return (
        <>
            <div className={styles["list-results__grid"]}>{children}</div>
            <ListLoadMoreFooter {...footer} />
        </>
    );
};
