import { parseCountParam } from "utils/countParam";

describe("parseCountParam", () => {
    it.each([
        ["3", 3],
        ["0", 1],
        ["500", 100],
        ["-2", 1],
        ["2.5", 1],
        ["1e3", 1],
        ["soup", 1],
        ["", 1],
        [null, 1],
    ])("should read %p as %p of at most 100", (value, expected) => {
        expect(parseCountParam(value, 100)).toBe(expected);
    });
});
