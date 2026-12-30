import type React from "react";
import { useTranslation } from "react-i18next";

import { Link } from "components/ui/Link";

import styles from "./ContentCard.module.scss";

interface ContentCardTitleProps {
    title: string;
    href: string;
    mine: boolean;
}

export const ContentCardTitle: React.FC<ContentCardTitleProps> = ({
    title,
    href,
    mine,
}) => {
    const { t } = useTranslation();

    return (
        <>
            <h3 className={styles["content-card__title"]} title={title}>
                <Link href={href} className={styles["content-card__link"]}>
                    {title}
                </Link>
            </h3>
            {mine && (
                <span className={styles["content-card__mine"]}>
                    {t("contentCard.mine")}
                </span>
            )}
        </>
    );
};
