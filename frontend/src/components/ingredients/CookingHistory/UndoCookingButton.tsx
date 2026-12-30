import { Undo2 } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";

import { useUndoCookingMutation } from "redux/services/pantryConsumptionApi";

import { useIsBefore } from "hooks/useIsBefore";

import { Button } from "components/ui/Button";

import styles from "./CookingHistory.module.scss";

interface UndoCookingButtonProps {
    consumptionId: number;
    title: string;
    undoUntil: number;
    // the button is about to go, so the row takes the focus it had
    onUndone: () => void;
}

const ICON_SIZE = 16;

export const UndoCookingButton: React.FC<UndoCookingButtonProps> = ({
    consumptionId,
    title,
    undoUntil,
    onUndone,
}) => {
    const { t } = useTranslation("ingredients");
    const canUndo = useIsBefore(undoUntil);
    const [undoCooking, { isLoading, isSuccess }] = useUndoCookingMutation();

    if (!canUndo || isSuccess) {
        return null;
    }

    const handleUndo = async () => {
        const result = await undoCooking(consumptionId);

        if ("data" in result) {
            onUndone();
        }
    };

    return (
        <Button
            variant="secondary"
            size="sm"
            loading={isLoading}
            aria-label={t("cookingHistory.undoLabel", { title })}
            className={styles["cooking-history__undo"]}
            onClick={() => {
                void handleUndo();
            }}
        >
            <Undo2 size={ICON_SIZE} aria-hidden="true" />
            {t("cookingHistory.undo")}
        </Button>
    );
};
