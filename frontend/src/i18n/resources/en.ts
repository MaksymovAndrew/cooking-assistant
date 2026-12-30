import auth from "i18n/locales/en/auth.json";
import calories from "i18n/locales/en/calories.json";
import catalog from "i18n/locales/en/catalog.json";
import common from "i18n/locales/en/common.json";
import dietPreferences from "i18n/locales/en/dietPreferences.json";
import globalError from "i18n/locales/en/globalError.json";
import guestLanding from "i18n/locales/en/guestLanding.json";
import home from "i18n/locales/en/home.json";
import ingredients from "i18n/locales/en/ingredients.json";
import menu from "i18n/locales/en/menu.json";
import news from "i18n/locales/en/news.json";
import profile from "i18n/locales/en/profile.json";
import recipes from "i18n/locales/en/recipes.json";
import settings from "i18n/locales/en/settings.json";
import shoppingList from "i18n/locales/en/shoppingList.json";
import stats from "i18n/locales/en/stats.json";
import tags from "i18n/locales/en/tags.json";

import { catalogLabels } from "./catalogLabels";

export const en = {
    common,
    recipes,
    menu,
    ingredients,
    stats,
    auth,
    home,
    guestLanding,
    globalError,
    news,
    profile,
    settings,
    calories,
    shoppingList,
    dietPreferences,
    tags,
    catalog: catalogLabels(catalog),
};

export type Resources = typeof en;
