import type React from "react";
import { useTranslation } from "react-i18next";

import type { MenuStatistics } from "types/stats";

import { MenuCategoryChart } from "components/stats/MenuCategoryChart";
import { StatBarList } from "components/stats/StatBarList";
import {
    StatsCard,
    StatsCardGrid,
    StatsSection,
} from "components/stats/StatsSection";

import { formatCompactDuration } from "utils/cookingTimeUtils";
import { menuCategoryName } from "utils/referenceLabels";

import { MenuExtremesCards } from "./MenuExtremesCards";
import { MenuStatsTiles } from "./MenuStatsTiles";

export const MenuStatsSection: React.FC<{ stats: MenuStatistics }> = ({
    stats,
}) => {
    const { t } = useTranslation("stats");

    const formatCompactTime = (totalMinutes: number): string =>
        formatCompactDuration(t, totalMinutes);

    return (
        <StatsSection heading={t("statsPage.menuSectionHeading")}>
            <MenuStatsTiles stats={stats} formatTime={formatCompactTime} />

            <StatsCardGrid>
                <StatsCard
                    title={t("statsPage.menuCategoriesHeading")}
                    subtitle={t("statsPage.menuCategoriesSubtitle", {
                        count: stats.menusCount,
                    })}
                >
                    <MenuCategoryChart categories={stats.menuCountByCategory} />
                </StatsCard>
                <StatsCard
                    title={t("statsPage.avgTimeByCategoryHeading")}
                    subtitle={t("statsPage.avgTimeByCategorySubtitle")}
                >
                    <StatBarList
                        items={stats.averageTotalTimeByCategory.map(
                            (entry) => ({
                                label: menuCategoryName(t, entry.categoryName),
                                value: entry.averageTotalTime,
                                displayValue: formatCompactTime(
                                    entry.averageTotalTime,
                                ),
                            }),
                        )}
                    />
                </StatsCard>
            </StatsCardGrid>

            <MenuExtremesCards stats={stats} formatTime={formatCompactTime} />
        </StatsSection>
    );
};
