import type React from "react";

import type { RecipeDetails } from "types/recipe";

import type { IngredientAvailability } from "hooks/useIngredientAvailability";

import { CalorieDisclaimer } from "components/recipes/CalorieDisclaimer";
import { RecipeAllergensPanel } from "components/recipes/RecipeAllergensPanel";
import { RecipeIngredientsPanel } from "components/recipes/RecipeIngredientsPanel";
import { RecipeStepsPanel } from "components/recipes/RecipeStepsPanel";
import { RecipeTagsPanel } from "components/recipes/RecipeTagsPanel";

interface RecipeDetailsSecondaryProps {
    recipe: RecipeDetails;
    ingredientsAreaClassName: string;
    descriptionAreaClassName: string;
    availability: IngredientAvailability[];
    haveCount: number;
    missingCount: number;
    portionCount: number;
    onIncrement: () => void;
    onDecrement: () => void;
    allergens: string[];
}

export const RecipeDetailsSecondary: React.FC<RecipeDetailsSecondaryProps> = ({
    recipe,
    ingredientsAreaClassName,
    descriptionAreaClassName,
    availability,
    haveCount,
    missingCount,
    portionCount,
    onIncrement,
    onDecrement,
    allergens,
}) => (
    <>
        <div className={ingredientsAreaClassName}>
            <RecipeIngredientsPanel
                availability={availability}
                haveCount={haveCount}
                missingCount={missingCount}
                isOwner={recipe.isOwner}
                portionCount={portionCount}
                onIncrement={onIncrement}
                onDecrement={onDecrement}
                hasCustomCalories={recipe.calories_override !== null}
            />
            <CalorieDisclaimer />
        </div>
        <div className={descriptionAreaClassName}>
            <RecipeStepsPanel recipe={recipe} portionCount={portionCount} />
            <RecipeAllergensPanel allergens={allergens} />
            {/* null for a guest: tags are the viewer's own */}
            {recipe.tags !== null && (
                <RecipeTagsPanel recipeId={recipe.id} tags={recipe.tags} />
            )}
        </div>
    </>
);
