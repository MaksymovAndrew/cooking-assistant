const WHOLE_NUMBER = /^\d+$/;
const FIRST = 1;

// an address can be typed by hand, so anything but 1..max falls back to the nearest valid count
export const parseCountParam = (value: string | null, max: number): number =>
    value !== null && WHOLE_NUMBER.test(value)
        ? Math.max(FIRST, Math.min(max, Number(value)))
        : FIRST;
