import type { BrowserContext, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

import { deleteMenu, deleteRecipe } from "./api";
import { createMenuViaForm, createRecipeViaForm } from "./forms";
import type { LayoutDefects } from "./layoutDefects";
import { findLayoutDefects } from "./layoutDefects";
import { PRIMARY_STORAGE_STATE } from "./sharedAccounts";
import { untilStill } from "./untilStill";

// the longest labels live in different languages, so every page is measured in all of them
const LOCALES = ["en", "pl", "ru", "uk"];
const VIEWPORTS = [
    { width: 320, height: 568 },
    { width: 360, height: 800 },
    { width: 375, height: 812 },
    { width: 1280, height: 800 },
];
const NO_DEFECTS: LayoutDefects = {
    sidewaysScroll: 0,
    spilledText: [],
    wrappedLabels: [],
    emptyTail: 0,
};
const LOADING = "[aria-busy=true], [class*=skeleton]";

const SIGNED_IN_ROUTES = [
    "/",
    "/all-recipes",
    "/all-menus",
    "/my-recipes",
    "/my-menus",
    "/add-recipe",
    "/add-menu",
    "/ingredients",
    "/ingredients?tab=cooked",
    "/stats",
    "/shopping-list",
    "/profile",
    "/profile?tab=dietary",
    "/settings",
];
const GUEST_ROUTES = [
    "/",
    "/login",
    "/registration",
    "/forgot-password",
    "/reset-password",
    "/verify-email",
];

let context: BrowserContext;
let guestContext: BrowserContext;
let page: Page;
let guestPage: Page;
let recipeId: string;
let menuId: string;

test.beforeAll(async ({ browser }) => {
    const recipeTitle = `Slow roasted tomato soup with basil ${Date.now().toString(36)}`;

    context = await browser.newContext({ storageState: PRIMARY_STORAGE_STATE });
    page = await context.newPage();
    guestContext = await browser.newContext();
    guestPage = await guestContext.newPage();

    ({ recipeId } = await createRecipeViaForm(page, {
        title: recipeTitle,
        description: "Created by layout e2e.",
        ingredient: "Tomato",
        cookingHours: "2",
        cookingMinutes: "45",
    }));
    ({ menuId } = await createMenuViaForm(page, {
        title: "Family dinner for a long winter weekend",
        description: "Created by layout e2e.",
        recipeTitle,
    }));
});

test.afterAll(async () => {
    try {
        await deleteMenu(context.request, menuId);
        await deleteRecipe(context.request, recipeId);
    } finally {
        await context.close();
        await guestContext.close();
    }
});

const localized = (locale: string, route: string) =>
    locale === "en" ? route : `/${locale}${route}`;

async function expectSoundLayout(target: Page, route: string): Promise<void> {
    for (const locale of LOCALES) {
        await target.goto(localized(locale, route));
        // a page still waiting for the session is blank, and a blank page has no defects
        await expect(
            target.getByRole("heading", { level: 1 }).first(),
        ).toBeVisible();
        await expect(target.locator(LOADING)).toHaveCount(0);
        // blocks built from the viewer's own data arrive after the page itself
        await target.evaluate(untilStill);
        await target.evaluate(() => document.fonts.ready);

        for (const viewport of VIEWPORTS) {
            await target.setViewportSize(viewport);
            // polled: a resize settles over a few frames
            await expect
                .poll(() => target.evaluate(findLayoutDefects), {
                    message: `${locale} ${route} at ${viewport.width}px`,
                })
                .toEqual(NO_DEFECTS);
        }
    }
}

for (const route of SIGNED_IN_ROUTES) {
    test(`should lay out ${route} soundly for a signed-in viewer`, async () => {
        await expectSoundLayout(page, route);
    });
}

for (const route of GUEST_ROUTES) {
    test(`should lay out ${route} soundly for a guest`, async () => {
        await expectSoundLayout(guestPage, route);
    });
}

test("should lay out the recipe pages soundly", async () => {
    await expectSoundLayout(page, `/recipe/${recipeId}`);
    await expectSoundLayout(page, `/change-recipe/${recipeId}`);
    await expectSoundLayout(page, `/recipe/${recipeId}/cook`);
});

test("should lay out the menu pages soundly", async () => {
    await expectSoundLayout(page, `/menu/${menuId}`);
    await expectSoundLayout(page, `/change-menu/${menuId}`);
});
