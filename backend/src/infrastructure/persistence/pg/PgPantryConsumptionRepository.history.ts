import type { Pool } from "pg";

import { PAGINATION } from "constants/pagination";
import type { PaginatedResult } from "domain/repositories/pagination.types";
import type {
    CookingHistoryPage,
    CookingHistoryRow,
} from "domain/repositories/PantryConsumptionRepository";

import { extractPaginatedRows } from "./pagination";

interface CookingHistoryQueryRow extends CookingHistoryRow {
    total_count: number;
}

export async function findCookingHistory(
    pool: Pool,
    personId: number,
    page: CookingHistoryPage,
    undoWindowMs: number,
): Promise<PaginatedResult<CookingHistoryRow>> {
    const result = await pool.query<CookingHistoryQueryRow>(
        `SELECT pc.id, pc.recipe_id, pc.menu_id, pc.title, pc.portions,
                COALESCE(r.photo_key, m.photo_key) AS photo_key,
                pc.cooked_at, pc.undone_at,
                CASE WHEN pc.undone_at IS NULL THEN GREATEST(
                    $2::float8 - EXTRACT(EPOCH FROM now() - pc.cooked_at) * 1000, 0
                )::int ELSE 0 END AS undo_ms_left,
                COUNT(*) OVER()::int AS total_count
         FROM pantry_consumptions pc
         LEFT JOIN recipes r ON r.id = pc.recipe_id
         LEFT JOIN menu m ON m.menu_id = pc.menu_id
         WHERE pc.person_id = $1
         ORDER BY pc.cooked_at DESC, pc.id DESC
         LIMIT $3 OFFSET $4`,
        [
            personId,
            undoWindowMs,
            page.limit ?? PAGINATION.DEFAULT_LIMIT,
            page.offset ?? PAGINATION.DEFAULT_OFFSET,
        ],
    );

    return extractPaginatedRows(result.rows);
}
