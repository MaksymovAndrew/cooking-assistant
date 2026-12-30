import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Pool, PoolClient } from "pg";

import { createPerson } from "./fixtures";
import { createTestPool } from "./testPool";

const APP_ROLE_SQL = readFileSync(
    path.resolve(__dirname, "../../../../deploy/app-role.sql"),
    "utf8",
);
const PERMISSION_DENIED = /permission denied/;
const NOT_THE_OWNER = /must be owner/;

describe("application database role (real Postgres)", () => {
    let owner: Pool;
    let app: PoolClient;

    beforeAll(async () => {
        owner = createTestPool();
        await owner.query(APP_ROLE_SQL);
        app = await owner.connect();
        await app.query("SET ROLE cooking_app");
    });

    afterAll(async () => {
        await app.query("RESET ROLE");
        app.release();
        await owner.end();
    });

    it("should be an ordinary login role with no administrative rights", async () => {
        const { rows } = await owner.query(
            `SELECT rolcanlogin, rolsuper, rolcreatedb, rolcreaterole, rolreplication, rolbypassrls
             FROM pg_roles WHERE rolname = 'cooking_app'`,
        );

        expect(rows).toEqual([
            {
                rolcanlogin: true,
                rolsuper: false,
                rolcreatedb: false,
                rolcreaterole: false,
                rolreplication: false,
                rolbypassrls: false,
            },
        ]);
    });

    it("should read and write every table the migrations create, except their own history", async () => {
        const { rows } = await owner.query(
            `SELECT relname FROM pg_class
             WHERE relnamespace = 'public'::regnamespace AND relkind = 'r'
               AND EXISTS (
                   SELECT 1 FROM unnest(ARRAY['SELECT', 'INSERT', 'UPDATE', 'DELETE']) needed
                   WHERE NOT has_table_privilege('cooking_app', oid, needed)
               )`,
        );

        expect(rows).toEqual([{ relname: "pgmigrations" }]);
    });

    it("should insert, change and delete rows", async () => {
        const personId = await createPerson(owner);
        const title = `type-${randomUUID()}`;

        const added = await app.query<{ id: number }>(
            `INSERT INTO recipe_types (type_name) VALUES ($1) RETURNING id`,
            [title],
        );
        const renamed = await app.query(
            `UPDATE person SET name = 'Renamed' WHERE id = $1`,
            [personId],
        );
        const removed = await app.query(
            `DELETE FROM recipe_types WHERE id = $1`,
            [added.rows[0].id],
        );

        expect(renamed.rowCount).toBe(1);
        expect(removed.rowCount).toBe(1);
    });

    it.each([
        ["create a table", "CREATE TABLE intruder (id int)", PERMISSION_DENIED],
        ["create a schema", "CREATE SCHEMA intruder", PERMISSION_DENIED],
        [
            "create a temporary table",
            "CREATE TEMP TABLE intruder (id int)",
            PERMISSION_DENIED,
        ],
        [
            "change a table",
            "ALTER TABLE recipes ADD COLUMN intruder int",
            NOT_THE_OWNER,
        ],
        ["drop a table", "DROP TABLE recipes", NOT_THE_OWNER],
        ["empty a table", "TRUNCATE recipes CASCADE", PERMISSION_DENIED],
        [
            "read the migration history",
            "SELECT * FROM pgmigrations",
            PERMISSION_DENIED,
        ],
    ])("should not be able to %s", async (_action, sql, refusal) => {
        await expect(app.query(sql)).rejects.toThrow(refusal);
    });

    it("should reach a table a later migration creates without a new grant", async () => {
        const table = `later_${randomUUID().replaceAll("-", "")}`;

        await owner.query(`CREATE TABLE ${table} (id serial PRIMARY KEY)`);

        try {
            const { rows } = await app.query(
                `INSERT INTO ${table} DEFAULT VALUES RETURNING id`,
            );

            expect(rows).toEqual([{ id: 1 }]);
        } finally {
            await owner.query(`DROP TABLE ${table}`);
        }
    });

    it("should change nothing when it is run again", async () => {
        const grants = () =>
            owner.query(
                `SELECT table_name, privilege_type FROM information_schema.role_table_grants
                 WHERE grantee = 'cooking_app' ORDER BY table_name, privilege_type`,
            );
        const before = await grants();

        await owner.query(APP_ROLE_SQL);

        expect((await grants()).rows).toEqual(before.rows);
    });
});
