import { act, renderHook } from "@testing-library/react";

import { useIsBefore } from "hooks/useIsBefore";

const NOW = new Date(2026, 0, 14, 12, 0, 0).getTime();

beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(NOW);
});

afterEach(() => {
    jest.useRealTimers();
});

describe("useIsBefore", () => {
    it("should turn false by itself once the deadline passes", () => {
        const { result } = renderHook(() => useIsBefore(NOW + 5000));

        expect(result.current).toBe(true);

        act(() => {
            jest.advanceTimersByTime(4999);
        });

        expect(result.current).toBe(true);

        act(() => {
            jest.advanceTimersByTime(1);
        });

        expect(result.current).toBe(false);
    });

    it("should turn false on time even if the device clock is set back meanwhile", () => {
        const { result } = renderHook(() => useIsBefore(NOW + 5000));

        jest.setSystemTime(NOW - 60_000);
        act(() => {
            jest.advanceTimersByTime(5000);
        });

        expect(result.current).toBe(false);
    });

    it("should be false for a deadline already behind", () => {
        const { result } = renderHook(() => useIsBefore(NOW - 1));

        expect(result.current).toBe(false);
    });
});
