import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { useAppDispatch, useAppSelector } from "redux/hooks";
import { selectModalQueue } from "redux/selectors/uiSelectors";
import type { ActiveModal } from "redux/slices/uiSlice";
import { closeModal, MODAL_TYPE } from "redux/slices/uiSlice";

// the offline notice is about the connection, not the page, so it outlives a navigation
const isPageBound = (modal: ActiveModal): boolean =>
    modal.type !== MODAL_TYPE.offline;

interface QueuedOn {
    pathname: string;
    ids: string[];
}

// closes only what was queued before the path changed, so a modal the new page opens on mount stays
export const useCloseModalsOnNavigation = (): void => {
    const pathname = usePathname();
    const queue = useAppSelector(selectModalQueue);
    const dispatch = useAppDispatch();
    const queuedOn = useRef<QueuedOn>({ pathname, ids: [] });

    useEffect(() => {
        if (queuedOn.current.pathname !== pathname) {
            queuedOn.current.ids.forEach((id) => {
                dispatch(closeModal(id));
            });
        }

        queuedOn.current = {
            pathname,
            ids: queue.filter(isPageBound).map((modal) => modal.id),
        };
    }, [pathname, queue, dispatch]);
};
