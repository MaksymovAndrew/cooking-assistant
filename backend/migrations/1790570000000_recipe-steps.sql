-- Up Migration
ALTER TABLE recipes
    ADD COLUMN steps TEXT[] NOT NULL DEFAULT '{}',
    ADD COLUMN description TEXT;

-- numbered lines become steps and the text above the first one the description;
-- a text without numbers becomes one step per line
UPDATE recipes SET
    description = NULLIF(btrim(split.pieces[1], E' \t\r\n'), ''),
    steps = ARRAY(
        SELECT btrim(piece, E' \t\r\n')
        FROM unnest(split.pieces[2:]) WITH ORDINALITY AS line (piece, position)
        WHERE btrim(piece, E' \t\r\n') <> ''
        ORDER BY position
    )
FROM (
    SELECT
        id,
        regexp_split_to_array(
            E'\n' || content,
            CASE
                WHEN E'\n' || content ~ '\n\s*1[.)]\s' THEN '\n\s*\d{1,2}[.)]\s+'
                ELSE '\n'
            END
        ) AS pieces
    FROM recipes
) AS split
WHERE recipes.id = split.id;

-- Down Migration
ALTER TABLE recipes
    DROP COLUMN description,
    DROP COLUMN steps;
