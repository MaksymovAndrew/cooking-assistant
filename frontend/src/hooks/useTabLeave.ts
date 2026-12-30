import type { RefObject } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";

// the key, not a blur: in Safari pressing a button inside also takes focus out, before its click lands
export const useTabLeave = <T extends HTMLElement>(
    ref: RefObject<T | null>,
    handler: () => void,
    enabled = true,
): void => {
    const handlerRef = useRef(handler);

    useLayoutEffect(() => {
        handlerRef.current = handler;
    });

    useEffect(() => {
        if (!enabled) {
            return undefined;
        }

        // on key up focus has already moved
        const handleKeyUp = ({ key }: KeyboardEvent) => {
            const hasLeft = !ref.current?.contains(document.activeElement);

            if (key === "Tab" && hasLeft) {
                handlerRef.current();
            }
        };

        document.addEventListener("keyup", handleKeyUp);

        return () => {
            document.removeEventListener("keyup", handleKeyUp);
        };
    }, [ref, enabled]);
};
