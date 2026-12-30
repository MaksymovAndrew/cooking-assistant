import { useState } from "react";

import { MAX_COOKED_PORTIONS, MIN_COOKED_PORTIONS } from "constants/cooking";

// quantities and calories are authored per portion, so scaling is a plain multiplier
export const usePortionScaling = () => {
    const [count, setCount] = useState(MIN_COOKED_PORTIONS);

    return {
        count,
        increment: () => {
            setCount((prev) => Math.min(MAX_COOKED_PORTIONS, prev + 1));
        },
        decrement: () => {
            setCount((prev) => Math.max(MIN_COOKED_PORTIONS, prev - 1));
        },
    };
};
