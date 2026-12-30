"use client";

import type React from "react";
import { useTranslation } from "react-i18next";

import { PANTRY_TAB } from "constants/pantryTabs";

import { useAppDispatch } from "redux/hooks";
import { MODAL_TYPE, openModal } from "redux/slices/uiSlice";

import { useIngredientCatalog } from "hooks/useIngredientCatalog";
import { usePageTitle } from "hooks/usePageTitle";
import { usePantryTab } from "hooks/usePantryTab";

import { CookingHistory } from "components/ingredients/CookingHistory";
import { IngredientsPageHeader } from "components/ingredients/IngredientsPageHeader";
import { AppShell } from "components/layout/AppShell";
import { SegmentedControl } from "components/ui/SegmentedControl";

import styles from "./page.module.scss";
import { PantryProducts } from "./PantryProducts";

const IngredientsPage: React.FC = () => {
    const { t } = useTranslation("ingredients");
    const dispatch = useAppDispatch();
    const catalog = useIngredientCatalog();
    const { tab, setTab } = usePantryTab();
    const isPantryReady = !catalog.isLoading && !catalog.isError;

    usePageTitle(t("page.heading"));

    return (
        <AppShell>
            <div className={styles["ingredients-page"]}>
                <IngredientsPageHeader
                    count={
                        isPantryReady ? catalog.personIngredients.length : null
                    }
                    onAddIngredient={() => {
                        dispatch(openModal({ type: MODAL_TYPE.addIngredient }));
                    }}
                />

                <div className={styles["ingredients-page__tabs"]}>
                    <SegmentedControl
                        size="lg"
                        label={t("tabs.label")}
                        options={[
                            {
                                value: PANTRY_TAB.products,
                                label: t("tabs.products"),
                            },
                            {
                                value: PANTRY_TAB.cooked,
                                label: t("tabs.cooked"),
                            },
                        ]}
                        value={tab}
                        onChange={setTab}
                    />
                </div>

                {tab === PANTRY_TAB.cooked ? (
                    <CookingHistory />
                ) : (
                    <PantryProducts catalog={catalog} />
                )}
            </div>
        </AppShell>
    );
};

export default IngredientsPage;
