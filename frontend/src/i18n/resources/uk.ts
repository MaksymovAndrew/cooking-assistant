import auth from "i18n/locales/uk/auth.json";
import calories from "i18n/locales/uk/calories.json";
import catalog from "i18n/locales/uk/catalog.json";
import common from "i18n/locales/uk/common.json";
import dietPreferences from "i18n/locales/uk/dietPreferences.json";
import globalError from "i18n/locales/uk/globalError.json";
import guestLanding from "i18n/locales/uk/guestLanding.json";
import home from "i18n/locales/uk/home.json";
import ingredients from "i18n/locales/uk/ingredients.json";
import menu from "i18n/locales/uk/menu.json";
import news from "i18n/locales/uk/news.json";
import profile from "i18n/locales/uk/profile.json";
import recipes from "i18n/locales/uk/recipes.json";
import settings from "i18n/locales/uk/settings.json";
import shoppingList from "i18n/locales/uk/shoppingList.json";
import stats from "i18n/locales/uk/stats.json";
import tags from "i18n/locales/uk/tags.json";

import { catalogLabels } from "./catalogLabels";
import type { Resources } from "./en";

export const uk: Resources = {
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
