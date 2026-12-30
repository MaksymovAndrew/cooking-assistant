import { useEffect, useState } from "react";

// true until this device's clock reaches the deadline, then re-renders without it
export const useIsBefore = (deadline: number): boolean => {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const msLeft = deadline - Date.now();

        if (msLeft <= 0) {
            return undefined;
        }

        const timer = setTimeout(() => {
            // not the clock: a timer may fire a moment before the clock gets there
            setNow(deadline);
        }, msLeft);

        return () => {
            clearTimeout(timer);
        };
    }, [deadline]);

    return now < deadline;
};
