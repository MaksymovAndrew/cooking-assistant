-- the role the running backend connects as: it reads and writes rows, and cannot change the schema.
-- Run as the owner (DB_USER) on the app database; safe to repeat. It holds no password: a new role
-- cannot sign in until one is set with \password cooking_app.

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'cooking_app') THEN
        CREATE ROLE cooking_app;
    END IF;

    EXECUTE format('REVOKE CONNECT, TEMPORARY ON DATABASE %I FROM PUBLIC', current_database());
    EXECUTE format('GRANT CONNECT ON DATABASE %I TO cooking_app', current_database());
END
$$;

ALTER ROLE cooking_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;

REVOKE CONNECT ON DATABASE postgres FROM PUBLIC;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;

GRANT USAGE ON SCHEMA public TO cooking_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO cooking_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO cooking_app;

-- the migration history belongs to the owner
REVOKE ALL ON TABLE pgmigrations FROM cooking_app;
REVOKE ALL ON SEQUENCE pgmigrations_id_seq FROM cooking_app;

-- whatever the owner's future migrations create
ALTER DEFAULT PRIVILEGES GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO cooking_app;
ALTER DEFAULT PRIVILEGES GRANT USAGE, SELECT ON SEQUENCES TO cooking_app;
