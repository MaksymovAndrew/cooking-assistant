import { Mail } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";

import { MOBILE_MEDIA_QUERY } from "constants/breakpoints";

import { useMediaQuery } from "hooks/useMediaQuery";

import { Button } from "components/ui/Button";

import styles from "./EmailVerificationBanner.module.scss";

interface EmailVerificationBannerProps {
    onSendEmail: () => void;
    isSendDisabled: boolean;
    onDismiss: () => void;
}

const ICON_SIZE = 17;

export const EmailVerificationBanner: React.FC<
    EmailVerificationBannerProps
> = ({ onSendEmail, isSendDisabled, onDismiss }) => {
    const { t } = useTranslation("home");
    const isMobile = useMediaQuery(MOBILE_MEDIA_QUERY);

    return (
        <div className={styles["email-verification-banner"]} role="status">
            <Mail size={ICON_SIZE} aria-hidden="true" />
            <p className={styles["email-verification-banner__message"]}>
                {t(
                    isMobile
                        ? "emailVerificationBanner.unverifiedMessageShort"
                        : "emailVerificationBanner.unverifiedMessage",
                )}
            </p>
            <div className={styles["email-verification-banner__actions"]}>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={onDismiss}
                >
                    {t("emailVerificationBanner.later")}
                </Button>
                <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={onSendEmail}
                    disabled={isSendDisabled}
                >
                    {t("emailVerificationBanner.sendEmail")}
                </Button>
            </div>
        </div>
    );
};
