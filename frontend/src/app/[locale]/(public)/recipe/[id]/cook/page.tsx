import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { toLocale } from "constants/locales";

import { loadRecipe } from "app/[locale]/(public)/recipe/[id]/loadRecipe";

import { CookModeView } from "./CookModeView";

interface CookRecipePageProps {
    params: Promise<{ locale: string; id: string }>;
}

// the recipe page is the one to find in a search; this is a view of the same text
export const generateMetadata = async ({
    params,
}: CookRecipePageProps): Promise<Metadata> => {
    const { id, locale } = await params;
    const recipe = await loadRecipe(id, toLocale(locale));

    return {
        title: recipe?.title,
        robots: { index: false, follow: true },
    };
};

const CookRecipePage = async ({ params }: CookRecipePageProps) => {
    const { id, locale } = await params;
    const recipe = await loadRecipe(id, toLocale(locale));

    if (!recipe || recipe.steps.length === 0) {
        notFound();
    }

    return <CookModeView recipe={recipe} />;
};

export default CookRecipePage;
