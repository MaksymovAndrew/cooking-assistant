import { isLocale, toLocale } from "constants/locales";

import { SocialCard } from "components/social/SocialCard";
import { getServerTranslation } from "i18n/server";

import { renderSocialImage, socialImageEntry } from "app/socialImage";

interface SiteImageProps {
    params: Promise<{ locale: string }>;
}

export const generateImageMetadata = async ({
    params,
}: {
    params: { locale: string };
}) => {
    const t = await getServerTranslation(toLocale(params.locale));

    return [socialImageEntry(t("appName"))];
};

const SiteSocialImage = async ({ params }: SiteImageProps) => {
    const { locale } = await params;

    // the proxy lets dotted paths through, so "/.env/opengraph-image/card" lands here too
    if (!isLocale(locale)) {
        return new Response(null, { status: 404 });
    }

    const t = await getServerTranslation(locale);

    return renderSocialImage(
        <SocialCard
            appName={t("appName")}
            eyebrow={null}
            title={t("social.tagline")}
            subtitle={null}
            facts={[
                t("nav.recipes"),
                t("nav.menus"),
                t("nav.ingredients"),
                t("nav.shoppingList"),
            ]}
        />,
    );
};

export default SiteSocialImage;
