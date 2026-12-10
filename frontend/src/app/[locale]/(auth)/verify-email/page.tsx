"use client";

import { AlertTriangle, MailCheck } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";

import { ROUTES } from "constants/routes";

import { usePageTitle } from "hooks/usePageTitle";
import { useVerifyEmail } from "hooks/useVerifyEmail";

import { AuthLayout } from "components/auth/AuthLayout";
import { PageSpinner } from "components/layout/PageSpinner";
import { EmptyState } from "components/ui/EmptyState";
import { LinkButton } from "components/ui/LinkButton";

const STATUS_TITLE_KEY = {
    success: "verifyEmailPage.successHeading",
    invalid: "verifyEmailPage.invalidHeading",
} as const;

const VerifyEmailPage: React.FC = () => {
    const { t } = useTranslation("auth");
    const { status, isAuthed } = useVerifyEmail();

    usePageTitle(status === "loading" ? null : t(STATUS_TITLE_KEY[status]));

    return (
        <AuthLayout
            tagline={t("verifyEmailPage.tagline")}
            description={t("verifyEmailPage.taglineDescription")}
        >
            {status === "loading" && <PageSpinner />}
            {status === "success" && (
                <EmptyState
                    icon={MailCheck}
                    titleAs="h1"
                    title={t("verifyEmailPage.successHeading")}
                    description={t("verifyEmailPage.successMessage")}
                    action={
                        <LinkButton
                            href={isAuthed ? ROUTES.home : ROUTES.login}
                        >
                            {isAuthed
                                ? t("verifyEmailPage.continueToApp")
                                : t("verifyEmailPage.backToLogin")}
                        </LinkButton>
                    }
                />
            )}
            {status === "invalid" && (
                <EmptyState
                    icon={AlertTriangle}
                    titleAs="h1"
                    title={t("verifyEmailPage.invalidHeading")}
                    description={t("verifyEmailPage.invalidMessage")}
                    action={
                        <LinkButton
                            href={isAuthed ? ROUTES.settings : ROUTES.login}
                        >
                            {isAuthed
                                ? t("verifyEmailPage.goToSettings")
                                : t("verifyEmailPage.backToLogin")}
                        </LinkButton>
                    }
                />
            )}
        </AuthLayout>
    );
};

export default VerifyEmailPage;
