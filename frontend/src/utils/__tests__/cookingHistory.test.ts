import i18next from "i18next";

import type { CookingHistoryItem } from "types/pantryConsumption";

import {
    cookingDayLabel,
    groupCookingsByDay,
    toCookingHistoryItem,
} from "utils/cookingHistory";

const ENTRY = {
    id: 1,
    recipe_id: 5,
    menu_id: null,
    title: "Soup",
    portions: 2,
    photo_key: null,
    cooked_at: new Date(2026, 0, 14, 19, 42).toISOString(),
    undone_at: null,
};

const cookedOn = (id: number, date: Date): CookingHistoryItem => ({
    ...ENTRY,
    id,
    cooked_at: date.toISOString(),
    undoUntil: 0,
});

const dayKey = (...date: [number, number, number]) =>
    new Date(...date).toDateString();

describe("toCookingHistoryItem", () => {
    it("should turn the time left to undo into a deadline on this device's clock", () => {
        expect(
            toCookingHistoryItem({ ...ENTRY, undo_ms_left: 5000 }, 1000),
        ).toEqual({ ...ENTRY, undoUntil: 6000 });
    });

    it("should leave no deadline once the cooking can't be undone", () => {
        expect(
            toCookingHistoryItem({ ...ENTRY, undo_ms_left: 0 }, 1000).undoUntil,
        ).toBe(0);
    });
});

describe("groupCookingsByDay", () => {
    it("should group cookings by the viewer's own calendar day, keeping their order", () => {
        const late = cookedOn(3, new Date(2026, 0, 14, 23, 59));
        const early = cookedOn(2, new Date(2026, 0, 14, 0, 1));
        const dayEarlier = cookedOn(1, new Date(2026, 0, 13, 23, 59));

        expect(groupCookingsByDay([late, early, dayEarlier])).toEqual([
            { key: dayKey(2026, 0, 14), items: [late, early] },
            { key: dayKey(2026, 0, 13), items: [dayEarlier] },
        ]);
    });
});

describe("cookingDayLabel", () => {
    const t = i18next.getFixedT("en", "ingredients");
    const today = dayKey(2026, 0, 1);

    it("should name today and yesterday, even across a new year", () => {
        expect(cookingDayLabel(t, today, today, "en")).toBe("Today");
        expect(cookingDayLabel(t, dayKey(2025, 11, 31), today, "en")).toBe(
            "Yesterday",
        );
    });

    it("should show the year only for a day of another year", () => {
        const spring = dayKey(2026, 4, 20);

        expect(cookingDayLabel(t, dayKey(2026, 4, 4), spring, "en")).toBe(
            "Monday, May 4",
        );
        expect(cookingDayLabel(t, dayKey(2025, 4, 5), spring, "en")).toBe(
            "Monday, May 5, 2025",
        );
    });
});
