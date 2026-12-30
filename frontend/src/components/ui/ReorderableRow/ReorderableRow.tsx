import { X } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";

import type { MoveDirection } from "types/reorder";

import type { DragRowProps } from "hooks/useDragReorder";

import { GripMark } from "components/icons";
import { MoveButtons } from "components/ui/MoveButtons";

import styles from "./ReorderableRow.module.scss";

interface ReorderableRowProps {
    name: string;
    dragProps: DragRowProps;
    isFirst: boolean;
    isLast: boolean;
    onMove: (direction: MoveDirection) => void;
    onRemove: () => void;
    // what the row shows between its name and its move and remove buttons
    children: React.ReactNode;
}

const REMOVE_ICON_SIZE = 15;
const GRIP_ICON_SIZE = 16;

export const ReorderableRow: React.FC<ReorderableRowProps> = ({
    name,
    dragProps,
    isFirst,
    isLast,
    onMove,
    onRemove,
    children,
}) => {
    const { t } = useTranslation();

    return (
        <div {...dragProps} className={styles["reorderable-row"]}>
            <GripMark
                size={GRIP_ICON_SIZE}
                className={styles["reorderable-row__grip"]}
            />
            <span className={styles["reorderable-row__name"]}>{name}</span>
            <div className={styles["reorderable-row__controls"]}>
                {children}
                <MoveButtons
                    name={name}
                    isFirst={isFirst}
                    isLast={isLast}
                    onMove={onMove}
                />
                <button
                    type="button"
                    aria-label={t("chip.remove", { name })}
                    onClick={onRemove}
                    className={styles["reorderable-row__remove"]}
                >
                    <X size={REMOVE_ICON_SIZE} aria-hidden="true" />
                </button>
            </div>
        </div>
    );
};
