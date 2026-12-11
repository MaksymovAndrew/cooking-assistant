import { act } from "@testing-library/react";

import { selectModalQueue } from "redux/selectors/uiSelectors";
import type { ActiveModal } from "redux/slices/uiSlice";
import { MODAL_TYPE, openModal } from "redux/slices/uiSlice";

import { useCloseModalsOnNavigation } from "hooks/useCloseModalsOnNavigation";

import { setTestLocation } from "test/nextNavigationMock";
import { makeTestStore, renderHookWithStore } from "test/store";

const LOGOUT_MODAL: ActiveModal = { id: "m1", type: MODAL_TYPE.logout };
const OFFLINE_MODAL: ActiveModal = { id: "m2", type: MODAL_TYPE.offline };

const setup = (queue: ActiveModal[]) =>
    renderHookWithStore(
        () => {
            useCloseModalsOnNavigation();
        },
        makeTestStore({ ui: { queue } }),
    );

const navigateTo = (url: string) => {
    act(() => {
        setTestLocation(url);
    });
};

describe("useCloseModalsOnNavigation", () => {
    it("should keep an open modal while the page stays the same", () => {
        const { store } = setup([LOGOUT_MODAL]);

        navigateTo("/test?sort=new");

        expect(selectModalQueue(store.getState())).toEqual([LOGOUT_MODAL]);
    });

    it("should close an open modal when the path changes", () => {
        const { store } = setup([LOGOUT_MODAL]);

        navigateTo("/recipes");

        expect(selectModalQueue(store.getState())).toEqual([]);
    });

    it("should close a modal opened after the first render once the path changes", () => {
        const { store } = setup([]);

        act(() => {
            store.dispatch(openModal({ type: MODAL_TYPE.logout }));
        });
        navigateTo("/recipes");

        expect(selectModalQueue(store.getState())).toEqual([]);
    });

    it("should keep the offline notice across a navigation", () => {
        const { store } = setup([LOGOUT_MODAL, OFFLINE_MODAL]);

        navigateTo("/recipes");

        expect(selectModalQueue(store.getState())).toEqual([OFFLINE_MODAL]);
    });

    it("should keep a modal the new page opens as it arrives", () => {
        const { store } = setup([LOGOUT_MODAL]);

        act(() => {
            setTestLocation("/recipes");
            store.dispatch(openModal({ type: MODAL_TYPE.news }));
        });

        expect(selectModalQueue(store.getState())).toEqual([
            expect.objectContaining({ type: MODAL_TYPE.news }),
        ]);
    });
});
