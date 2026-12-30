import type React from "react";

import { StatCard } from "components/stats/StatCard";

import styles from "./StatsSection.module.scss";

interface StatsSectionProps {
    heading: string;
    children: React.ReactNode;
}

export const StatsSection: React.FC<StatsSectionProps> = ({
    heading,
    children,
}) => (
    <section>
        <h2 className={styles["stats-section__heading"]}>{heading}</h2>
        {children}
    </section>
);

export const StatsTiles: React.FC<React.PropsWithChildren> = ({ children }) => (
    <div className={styles["stats-section__tiles"]}>{children}</div>
);

export const StatsCardGrid: React.FC<React.PropsWithChildren> = ({
    children,
}) => <div className={styles["stats-section__grid"]}>{children}</div>;

interface StatsCardProps {
    title: string;
    subtitle: string;
    children: React.ReactNode;
}

export const StatsCard: React.FC<StatsCardProps> = ({
    title,
    subtitle,
    children,
}) => (
    <StatCard>
        <h3 className={styles["stats-section__card-title"]}>{title}</h3>
        <p className={styles["stats-section__card-subtitle"]}>{subtitle}</p>
        {children}
    </StatCard>
);
