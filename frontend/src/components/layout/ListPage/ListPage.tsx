import { Plus } from "lucide-react";
import type React from "react";

import { AppShell } from "components/layout/AppShell";
import { LinkButton } from "components/ui/LinkButton";

import styles from "./ListPage.module.scss";

interface ListPageProps {
    heading: string;
    subtitle: string;
    createHref: string;
    createLabel: string;
    children: React.ReactNode;
}

const CREATE_ICON_SIZE = 18;

export const ListPage: React.FC<ListPageProps> = ({
    heading,
    subtitle,
    createHref,
    createLabel,
    children,
}) => (
    <AppShell>
        <div className={styles["list-page"]}>
            <div className={styles["list-page__header"]}>
                <div>
                    <h1 className={styles["list-page__heading"]}>{heading}</h1>
                    <p className={styles["list-page__subtitle"]}>{subtitle}</p>
                </div>
                <LinkButton href={createHref}>
                    <Plus size={CREATE_ICON_SIZE} aria-hidden="true" />
                    {createLabel}
                </LinkButton>
            </div>
            {children}
        </div>
    </AppShell>
);
