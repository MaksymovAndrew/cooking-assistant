import { useCallback, useEffect, useRef, useState } from "react";

// a step's field may not be on screen yet when it is asked for, so focus waits for the render
export const useStepFocus = () => {
    const fields = useRef(new Map<number, HTMLTextAreaElement>());
    const [request, setRequest] = useState<{ id: number } | null>(null);

    useEffect(() => {
        if (request) {
            fields.current.get(request.id)?.focus();
        }
    }, [request]);

    const attachField = useCallback(
        (id: number) => (field: HTMLTextAreaElement | null) => {
            if (field) {
                fields.current.set(id, field);
            } else {
                fields.current.delete(id);
            }
        },
        [],
    );

    const focusStep = useCallback((id: number) => {
        setRequest({ id });
    }, []);

    return { attachField, focusStep };
};
