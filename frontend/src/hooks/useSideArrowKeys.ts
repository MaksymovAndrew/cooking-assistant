import { useEffect, useLayoutEffect, useRef } from "react";

interface SideArrowHandlers {
    onLeft: () => void;
    onRight: () => void;
    enabled: boolean;
}

// with a modifier the arrows belong to the browser: Alt+Left is its Back
const hasModifier = (event: KeyboardEvent): boolean =>
    [event.altKey, event.ctrlKey, event.metaKey, event.shiftKey].some(Boolean);

export const useSideArrowKeys = (handlers: SideArrowHandlers): void => {
    // read through a ref so fresh handlers each render don't re-subscribe
    const handlersRef = useRef(handlers);

    useLayoutEffect(() => {
        handlersRef.current = handlers;
    });

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            const { enabled, onLeft, onRight } = handlersRef.current;

            if (!enabled || hasModifier(event)) {
                return;
            }

            if (event.key === "ArrowLeft") {
                onLeft();
            }

            if (event.key === "ArrowRight") {
                onRight();
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);
};
