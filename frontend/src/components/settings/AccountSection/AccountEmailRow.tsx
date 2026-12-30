import { Mail } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";

import { SettingsRow } from "components/settings/SettingsRow";
import { Button } from "components/ui/Button";
import { Chip } from "components/ui/Chip";

import styles from "./AccountSection.module.scss";

export interface AccountEmailRowProps {
    email: string;
    emailVerified: boolean;
    onResendVerification: () => void;
    isResendDisabled: boolean;
}

export const AccountEmailRow: React.FC<AccountEmailRowProps> = ({
    email,
    emailVerified,
    onResendVerification,
    isResendDisabled,
}) => {
    const { t } = useTranslation("settings");

    return (
        <SettingsRow
            icon={Mail}
            title={t("accountSection.emailTitle")}
            value={email}
        >
            <div className={styles["account-section__email-controls"]}>
                {emailVerified ? (
                    <Chip variant="success">
                        {t("accountSection.verifiedBadge")}
                    </Chip>
                ) : (
                    <>
                        <Chip variant="warning">
                            {t("accountSection.unverifiedBadge")}
                        </Chip>
                        <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={onResendVerification}
                            disabled={isResendDisabled}
                        >
                            {t("accountSection.sendEmailButton")}
                        </Button>
                    </>
                )}
            </div>
        </SettingsRow>
    );
};
