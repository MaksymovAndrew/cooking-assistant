import { useTranslation } from "react-i18next";

import type { RecipeDetailIngredient } from "types/recipe";

import { useAppDispatch } from "redux/hooks";
import { closeModal } from "redux/slices/uiSlice";

import { BaseModal } from "components/modals/BaseModal";
import { PortionIngredientList } from "components/recipes/PortionIngredientList";

interface CookIngredientsModalProps {
    modalId: string;
    ingredients: RecipeDetailIngredient[];
    portions: number;
}

export const CookIngredientsModal = ({
    modalId,
    ingredients,
    portions,
}: CookIngredientsModalProps) => {
    const { t } = useTranslation("recipes");
    const dispatch = useAppDispatch();

    return (
        <BaseModal
            title={t("recipeDetailsPage.ingredients")}
            onClose={() => {
                dispatch(closeModal(modalId));
            }}
            showCloseButton
        >
            <PortionIngredientList
                ingredients={ingredients}
                portions={portions}
            />
        </BaseModal>
    );
};
