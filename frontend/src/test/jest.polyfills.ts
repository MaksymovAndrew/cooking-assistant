// jsdom answers media queries as a light 1024px desktop; a test that depends on one stubs it
Reflect.deleteProperty(globalThis, "matchMedia");

// jsdom has no object URLs, which the photo picker previews a chosen file through
let objectUrlCount = 0;

Object.assign(URL, {
    createObjectURL: () => {
        objectUrlCount += 1;

        return `blob:test/${objectUrlCount}`;
    },
    revokeObjectURL: () => undefined,
});
