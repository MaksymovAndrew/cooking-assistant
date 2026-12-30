import type React from "react";

import styles from "./StepNumber.module.scss";

interface StepNumberProps {
    value: number;
}

// an ordered list already reads its numbers out, so the badge stays silent
export const StepNumber: React.FC<StepNumberProps> = ({ value }) => (
    <span className={styles["step-number"]} aria-hidden="true">
        {value}
    </span>
);
