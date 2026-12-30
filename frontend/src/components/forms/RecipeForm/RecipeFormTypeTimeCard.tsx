import type React from "react";
import { useTranslation } from "react-i18next";

import type { FormPageKey } from "types/formPage";
import type { RecipeTypeSummary } from "types/recipeType";

import type { useRecipeForm } from "hooks/useRecipeForm";

import { ReferenceSelect } from "components/forms/ReferenceSelect";
import { CookingTimeField } from "components/recipes/CookingTimeField";
import { FormCard } from "components/ui/FormCard";

import { recipeTypeName } from "utils/referenceLabels";

import styles from "./RecipeForm.module.scss";

interface RecipeFormTypeTimeCardProps {
    form: ReturnType<typeof useRecipeForm>;
    allTypes: RecipeTypeSummary[];
    keyPrefix: FormPageKey<"Recipe">;
    idPrefix: string;
}

export const RecipeFormTypeTimeCard: React.FC<RecipeFormTypeTimeCardProps> = ({
    form,
    allTypes,
    keyPrefix,
    idPrefix,
}) => {
    const { t } = useTranslation("recipes");

    return (
        <FormCard>
            <div className={styles["recipe-form__type-time-row"]}>
                <ReferenceSelect
                    id={`${idPrefix}-type`}
                    label={t(`${keyPrefix}.recipeTypeLabel`)}
                    placeholder={t(`${keyPrefix}.recipeTypePlaceholder`)}
                    options={allTypes.map((type) => ({
                        id: type.id,
                        name: recipeTypeName(t, type.type_name),
                    }))}
                    value={form.selectedTypeId}
                    error={form.typeError}
                    onChange={form.setSelectedTypeId}
                />
                <CookingTimeField
                    id={`${idPrefix}-cooking-time`}
                    label={t(`${keyPrefix}.cookingTimeLabel`)}
                    hours={form.cookingHours}
                    minutes={form.cookingMinutes}
                    error={form.cookingTimeError}
                    onHoursChange={form.setCookingHours}
                    onMinutesChange={form.setCookingMinutes}
                />
            </div>
        </FormCard>
    );
};
