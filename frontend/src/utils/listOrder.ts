import type { MoveDirection } from "types/reorder";

// the item at fromIndex takes the place of the one at toIndex, so a drop on the last row lands last
export const moveTo = <T>(
    list: T[],
    fromIndex: number,
    toIndex: number,
): T[] => {
    const isNoOp = fromIndex === -1 || toIndex === -1 || fromIndex === toIndex;

    if (isNoOp) {
        return list;
    }

    const next = [...list];
    const [moved] = next.splice(fromIndex, 1);

    next.splice(toIndex, 0, moved);

    return next;
};

// a one-place move as a moveTo pair: the item and the neighbour whose place it takes
export const stepMovePair = <T>(
    list: T[],
    item: T,
    direction: MoveDirection,
): [T, T] | null => {
    const index = list.indexOf(item);
    const neighbour = index + direction;
    const isOutOfRange =
        index === -1 || neighbour < 0 || neighbour >= list.length;

    if (isOutOfRange) {
        return null;
    }

    return [item, list[neighbour]];
};
