import { act, renderHook } from "@testing-library/react";

import { useWakeLock } from "hooks/useWakeLock";

const release = jest.fn(() => Promise.resolve());
const request = jest.fn(() => Promise.resolve({ release }));

const returnToTab = async () => {
    await act(async () => {
        document.dispatchEvent(new Event("visibilitychange"));
        await Promise.resolve();
    });
};

const setWakeLock = (wakeLock: { request: () => Promise<unknown> }) => {
    Object.defineProperty(navigator, "wakeLock", {
        configurable: true,
        value: wakeLock,
    });
};

describe("useWakeLock", () => {
    afterEach(() => {
        Reflect.deleteProperty(navigator, "wakeLock");
    });

    it("should keep the screen on, ask again on return to the tab and let go on leaving", async () => {
        setWakeLock({ request });
        const { unmount } = renderHook(() => {
            useWakeLock();
        });

        await returnToTab();

        expect(request).toHaveBeenCalledTimes(2);

        unmount();

        expect(release).toHaveBeenCalledTimes(1);
    });

    it("should let go of a lock granted after the page was left", async () => {
        setWakeLock({ request });
        const { unmount } = renderHook(() => {
            useWakeLock();
        });

        unmount();
        await act(async () => {
            await Promise.resolve();
        });

        expect(release).toHaveBeenCalledTimes(1);
    });

    it("should not fail where the browser refuses or has no such feature", async () => {
        setWakeLock({
            request: () => Promise.reject(new Error("low battery")),
        });
        const { unmount } = renderHook(() => {
            useWakeLock();
        });

        await returnToTab();
        unmount();
        Reflect.deleteProperty(navigator, "wakeLock");

        expect(() =>
            renderHook(() => {
                useWakeLock();
            }),
        ).not.toThrow();
    });
});
