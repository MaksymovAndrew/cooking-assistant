import { act, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { PAGE_SIZE } from "constants/pagination";
import type { CookingHistoryEntry } from "types/pantryConsumption";

import { API_ROUTES } from "api/endpoints";

import { CookingHistory } from "components/ingredients/CookingHistory";

import {
    byOffset,
    makeAxiosError,
    mockedGet,
    mockedPost,
} from "test/apiClientMock";
import { renderWithProviders } from "test/router";

jest.mock("api/client");

const UNDO_SOUP = "Undo: Tomato soup";
const NOW = new Date(2026, 0, 14, 20, 0);
const MINUTE_MS = 60 * 1000;
const SETTLE_MS = 100;

const SOUP: CookingHistoryEntry = {
    id: 42,
    recipe_id: 5,
    menu_id: null,
    title: "Tomato soup",
    portions: 4,
    photo_key: null,
    cooked_at: new Date(2026, 0, 14, 19, 42).toISOString(),
    undone_at: null,
    undo_ms_left: 0,
};

let entries: CookingHistoryEntry[];

const setup = (initial: CookingHistoryEntry[]) => {
    entries = initial;
    mockedGet.mockImplementation(() =>
        Promise.resolve({ data: { items: entries, total: entries.length } }),
    );

    return renderWithProviders(<CookingHistory />);
};

const setupUser = () =>
    userEvent.setup({
        advanceTimers: (ms) => {
            jest.advanceTimersByTime(ms);
        },
    });

beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(NOW);
});

afterEach(() => {
    jest.useRealTimers();
});

describe("CookingHistory", () => {
    it("should list a cooking under its day with a link back to the recipe", async () => {
        setup([SOUP]);

        const row = await screen.findByRole("listitem");

        expect(screen.getByRole("heading", { name: "Today" })).toBeVisible();
        expect(within(row).getByText("4 portions")).toBeVisible();
        expect(
            within(row).getByRole("link", { name: SOUP.title }),
        ).toHaveAttribute("href", "/recipe/5");
    });

    it("should name a cooked menu as one and link to it", async () => {
        setup([{ ...SOUP, recipe_id: null, menu_id: 9 }]);

        expect(
            await screen.findByRole("link", { name: "Menu: Tomato soup" }),
        ).toHaveAttribute("href", "/menu/9");
    });

    it("should keep a deleted recipe's title without a link", async () => {
        setup([{ ...SOUP, recipe_id: null }]);

        const row = await screen.findByRole("listitem");

        expect(within(row).queryByRole("link")).not.toBeInTheDocument();
        expect(within(row).getByText("Recipe or menu deleted")).toBeVisible();
    });

    it("should undo a recent cooking and mark it undone", async () => {
        mockedPost.mockImplementation(() => {
            entries = [
                { ...SOUP, undone_at: NOW.toISOString(), undo_ms_left: 0 },
            ];

            return Promise.resolve({ data: { message: "ok" } });
        });
        setup([{ ...SOUP, undo_ms_left: MINUTE_MS }]);

        await setupUser().click(
            await screen.findByRole("button", { name: UNDO_SOUP }),
        );

        expect(mockedPost).toHaveBeenCalledWith(
            API_ROUTES.userIngredients.undoCook(SOUP.id),
            undefined,
        );
        expect(
            await screen.findByText("Undone, products returned"),
        ).toBeVisible();
        expect(
            screen.queryByRole("button", { name: UNDO_SOUP }),
        ).not.toBeInTheDocument();
        expect(screen.getByRole("listitem")).toHaveFocus();
    });

    it("should take the undo button away once its time is up", async () => {
        setup([{ ...SOUP, undo_ms_left: MINUTE_MS }]);

        expect(
            await screen.findByRole("button", { name: UNDO_SOUP }),
        ).toBeVisible();

        act(() => {
            jest.advanceTimersByTime(MINUTE_MS);
        });

        expect(
            screen.queryByRole("button", { name: UNDO_SOUP }),
        ).not.toBeInTheDocument();
    });

    it("should refresh the list when the server says it is too late to undo", async () => {
        mockedPost.mockImplementation(() => {
            entries = [SOUP];

            return Promise.reject(makeAxiosError(409, "Too late to undo"));
        });
        const { store } = setup([{ ...SOUP, undo_ms_left: MINUTE_MS }]);

        await setupUser().click(
            await screen.findByRole("button", { name: UNDO_SOUP }),
        );
        await act(async () => {
            await jest.advanceTimersByTimeAsync(SETTLE_MS);
        });

        expect(
            screen.queryByRole("button", { name: UNDO_SOUP }),
        ).not.toBeInTheDocument();
        expect(store.getState().notifications.items[0].message).toBe(
            "Too late to undo",
        );
    });

    it("should send someone who has cooked nothing yet to the recipes", async () => {
        setup([]);

        expect(await screen.findByText("Nothing cooked yet")).toBeVisible();
        expect(
            screen.getByRole("link", { name: "Browse recipes" }),
        ).toHaveAttribute("href", "/all-recipes");
    });

    it("should load older cookings on request", async () => {
        const total = PAGE_SIZE + 1;
        const firstPage = Array.from({ length: PAGE_SIZE }, (_, index) => ({
            ...SOUP,
            id: index + 1,
            title: `Dish ${index + 1}`,
        }));

        mockedGet.mockImplementation((_url: string, config) =>
            Promise.resolve({
                data: {
                    items: byOffset(config) === 0 ? firstPage : [SOUP],
                    total,
                },
            }),
        );
        renderWithProviders(<CookingHistory />);

        await setupUser().click(
            await screen.findByRole("button", { name: "Load more" }),
        );

        expect(await screen.findByText(SOUP.title)).toBeVisible();
    });
});
