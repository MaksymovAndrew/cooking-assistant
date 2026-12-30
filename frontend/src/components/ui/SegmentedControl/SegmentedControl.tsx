import type React from "react";

import { cx } from "utils/cx";

import styles from "./SegmentedControl.module.scss";

export interface SegmentedOption<T extends string> {
    value: T;
    label: string;
}

interface SegmentedControlProps<T extends string> {
    options: readonly SegmentedOption<T>[];
    value: T | null;
    onChange: (value: T) => void;
    label: string;
    // lg switches whole page sections: full width on a phone
    size?: "sm" | "lg";
}

export const SegmentedControl = <T extends string>({
    options,
    value,
    onChange,
    label,
    size = "sm",
}: SegmentedControlProps<T>): React.ReactElement => (
    <div
        role="radiogroup"
        aria-label={label}
        className={cx(
            styles["segmented-control"],
            size === "lg" && styles["segmented-control--lg"],
        )}
    >
        {options.map((option) => {
            const isActive = option.value === value;
            const classNames = cx(
                styles["segmented-control__segment"],
                isActive && styles["segmented-control__segment--active"],
            );

            return (
                <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => {
                        onChange(option.value);
                    }}
                    className={classNames}
                >
                    {option.label}
                </button>
            );
        })}
    </div>
);
