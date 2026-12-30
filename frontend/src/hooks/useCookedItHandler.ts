import type { CookRequirement } from "types/pantryConsumption";

import { useAppDispatch } from "redux/hooks";
import { MODAL_TYPE, openModal } from "redux/slices/uiSlice";

interface CookedItTarget {
    recipeId?: number;
    menuId?: number;
    title: string;
    requirements: CookRequirement[];
    caloriesPerPortion: number | null;
    initialPortions?: number;
    returnTo?: string;
    // read off the server-rendered record (isFavourite !== null), not the client session check
    isSignedIn: boolean;
}

// no handler, no button: a guest has no pantry, and a record without ingredients takes nothing
export const useCookedItHandler = ({
    isSignedIn,
    ...target
}: CookedItTarget): (() => void) | undefined => {
    const dispatch = useAppDispatch();

    if (!isSignedIn || target.requirements.length === 0) {
        return undefined;
    }

    return () => {
        dispatch(openModal({ type: MODAL_TYPE.cookedIt, ...target }));
    };
};
