import { ERROR_CODES } from "constants/errorCodes";
import { FIELD_LIMITS } from "constants/fieldLimits";
import Recipe from "domain/entities/Recipe";
import { ValidationError } from "domain/errors/AppError";

import CreateRecipe from "application/use-cases/recipes/CreateRecipe";

import { catchError } from "test/helpers/assertions";

function makeInput(overrides = {}) {
    return {
        title: "Tomato soup",
        description: null,
        steps: ["Boil tomatoes with stock"],
        language: "pl",
        person_id: 7,
        ingredients: [{ id: 3, quantity: 2 }],
        type_id: 1,
        cooking_time: 30,
        ...overrides,
    };
}

function setup() {
    const recipeRepository = { create: jest.fn() };
    const ingredientRepository = { findExistingIds: jest.fn() };
    const recipeTypeRepository = { exists: jest.fn().mockResolvedValue(true) };
    const useCase = new CreateRecipe(
        recipeRepository,
        ingredientRepository,
        recipeTypeRepository,
    );

    return {
        useCase,
        recipeRepository,
        ingredientRepository,
        recipeTypeRepository,
    };
}

describe("CreateRecipe", () => {
    it("should create a recipe entity and return the repository result", async () => {
        const { useCase, recipeRepository, ingredientRepository } = setup();
        const input = makeInput();
        const createdRecipe = { id: 12, ...input };

        ingredientRepository.findExistingIds.mockResolvedValue([3]);
        recipeRepository.create.mockResolvedValue(createdRecipe);

        const result = await useCase.execute(input);
        const [recipe] = recipeRepository.create.mock.calls[0] as [Recipe];

        expect(recipe).toBeInstanceOf(Recipe);
        expect(recipe).toMatchObject({
            title: input.title,
            description: input.description,
            steps: input.steps,
            person_id: input.person_id,
            ingredients: [{ id: 3, quantity_recipe_ingredients: 2 }],
            type_id: input.type_id,
            cooking_time: input.cooking_time,
        });
        expect(recipeRepository.create).toHaveBeenCalledWith(recipe);
        expect(result).toEqual(createdRecipe);
    });

    it("should trim the text and store a blank description as none", async () => {
        const { useCase, recipeRepository, ingredientRepository } = setup();

        ingredientRepository.findExistingIds.mockResolvedValue([3]);

        await useCase.execute(
            makeInput({ description: "  ", steps: [" Chop. ", "Boil."] }),
        );
        const [recipe] = recipeRepository.create.mock.calls[0] as [Recipe];

        expect(recipe).toMatchObject({
            description: null,
            steps: ["Chop.", "Boil."],
        });
    });

    it.each([
        [
            "more steps than a recipe holds",
            {
                steps: Array.from(
                    { length: FIELD_LIMITS.MAX_RECIPE_STEPS + 1 },
                    () => "Stir.",
                ),
            },
        ],
        [
            "a step longer than its limit",
            { steps: ["a".repeat(FIELD_LIMITS.RECIPE_STEP_LENGTH + 1)] },
        ],
        ["a blank step", { steps: ["Chop.", " "] }],
        [
            "a description longer than its limit",
            {
                description: "a".repeat(
                    FIELD_LIMITS.RECIPE_DESCRIPTION_LENGTH + 1,
                ),
            },
        ],
    ])("should refuse %s without creating it", async (_, overrides) => {
        const { useCase, recipeRepository } = setup();

        const error = await catchError(useCase.execute(makeInput(overrides)));

        expect(error).toMatchObject({
            status: 400,
            code: ERROR_CODES.VALIDATION_ERROR,
        });
        expect(recipeRepository.create).not.toHaveBeenCalled();
    });

    it("should accept a manual calorie override", async () => {
        const { useCase, recipeRepository, ingredientRepository } = setup();

        ingredientRepository.findExistingIds.mockResolvedValue([3]);

        await useCase.execute(makeInput({ calories_override: 500 }));
        const [recipe] = recipeRepository.create.mock.calls[0] as [Recipe];

        expect(recipe).toMatchObject({ calories_override: 500 });
    });

    it("should throw a 400 ValidationError when ingredient ids are duplicated", async () => {
        const { useCase, recipeRepository } = setup();

        const error = await catchError(
            useCase.execute(
                makeInput({
                    ingredients: [
                        { id: 3, quantity: 2 },
                        { id: 3, quantity: 1 },
                    ],
                }),
            ),
        );

        expect(error).toBeAppError(
            ValidationError,
            ERROR_CODES.VALIDATION_ERROR,
            400,
            "ingredients: Must not repeat",
        );
        expect(recipeRepository.create).not.toHaveBeenCalled();
    });

    it("should throw a 400 ValidationError and not create when input is invalid", async () => {
        const { useCase, recipeRepository } = setup();

        const error = await catchError(
            useCase.execute(makeInput({ ingredients: [] })),
        );

        expect(error).toBeAppError(
            ValidationError,
            ERROR_CODES.RECIPE_INGREDIENTS_EMPTY,
            400,
        );
        expect(recipeRepository.create).not.toHaveBeenCalled();
    });

    it("should throw a 400 ValidationError when an ingredient does not exist", async () => {
        const { useCase, recipeRepository, ingredientRepository } = setup();

        ingredientRepository.findExistingIds.mockResolvedValue([]);

        const error = await catchError(useCase.execute(makeInput()));

        expect(error).toBeAppError(
            ValidationError,
            ERROR_CODES.RECIPE_INGREDIENTS_NOT_EXIST,
            400,
        );
        expect(recipeRepository.create).not.toHaveBeenCalled();
    });

    it("should throw a 400 ValidationError when the language is missing", async () => {
        const { useCase, recipeRepository } = setup();

        const error = await catchError(
            useCase.execute(makeInput({ language: undefined })),
        );

        expect(error).toBeAppError(
            ValidationError,
            ERROR_CODES.VALIDATION_ERROR,
            400,
            "language: Required",
        );
        expect(recipeRepository.create).not.toHaveBeenCalled();
    });

    it("should throw a 400 ValidationError for a recipe type that does not exist without creating the recipe", async () => {
        const {
            useCase,
            recipeRepository,
            ingredientRepository,
            recipeTypeRepository,
        } = setup();

        ingredientRepository.findExistingIds.mockResolvedValue([3]);
        recipeTypeRepository.exists.mockResolvedValue(false);

        const error = await catchError(useCase.execute(makeInput()));

        expect(error).toBeAppError(
            ValidationError,
            ERROR_CODES.RECIPE_TYPE_NOT_EXIST,
            400,
        );
        expect(recipeTypeRepository.exists).toHaveBeenCalledWith(1);
        expect(recipeRepository.create).not.toHaveBeenCalled();
    });

    it("should not look the recipe type up when none is given", async () => {
        const { useCase, ingredientRepository, recipeTypeRepository } = setup();

        ingredientRepository.findExistingIds.mockResolvedValue([3]);

        await useCase.execute(makeInput({ type_id: undefined }));

        expect(recipeTypeRepository.exists).not.toHaveBeenCalled();
    });
});
