import { Info } from "lucide-react";
import type React from "react";

import { FormCard } from "components/ui/FormCard";

import { cx } from "utils/cx";

import styles from "./PickerCard.module.scss";

interface PickerCardProps {
    title: string;
    countLabel: string;
    // explains the rows below; with it the count moves under the title
    hint?: string;
    picker: React.ReactNode;
    // nothing until something is picked
    selected: React.ReactNode;
    error: string | null;
    reorderHint: string;
}

const HINT_ICON_SIZE = 14;

export const PickerCard: React.FC<PickerCardProps> = ({
    title,
    countLabel,
    hint,
    picker,
    selected,
    error,
    reorderHint,
}) => (
    <FormCard>
        <div
            className={cx(
                styles["picker-card__head"],
                hint && styles["picker-card__head--stacked"],
            )}
        >
            <span className={styles["picker-card__title"]}>{title}</span>
            <span className={styles["picker-card__count"]}>{countLabel}</span>
        </div>
        {hint && (
            <p className={styles["picker-card__hint"]}>
                <Info size={HINT_ICON_SIZE} aria-hidden="true" />
                {hint}
            </p>
        )}

        {picker}

        {selected && (
            <div className={styles["picker-card__selected"]}>{selected}</div>
        )}

        {error && (
            <p className={styles["picker-card__error"]} role="alert">
                {error}
            </p>
        )}

        <p
            className={cx(
                styles["picker-card__hint"],
                styles["picker-card__hint--reorder"],
            )}
        >
            <Info size={HINT_ICON_SIZE} aria-hidden="true" />
            {reorderHint}
        </p>
    </FormCard>
);
