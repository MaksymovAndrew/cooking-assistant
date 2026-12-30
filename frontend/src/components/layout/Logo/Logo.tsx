import type React from "react";
import { useTranslation } from "react-i18next";

import { DonburiMarkDetailed } from "components/icons";
import { Link } from "components/ui/Link";

import { cx } from "utils/cx";

import styles from "./Logo.module.scss";

interface LogoProps {
    href?: string;
    withWordmark?: boolean;
    size?: number;
    wordmarkClassName?: string;
}

const DEFAULT_SIZE = 28;

export const Logo: React.FC<LogoProps> = ({
    href,
    withWordmark = true,
    size = DEFAULT_SIZE,
    wordmarkClassName,
}) => {
    const { t } = useTranslation();
    const appName = t("appName");

    const content = (
        <>
            <DonburiMarkDetailed size={size} />
            {withWordmark && (
                <span className={cx(styles.logo__wordmark, wordmarkClassName)}>
                    {appName}
                </span>
            )}
        </>
    );

    if (href) {
        return (
            <Link href={href} aria-label={appName} className={styles.logo}>
                {content}
            </Link>
        );
    }

    return (
        <span aria-label={appName} className={styles.logo}>
            {content}
        </span>
    );
};
