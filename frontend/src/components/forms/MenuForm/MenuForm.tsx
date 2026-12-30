import type React from "react";
import { useTranslation } from "react-i18next";

import { ROUTES } from "constants/routes";
import type { FormPageKey } from "types/formPage";
import type { MenuCategory } from "types/menu";

import type { useMenuForm } from "hooks/useMenuForm";

import { RecordForm } from "components/forms/RecordForm";

import { MenuFormFields } from "./MenuFormFields";
import { MenuFormRecipesCard } from "./MenuFormRecipesCard";

interface MenuFormProps {
    form: ReturnType<typeof useMenuForm>;
    categories: MenuCategory[];
    keyPrefix: FormPageKey<"Menu">;
    idPrefix: string;
    submitLabel: string;
    onSubmit: () => void;
}

export const MenuForm: React.FC<MenuFormProps> = ({
    form,
    categories,
    keyPrefix,
    idPrefix,
    submitLabel,
    onSubmit,
}) => {
    const { t } = useTranslation("menu");

    const { selectedRecipes } = form;

    return (
        <RecordForm
            form={form}
            fields={
                <MenuFormFields
                    form={form}
                    categories={categories}
                    keyPrefix={keyPrefix}
                    idPrefix={idPrefix}
                />
            }
            picker={
                <MenuFormRecipesCard
                    form={form}
                    selectedRecipes={selectedRecipes}
                    keyPrefix={keyPrefix}
                />
            }
            summary={t("menuForm.summary", { count: selectedRecipes.length })}
            cancelHref={ROUTES.allMenus}
            cancelLabel={t("menuForm.cancel")}
            submitLabel={submitLabel}
            onSubmit={onSubmit}
            discardCopy={{
                title: t("menuForm.discardTitle"),
                message: t("menuForm.discardMessage"),
                confirmLabel: t("menuForm.discardConfirm"),
                cancelLabel: t("menuForm.discardCancel"),
            }}
        />
    );
};
