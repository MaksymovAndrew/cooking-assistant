import { useEffect } from "react";

// keeps the screen on; a browser without the API, or one that refuses, just dims as usual
export const useWakeLock = (): void => {
    useEffect(() => {
        if (!("wakeLock" in navigator)) {
            return undefined;
        }

        let sentinel: WakeLockSentinel | null = null;
        let isActive = true;

        const release = (lock: WakeLockSentinel | null) => {
            lock?.release().catch(() => undefined);
        };

        const request = async () => {
            const lock = await navigator.wakeLock.request("screen");

            // the page can be left while the request is pending
            if (isActive) {
                sentinel = lock;
            } else {
                release(lock);
            }
        };

        // the browser drops the lock with the tab, so coming back asks again
        const requestWhenVisible = () => {
            if (document.visibilityState === "visible") {
                request().catch(() => undefined);
            }
        };

        requestWhenVisible();
        document.addEventListener("visibilitychange", requestWhenVisible);

        return () => {
            isActive = false;
            document.removeEventListener(
                "visibilitychange",
                requestWhenVisible,
            );
            release(sentinel);
        };
    }, []);
};
