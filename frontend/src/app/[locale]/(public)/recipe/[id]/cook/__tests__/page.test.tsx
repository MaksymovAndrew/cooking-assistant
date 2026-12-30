import { notFound } from "next/navigation";

import { fetchAsVisitor } from "api/server";

import CookRecipePage, {
    generateMetadata,
} from "app/[locale]/(public)/recipe/[id]/cook/page";

jest.mock("api/server", () => ({ fetchAsVisitor: jest.fn() }));

const mockedFetch = fetchAsVisitor as jest.MockedFunction<
    typeof fetchAsVisitor
>;
const params = Promise.resolve({ locale: "en", id: "7" });

describe("cook recipe page", () => {
    it("should stay out of search results, where the recipe page belongs", async () => {
        mockedFetch.mockResolvedValue(null);

        const metadata = await generateMetadata({ params });

        expect(metadata.robots).toEqual({ index: false, follow: true });
    });

    it("should answer 404 for a recipe that does not exist", async () => {
        mockedFetch.mockResolvedValue(null);

        await expect(CookRecipePage({ params })).rejects.toThrow();
        expect(notFound).toHaveBeenCalled();
    });
});
