export interface LayoutDefects {
    sidewaysScroll: number;
    spilledText: string[];
    wrappedLabels: string[];
    emptyTail: number;
}

// runs inside the page, so it can only use what it declares itself
export function findLayoutDefects(): LayoutDefects {
    // rounding and font hinting move an edge by a pixel without anyone seeing it
    const TOLERANCE_PX = 1.5;
    // the bottom padding every page keeps below its content
    const PAGE_PADDING_PX = 48;
    // a card can be one big button, and the sentences on it are meant to wrap
    const LONGEST_LABEL = 60;
    const HIDDEN = "[aria-hidden=true], [class*=sr-only], script, style";
    const ONE_LINE_LABELS =
        "button, [role=tab], th, [class*=chip], [class*=badge], [class*=pill]";
    const CONTENT = "main, main *, footer, footer *";
    const root = document.documentElement;

    const isShown = (el: Element) => {
        const { width, height } = el.getBoundingClientRect();
        const { visibility, clipPath } = getComputedStyle(el);
        const hasSize = width > 1 && height > 1;

        return hasSize && visibility !== "hidden" && clipPath === "none";
    };

    const isLabel = (text: string) => text.length <= LONGEST_LABEL;

    const isBox = (el: Element) => {
        const { backgroundColor, borderTopWidth } = getComputedStyle(el);

        return (
            backgroundColor !== "rgba(0, 0, 0, 0)" ||
            parseFloat(borderTopWidth) > 0
        );
    };

    const clips = (el: Element) => getComputedStyle(el).overflowX !== "visible";

    // the box a reader sees the text in, or null when something in between cuts it off on purpose
    const visualBox = (start: Element): Element | null => {
        for (
            let el: Element | null = start;
            el && el !== document.body;
            el = el.parentElement
        ) {
            if (clips(el)) {
                return null;
            }

            if (isBox(el)) {
                return el;
            }
        }

        return null;
    };

    const spilledText: string[] = [];
    const wrappedLabels: string[] = [];
    const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
    );

    while (walker.nextNode()) {
        const text = walker.currentNode.textContent?.trim();
        const el = walker.currentNode.parentElement;

        if (!text || !el || el.closest(HIDDEN) || !isShown(el)) {
            continue;
        }

        const range = document.createRange();

        range.selectNodeContents(walker.currentNode);

        const lines = [...range.getClientRects()].filter((r) => r.width > 0);
        const box = visualBox(el)?.getBoundingClientRect();
        const spills = lines.some(
            (line) =>
                box &&
                (line.right > box.right + TOLERANCE_PX ||
                    line.left < box.left - TOLERANCE_PX ||
                    line.bottom > box.bottom + TOLERANCE_PX),
        );

        if (spills) {
            spilledText.push(text);
        }

        const rows = new Set(lines.map((line) => Math.round(line.top)));

        if (rows.size > 1 && isLabel(text) && el.closest(ONE_LINE_LABELS)) {
            wrappedLabels.push(text);
        }
    }

    const contentBottom = Math.max(
        ...[...document.querySelectorAll(CONTENT)]
            .filter(isShown)
            .map((el) => el.getBoundingClientRect().bottom + scrollY),
    );
    const tail = root.scrollHeight - Math.max(contentBottom, innerHeight);

    return {
        sidewaysScroll: Math.max(0, root.scrollWidth - root.clientWidth),
        spilledText,
        wrappedLabels,
        emptyTail: tail > PAGE_PADDING_PX + TOLERANCE_PX ? tail : 0,
    };
}
