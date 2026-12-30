import { Check } from "lucide-react";
import type React from "react";
import { useRef } from "react";
import { useTranslation } from "react-i18next";

import type { Locale } from "constants/locales";
import { LOCALE_NAMES, LOCALES } from "constants/locales";

import { useMenuArrowKeys } from "hooks/useMenuArrowKeys";

import { cx } from "utils/cx";

import styles from "./LanguageSwitcher.module.scss";

interface LanguageSwitcherMenuProps {
    current: Locale;
    align: "start" | "end";
    onChoose: (locale: Locale) => void;
}

const CHECK_SIZE = 16;

export const LanguageSwitcherMenu: React.FC<LanguageSwitcherMenuProps> = ({
    current,
    align,
    onChoose,
}) => {
    const { t } = useTranslation();
    const menuRef = useRef<HTMLDivElement>(null);
    const handleKeyDown = useMenuArrowKeys(menuRef);

    return (
        <div
            ref={menuRef}
            role="menu"
            tabIndex={-1}
            aria-label={t("languageSwitcher.menu")}
            onKeyDown={handleKeyDown}
            className={cx(
                styles["language-switcher__menu"],
                styles[`language-switcher__menu--${align}`],
            )}
        >
            {LOCALES.map((locale) => (
                <button
                    key={locale}
                    type="button"
                    role="menuitemradio"
                    aria-checked={locale === current}
                    lang={locale}
                    onClick={() => {
                        onChoose(locale);
                    }}
                    className={styles["language-switcher__item"]}
                >
                    {LOCALE_NAMES[locale]}
                    {locale === current && (
                        <Check size={CHECK_SIZE} aria-hidden="true" />
                    )}
                </button>
            ))}
        </div>
    );
};
