import { readFileSync } from "node:fs";
import path from "node:path";
import type { Pool, PoolClient } from "pg";

import Recipe from "domain/entities/Recipe";

import PgRecipeRepository from "infrastructure/persistence/pg/PgRecipeRepository";

import {
    createIngredient,
    createPerson,
    createUnitMeasurement,
} from "./fixtures";
import { createTestPool } from "./testPool";

const migration = readFileSync(
    path.join(__dirname, "../../../migrations/1790570000000_recipe-steps.sql"),
    "utf8",
);
const backfill = /UPDATE recipes SET[\s\S]*?;/.exec(migration)?.[0] ?? "";

interface RecipeText {
    description: string | null;
    steps: string[];
}

describe("recipe steps migration", () => {
    let pool: Pool;
    let client: PoolClient;
    let personId: number;

    beforeAll(async () => {
        pool = createTestPool();
        personId = await createPerson(pool);
    });

    // the backfill rewrites every recipe, so it never leaves this transaction
    beforeEach(async () => {
        client = await pool.connect();
        await client.query("BEGIN");
    });

    afterEach(async () => {
        await client.query("ROLLBACK");
        client.release();
    });

    afterAll(async () => {
        await pool.end();
    });

    const backfilled = async (content: string): Promise<RecipeText> => {
        const inserted = await client.query<{ id: number }>(
            `INSERT INTO recipes (title, content, person_id) VALUES ('Soup', $1, $2) RETURNING id`,
            [content, personId],
        );

        await client.query(backfill);

        const result = await client.query<RecipeText>(
            `SELECT description, steps FROM recipes WHERE id = $1`,
            [inserted.rows[0].id],
        );

        return result.rows[0];
    };

    it("should turn numbered lines into steps and the text above them into the description", async () => {
        expect(
            await backfilled(
                "Thick and soft.\n\n1. Whisk 2.5 cups of milk.\n2) Rest it.\r\n   10 minutes is enough.\n\n3. Fry.",
            ),
        ).toEqual({
            description: "Thick and soft.",
            steps: [
                "Whisk 2.5 cups of milk.",
                "Rest it.\r\n   10 minutes is enough.",
                "Fry.",
            ],
        });
    });

    it("should leave the description empty when the text starts with a number", async () => {
        expect(await backfilled("1. Chop.\n2. Boil.")).toEqual({
            description: null,
            steps: ["Chop.", "Boil."],
        });
    });

    it("should turn a text without numbers into one step per line", async () => {
        expect(await backfilled("Soften the onion.\n\n  Add eggs. ")).toEqual({
            description: null,
            steps: ["Soften the onion.", "Add eggs."],
        });
    });

    it("should read back the text a saved recipe leaves for the previous release", async () => {
        const unitId = await createUnitMeasurement(pool);
        const ingredientId = await createIngredient(pool, unitId);
        const saved = {
            description: "A family one.",
            steps: ["Chop.", "Boil."],
        };
        const { id } = await new PgRecipeRepository(pool).create(
            Recipe.forCreation({
                ...saved,
                title: "Soup",
                language: "en",
                person_id: personId,
                ingredients: [
                    { id: ingredientId, quantity_recipe_ingredients: 1 },
                ],
            }),
        );
        const stored = await client.query<{ content: string }>(
            `SELECT content FROM recipes WHERE id = $1`,
            [id],
        );

        expect(await backfilled(stored.rows[0].content)).toEqual(saved);
    });
});
