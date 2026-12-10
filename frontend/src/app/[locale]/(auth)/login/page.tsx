"use client";

import type React from "react";
import { useTranslation } from "react-i18next";

import { ROUTES } from "constants/routes";

import { useLoginForm } from "hooks/useLoginForm";
import { usePageTitle } from "hooks/usePageTitle";

import { AuthLayout } from "components/auth/AuthLayout";
import { LoginForm } from "components/forms/auth/LoginForm";
import { Link } from "components/ui/Link";

import styles from "app/[locale]/(auth)/AuthPage.module.scss";

const LoginPage: React.FC = () => {
    const { t } = useTranslation("auth");
    const form = useLoginForm();

    usePageTitle(t("loginPage.heading"));

    return (
        <AuthLayout
            tagline={t("loginPage.tagline")}
            description={t("loginPage.taglineDescription")}
        >
            <h1 className={styles["auth-page__heading"]}>
                {t("loginPage.heading")}
            </h1>
            <p className={styles["auth-page__subheading"]}>
                {t("loginPage.subheading")}
            </p>
            <LoginForm
                values={form.values}
                onFieldChange={form.setField}
                loginMode={form.loginMode}
                onModeChange={form.setMode}
                onSubmit={form.handleSubmit}
                submitLabel={t("loginPage.submit")}
                submitError={form.error}
                isLocked={form.isLocked}
                isSubmitting={form.isSubmitting}
                lockoutRemainingMs={form.lockoutRemainingMs}
                lockoutTotalMs={form.lockoutTotalMs}
            />
            <p className={styles["auth-page__footer"]}>
                {t("loginPage.noAccount")}{" "}
                <Link href={ROUTES.registration}>
                    {t("loginPage.registerLink")}
                </Link>
            </p>
        </AuthLayout>
    );
};

export default LoginPage;
