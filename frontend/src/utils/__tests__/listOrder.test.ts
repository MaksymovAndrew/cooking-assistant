import { moveTo, stepMovePair } from "utils/listOrder";

describe("moveTo", () => {
    it("should move an item forward into the drop target's place", () => {
        expect(moveTo(["a", "b", "c", "d"], 0, 3)).toEqual([
            "b",
            "c",
            "d",
            "a",
        ]);
    });

    it("should move an item backward into the drop target's place", () => {
        expect(moveTo(["a", "b", "c", "d"], 3, 1)).toEqual([
            "a",
            "d",
            "b",
            "c",
        ]);
    });

    it("should return the same list for a drop onto itself", () => {
        const list = ["a", "b"];

        expect(moveTo(list, 1, 1)).toBe(list);
    });

    it("should return the same list for a missing index", () => {
        const list = ["a", "b"];

        expect(moveTo(list, -1, 1)).toBe(list);
    });
});

describe("stepMovePair", () => {
    it("should pair the item with its upper neighbour when moving up", () => {
        expect(stepMovePair(["a", "b", "c"], "b", -1)).toEqual(["b", "a"]);
    });

    it("should pair the item with its lower neighbour when moving down", () => {
        expect(stepMovePair(["a", "b", "c"], "b", 1)).toEqual(["b", "c"]);
    });

    it("should swap the item with its neighbour once applied through moveTo", () => {
        const list = ["a", "b", "c"];
        const [from, to] = stepMovePair(list, "a", 1) ?? ["", ""];

        expect(moveTo(list, list.indexOf(from), list.indexOf(to))).toEqual([
            "b",
            "a",
            "c",
        ]);
    });

    it("should return null past either end of the list", () => {
        expect(stepMovePair(["a", "b"], "a", -1)).toBeNull();
        expect(stepMovePair(["a", "b"], "b", 1)).toBeNull();
    });

    it("should return null for an item the list lacks", () => {
        expect(stepMovePair(["a", "b"], "z", 1)).toBeNull();
    });
});
