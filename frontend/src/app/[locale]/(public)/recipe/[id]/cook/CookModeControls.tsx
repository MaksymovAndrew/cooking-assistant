import { ArrowLeft, ArrowRight, Check, ListChecks } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";

import type { RecipeDetailIngredient } from "types/recipe";

import { useAppDispatch } from "redux/hooks";
import { MODAL_TYPE, openModal } from "redux/slices/uiSlice";

import { useAppRouter } from "hooks/useAppRouter";
import type { useCookSteps } from "hooks/useCookSteps";

import { Button } from "components/ui/Button";

import styles from "./CookModeView.module.scss";

interface CookModeControlsProps {
    ingredients: RecipeDetailIngredient[];
    portions: number;
    recipePath: string;
    steps: ReturnType<typeof useCookSteps>;
    onCook?: () => void;
}

const ICON_SIZE = 18;
const INGREDIENTS_ICON_SIZE = 22;

export const CookModeControls: React.FC<CookModeControlsProps> = ({
    ingredients,
    portions,
    recipePath,
    steps,
    onCook,
}) => {
    const { t } = useTranslation("recipes");
    const dispatch = useAppDispatch();
    const router = useAppRouter();

    const openIngredients = () => {
        dispatch(
            openModal({
                type: MODAL_TYPE.cookIngredients,
                ingredients,
                portions,
            }),
        );
    };

    const finish =
        onCook ??
        (() => {
            router.replace(recipePath);
        });

    return (
        <div className={styles["cook-mode__controls"]}>
            <Button
                variant="ghost"
                className={styles["cook-mode__ingredients-button"]}
                aria-label={t("recipeDetailsPage.ingredients")}
                onClick={openIngredients}
            >
                <ListChecks size={INGREDIENTS_ICON_SIZE} aria-hidden="true" />
            </Button>
            <Button
                variant="secondary"
                className={styles["cook-mode__button"]}
                disabled={steps.isFirst}
                onClick={steps.goBack}
            >
                <ArrowLeft size={ICON_SIZE} aria-hidden="true" />
                {t("cookMode.back")}
            </Button>
            {/* one element for all three labels, so keyboard focus survives the last step */}
            <Button
                className={styles["cook-mode__button"]}
                onClick={steps.isLast ? finish : steps.goForward}
            >
                {steps.isLast ? (
                    <>
                        <Check size={ICON_SIZE} aria-hidden="true" />
                        {t(
                            onCook
                                ? "recipeDetailsPage.cookedIt"
                                : "cookMode.finish",
                        )}
                    </>
                ) : (
                    <>
                        {t("cookMode.next")}
                        <ArrowRight size={ICON_SIZE} aria-hidden="true" />
                    </>
                )}
            </Button>
        </div>
    );
};
