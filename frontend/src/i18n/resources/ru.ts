import auth from "i18n/locales/ru/auth.json";
import calories from "i18n/locales/ru/calories.json";
import catalog from "i18n/locales/ru/catalog.json";
import common from "i18n/locales/ru/common.json";
import dietPreferences from "i18n/locales/ru/dietPreferences.json";
import globalError from "i18n/locales/ru/globalError.json";
import guestLanding from "i18n/locales/ru/guestLanding.json";
import home from "i18n/locales/ru/home.json";
import ingredients from "i18n/locales/ru/ingredients.json";
import menu from "i18n/locales/ru/menu.json";
import news from "i18n/locales/ru/news.json";
import profile from "i18n/locales/ru/profile.json";
import recipes from "i18n/locales/ru/recipes.json";
import settings from "i18n/locales/ru/settings.json";
import shoppingList from "i18n/locales/ru/shoppingList.json";
import stats from "i18n/locales/ru/stats.json";
import tags from "i18n/locales/ru/tags.json";

import { catalogLabels } from "./catalogLabels";
import type { Resources } from "./en";

export const ru: Resources = {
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
