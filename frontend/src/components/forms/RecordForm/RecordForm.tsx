import type React from "react";

import { useUnsavedChangesBlocker } from "hooks/useUnsavedChangesBlocker";

import { ConfirmModal } from "components/modals/ConfirmModal";
import { Button } from "components/ui/Button";
import { Link } from "components/ui/Link";

import styles from "./RecordForm.module.scss";

interface RecordFormProps {
    form: {
        attachForm: React.RefCallback<HTMLFormElement>;
        isDirty: boolean;
        isDirtyRef: React.RefObject<boolean>;
    };
    // the two columns; a phone puts the second under the first
    fields: React.ReactNode;
    picker: React.ReactNode;
    summary: string;
    cancelHref: string;
    cancelLabel: string;
    submitLabel: string;
    onSubmit: () => void;
    discardCopy: {
        title: string;
        message: string;
        confirmLabel: string;
        cancelLabel: string;
    };
}

export const RecordForm: React.FC<RecordFormProps> = ({
    form,
    fields,
    picker,
    summary,
    cancelHref,
    cancelLabel,
    submitLabel,
    onSubmit,
    discardCopy,
}) => {
    const { attachForm, isDirty, isDirtyRef } = form;
    const blocker = useUnsavedChangesBlocker(isDirty, isDirtyRef);

    return (
        <form ref={attachForm} className={styles["record-form"]}>
            <div className={styles["record-form__grid"]}>
                <div className={styles["record-form__column"]}>{fields}</div>
                <div className={styles["record-form__column"]}>{picker}</div>
            </div>

            <div className={styles["record-form__summary-bar"]}>
                <span className={styles["record-form__summary-text"]}>
                    {summary}
                </span>
                <div className={styles["record-form__summary-actions"]}>
                    <Link
                        href={cancelHref}
                        className={styles["record-form__cancel"]}
                    >
                        {cancelLabel}
                    </Link>
                    <Button type="button" onClick={onSubmit}>
                        {submitLabel}
                    </Button>
                </div>
            </div>

            {blocker.isBlocked && (
                <ConfirmModal
                    {...discardCopy}
                    confirmVariant="primary"
                    onClose={blocker.reset}
                    onConfirm={blocker.proceed}
                />
            )}
        </form>
    );
};
