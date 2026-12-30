import { KeyRound, MonitorSmartphone, User } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";

import { ROUTES } from "constants/routes";

import { TrashMark } from "components/icons";
import { DeleteAccountButton } from "components/settings/DeleteAccountButton";
import { SettingsRow } from "components/settings/SettingsRow";
import { SettingsSection } from "components/settings/SettingsSection";
import { Button } from "components/ui/Button";
import { LinkButton } from "components/ui/LinkButton";

import type { AccountEmailRowProps } from "./AccountEmailRow";
import { AccountEmailRow } from "./AccountEmailRow";

interface AccountSectionProps extends AccountEmailRowProps {
    onChangePassword: () => void;
    onSignOutEverywhere: () => void;
    onDeleteAccount: () => void;
}

export const AccountSection: React.FC<AccountSectionProps> = ({
    onChangePassword,
    onSignOutEverywhere,
    onDeleteAccount,
    ...emailRow
}) => {
    const { t } = useTranslation("settings");

    return (
        <SettingsSection heading={t("accountSection.heading")}>
            <SettingsRow
                icon={User}
                title={t("accountSection.profileTitle")}
                description={t("accountSection.profileDescription")}
            >
                <LinkButton href={ROUTES.profile} variant="secondary" size="sm">
                    {t("accountSection.openProfileButton")}
                </LinkButton>
            </SettingsRow>
            <AccountEmailRow {...emailRow} />
            <SettingsRow
                icon={KeyRound}
                title={t("accountSection.changePasswordTitle")}
                description={t("accountSection.changePasswordDescription")}
            >
                <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={onChangePassword}
                >
                    {t("accountSection.changePasswordButton")}
                </Button>
            </SettingsRow>
            <SettingsRow
                icon={MonitorSmartphone}
                title={t("accountSection.signOutEverywhereTitle")}
                description={t("accountSection.signOutEverywhereDescription")}
            >
                <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={onSignOutEverywhere}
                >
                    {t("accountSection.signOutEverywhereButton")}
                </Button>
            </SettingsRow>
            <SettingsRow
                icon={TrashMark}
                title={t("accountSection.deleteAccountTitle")}
                description={t("accountSection.deleteAccountDescription")}
                danger
            >
                <DeleteAccountButton onConfirm={onDeleteAccount} />
            </SettingsRow>
        </SettingsSection>
    );
};
