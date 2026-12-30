// runs inside the page: resolves once its content has stopped changing
export const untilStill = (): Promise<void> => {
    const STILL_MS = 500;

    return new Promise((resolve) => {
        const finish = () => {
            observer.disconnect();
            resolve();
        };
        let timer = setTimeout(finish, STILL_MS);
        const observer = new MutationObserver(() => {
            clearTimeout(timer);
            timer = setTimeout(finish, STILL_MS);
        });

        observer.observe(document.body, {
            childList: true,
            characterData: true,
            subtree: true,
        });
    });
};
