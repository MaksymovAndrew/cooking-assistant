import type { TFunction } from "i18next";

import type {
    CookingHistoryEntry,
    CookingHistoryItem,
} from "types/pantryConsumption";

import { formatDate } from "utils/intlFormat";

export interface CookingDay {
    // the viewer's own calendar day, as Date.toDateString() writes it
    key: string;
    items: CookingHistoryItem[];
}

const TIME_OPTIONS: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
};

const DAY_OPTIONS: Intl.DateTimeFormatOptions = {
    weekday: "long",
    day: "numeric",
    month: "long",
};

export const toCookingHistoryItem = (
    { undo_ms_left, ...entry }: CookingHistoryEntry,
    receivedAt: number,
): CookingHistoryItem => ({
    ...entry,
    undoUntil: undo_ms_left > 0 ? receivedAt + undo_ms_left : 0,
});

export const groupCookingsByDay = (
    items: CookingHistoryItem[],
): CookingDay[] => {
    const days = new Map<string, CookingHistoryItem[]>();

    for (const item of items) {
        const key = new Date(item.cooked_at).toDateString();

        days.set(key, [...(days.get(key) ?? []), item]);
    }

    return [...days].map(([key, dayItems]) => ({ key, items: dayItems }));
};

const dayBefore = (dayKey: string): string => {
    const day = new Date(dayKey);

    day.setDate(day.getDate() - 1);

    return day.toDateString();
};

export const cookingDayLabel = (
    t: TFunction<"ingredients">,
    dayKey: string,
    todayKey: string,
    locale: string,
): string => {
    if (dayKey === todayKey) {
        return t("cookingHistory.today");
    }

    if (dayKey === dayBefore(todayKey)) {
        return t("cookingHistory.yesterday");
    }

    const isThisYear =
        new Date(dayKey).getFullYear() === new Date(todayKey).getFullYear();

    return formatDate(
        dayKey,
        locale,
        isThisYear ? DAY_OPTIONS : { ...DAY_OPTIONS, year: "numeric" },
    );
};

export const formatCookingTime = (cookedAt: string, locale: string): string =>
    formatDate(cookedAt, locale, TIME_OPTIONS);
