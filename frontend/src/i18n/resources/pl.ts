import auth from "i18n/locales/pl/auth.json";
import calories from "i18n/locales/pl/calories.json";
import catalog from "i18n/locales/pl/catalog.json";
import common from "i18n/locales/pl/common.json";
import dietPreferences from "i18n/locales/pl/dietPreferences.json";
import globalError from "i18n/locales/pl/globalError.json";
import guestLanding from "i18n/locales/pl/guestLanding.json";
import home from "i18n/locales/pl/home.json";
import ingredients from "i18n/locales/pl/ingredients.json";
import menu from "i18n/locales/pl/menu.json";
import news from "i18n/locales/pl/news.json";
import profile from "i18n/locales/pl/profile.json";
import recipes from "i18n/locales/pl/recipes.json";
import settings from "i18n/locales/pl/settings.json";
import shoppingList from "i18n/locales/pl/shoppingList.json";
import stats from "i18n/locales/pl/stats.json";
import tags from "i18n/locales/pl/tags.json";

import { catalogLabels } from "./catalogLabels";
import type { Resources } from "./en";

export const pl: Resources = {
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
