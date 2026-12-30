import type React from "react";
import { useTranslation } from "react-i18next";

import type { RecipeStatistics } from "types/stats";

import { getChartColor } from "components/stats/PieChartCard/chartColors";
import { RecipeTypeChart } from "components/stats/RecipeTypeChart";
import { StatBarList } from "components/stats/StatBarList";
import {
    StatsCard,
    StatsCardGrid,
    StatsSection,
} from "components/stats/StatsSection";

import { formatCompactDuration } from "utils/cookingTimeUtils";
import { recipeTypeName } from "utils/referenceLabels";

import { RecipeExtremesCards } from "./RecipeExtremesCards";
import { RecipeStatsTiles } from "./RecipeStatsTiles";

interface RecipeStatsSectionProps {
    stats: RecipeStatistics;
    menusCount: number;
}

export const RecipeStatsSection: React.FC<RecipeStatsSectionProps> = ({
    stats,
    menusCount,
}) => {
    const { t } = useTranslation("stats");

    // keyed by type name so each type keeps its donut color, whatever the list order
    const colorByTypeName = new Map(
        stats.stats.map((entry, index) => [
            entry.typeName,
            getChartColor(index),
        ]),
    );

    const formatCompactTime = (totalMinutes: number): string =>
        formatCompactDuration(t, totalMinutes);

    return (
        <StatsSection heading={t("statsPage.recipeSectionHeading")}>
            <RecipeStatsTiles
                stats={stats}
                menusCount={menusCount}
                formatTime={formatCompactTime}
            />

            <StatsCardGrid>
                <StatsCard
                    title={t("statsPage.recipeTypesHeading")}
                    subtitle={t("statsPage.recipeTypesSubtitle", {
                        count: stats.recipesCount,
                    })}
                >
                    <RecipeTypeChart stats={stats.stats} />
                </StatsCard>
                <StatsCard
                    title={t("statsPage.avgTimeByTypeHeading")}
                    subtitle={t("statsPage.avgTimeByTypeSubtitle")}
                >
                    <StatBarList
                        items={stats.averageCookingTimesByType.map((entry) => ({
                            label: recipeTypeName(t, entry.typeName),
                            value: entry.averageCookingTime,
                            displayValue: formatCompactTime(
                                entry.averageCookingTime,
                            ),
                            color: colorByTypeName.get(entry.typeName),
                        }))}
                    />
                </StatsCard>
            </StatsCardGrid>

            <RecipeExtremesCards stats={stats} formatTime={formatCompactTime} />
        </StatsSection>
    );
};
