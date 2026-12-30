"use client";

import { useSearchParams } from "next/navigation";
import type React from "react";
import { useTranslation } from "react-i18next";

import { MAX_COOKED_PORTIONS, PORTIONS_PARAM } from "constants/cooking";
import { recipeDetailsPath } from "constants/routes";
import type { RecipeDetails } from "types/recipe";

import { useAppSelector } from "redux/hooks";
import { selectActiveModal } from "redux/selectors/uiSelectors";

import { useCookedItHandler } from "hooks/useCookedItHandler";
import { useCookSteps } from "hooks/useCookSteps";
import { useSideArrowKeys } from "hooks/useSideArrowKeys";
import { useWakeLock } from "hooks/useWakeLock";

import { PortionIngredientList } from "components/recipes/PortionIngredientList";

import { recipeCookRequirements } from "utils/cookPreview";
import { parseCountParam } from "utils/countParam";

import { CookModeControls } from "./CookModeControls";
import { CookModeHeader } from "./CookModeHeader";
import { CookModeStep } from "./CookModeStep";
import styles from "./CookModeView.module.scss";

interface CookModeViewProps {
    recipe: RecipeDetails;
}

// outside AppShell on purpose: no navigation and no expiry or calorie popups while the hands are busy
export const CookModeView: React.FC<CookModeViewProps> = ({ recipe }) => {
    const { t } = useTranslation("recipes");
    const portions = parseCountParam(
        useSearchParams().get(PORTIONS_PARAM),
        MAX_COOKED_PORTIONS,
    );
    const recipePath = recipeDetailsPath(recipe.id);
    const steps = useCookSteps(recipe.steps.length);
    const hasOpenModal = useAppSelector(selectActiveModal) !== null;
    const onCook = useCookedItHandler({
        recipeId: recipe.id,
        title: recipe.title,
        requirements: recipeCookRequirements(recipe.ingredients),
        caloriesPerPortion: recipe.calories_per_portion,
        initialPortions: portions,
        isSignedIn: recipe.isFavourite !== null,
        returnTo: recipePath,
    });

    useWakeLock();
    useSideArrowKeys({
        onLeft: steps.goBack,
        onRight: steps.goForward,
        enabled: !hasOpenModal,
    });

    return (
        <div className={styles["cook-mode"]}>
            <CookModeHeader
                recipe={recipe}
                recipePath={recipePath}
                portions={portions}
            />
            <CookModeStep
                recipe={recipe}
                step={steps.step}
                closingText={t(
                    onCook ? "cookMode.askCooked" : "cookMode.finished",
                )}
            />
            <CookModeControls
                ingredients={recipe.ingredients}
                portions={portions}
                recipePath={recipePath}
                steps={steps}
                onCook={onCook}
            />
            <aside className={styles["cook-mode__ingredients"]}>
                <h2 className={styles["cook-mode__ingredients-title"]}>
                    {t("recipeDetailsPage.ingredients")}
                </h2>
                <PortionIngredientList
                    ingredients={recipe.ingredients}
                    portions={portions}
                />
            </aside>
        </div>
    );
};
