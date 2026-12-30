import type React from "react";

import { useFormFieldAria } from "components/ui/FormField";

import { cx } from "utils/cx";

import styles from "./Textarea.module.scss";

interface TextareaProps extends React.ComponentProps<"textarea"> {
    hasError?: boolean;
    // starts one line tall and follows its text
    autoGrow?: boolean;
}

export const Textarea: React.FC<TextareaProps> = ({
    hasError = false,
    autoGrow = false,
    className,
    ...rest
}) => {
    const fieldAria = useFormFieldAria(rest);
    const classNames = cx(
        styles.textarea,
        autoGrow && styles["textarea--auto-grow"],
        hasError && styles["textarea--error"],
        className,
    );

    return <textarea className={classNames} {...rest} {...fieldAria} />;
};
