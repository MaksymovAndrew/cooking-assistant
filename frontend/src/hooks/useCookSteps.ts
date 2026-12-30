import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { STEP_PARAM } from "constants/cooking";

import { parseCountParam } from "utils/countParam";

// written straight to the history: a router navigation would ask the server for the same page again
const writeStepToAddress = (step: number) => {
    const params = new URLSearchParams(window.location.search);

    params.set(STEP_PARAM, String(step));
    window.history.replaceState(null, "", `?${params.toString()}`);
};

export const useCookSteps = (stepCount: number) => {
    const searchParams = useSearchParams();
    const [step, setStep] = useState(() =>
        parseCountParam(searchParams.get(STEP_PARAM), stepCount),
    );
    const isFirst = step === 1;
    const isLast = step === stepCount;

    const goTo = (next: number) => {
        setStep(next);
        writeStepToAddress(next);
    };

    return {
        step,
        isFirst,
        isLast,
        goBack: () => {
            if (!isFirst) {
                goTo(step - 1);
            }
        },
        goForward: () => {
            if (!isLast) {
                goTo(step + 1);
            }
        },
    };
};
