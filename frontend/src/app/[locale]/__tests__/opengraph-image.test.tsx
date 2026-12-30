import { render, screen } from "@testing-library/react";
import { ImageResponse } from "next/og";

import SiteSocialImage from "app/[locale]/opengraph-image";

jest.mock("next/og", () => ({ ImageResponse: jest.fn() }));

const openImage = (locale: string) =>
    SiteSocialImage({ params: Promise.resolve({ locale }) });

describe("site preview image", () => {
    it.each([
        ["en", "Recipes, menus and your pantry in one kitchen"],
        ["pl", "Przepisy, jadłospisy i twoja spiżarnia w jednej kuchni"],
        ["ru", "Рецепты, меню и продукты в одном месте"],
        ["uk", "Рецепти, меню й продукти в одному місці"],
    ])("should show the app's card in %s", async (locale, tagline) => {
        await openImage(locale);
        const [card] = jest.mocked(ImageResponse).mock.calls[0];

        render(card);

        expect(screen.getByText(tagline)).toBeInTheDocument();
    });

    it("should answer 404 for an address that is not a language", async () => {
        const response = await openImage(".env");

        expect(response.status).toBe(404);
        expect(ImageResponse).not.toHaveBeenCalled();
    });
});
