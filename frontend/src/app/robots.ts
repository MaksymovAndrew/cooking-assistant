import type { MetadataRoute } from "next";

import { absoluteSiteUrl } from "config/site";
import { LOCALES } from "constants/locales";
import { PRIVATE_PATH_PREFIXES } from "constants/routes";

import { localizePath } from "utils/localePath";

const SITEMAP_PATH = "/sitemap.xml";

// spares crawlers the login redirects; a page kept out only by its noindex must stay readable
const DISALLOWED_PATHS_IN_EVERY_LANGUAGE = LOCALES.flatMap((locale) =>
    PRIVATE_PATH_PREFIXES.map((prefix) => localizePath(prefix, locale)),
);

const robots = (): MetadataRoute.Robots => ({
    rules: {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOWED_PATHS_IN_EVERY_LANGUAGE,
    },
    sitemap: absoluteSiteUrl(SITEMAP_PATH),
});

export default robots;
