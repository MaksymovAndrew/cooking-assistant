import { X } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";

import type { RecipeDetails } from "types/recipe";

import { Link } from "components/ui/Link";

import styles from "./CookModeView.module.scss";

interface CookModeHeaderProps {
    recipe: RecipeDetails;
    recipePath: string;
    portions: number;
}

const CLOSE_ICON_SIZE = 22;

export const CookModeHeader: React.FC<CookModeHeaderProps> = ({
    recipe,
    recipePath,
    portions,
}) => {
    const { t } = useTranslation("recipes");

    return (
        <header className={styles["cook-mode__header"]}>
            {/* replace: Back from the recipe must not reopen the cooking view */}
            <Link
                href={recipePath}
                replace
                aria-label={t("cookMode.close")}
                className={styles["cook-mode__close"]}
            >
                <X size={CLOSE_ICON_SIZE} aria-hidden="true" />
            </Link>
            <h1 className={styles["cook-mode__title"]} lang={recipe.language}>
                {recipe.title}
            </h1>
            <span className={styles["cook-mode__portions"]}>
                {t("ingredients:cookingHistory.portions", { count: portions })}
            </span>
        </header>
    );
};
