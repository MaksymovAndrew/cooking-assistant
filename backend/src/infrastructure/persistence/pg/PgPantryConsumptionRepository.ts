import type { Pool } from "pg";

import type { PaginatedResult } from "domain/repositories/pagination.types";
import type {
    CookingHistoryPage,
    CookingHistoryRow,
    CookInput,
    CookRequirement,
    CookResult,
    PantryConsumptionRepository,
    UndoCookingResult,
} from "domain/repositories/PantryConsumptionRepository";
import type { RecordSource } from "domain/repositories/recordSource";

import { cook } from "./PgPantryConsumptionRepository.cook";
import { findCookingHistory } from "./PgPantryConsumptionRepository.history";
import { findCookRequirements } from "./PgPantryConsumptionRepository.requirements";
import { undoCooking } from "./PgPantryConsumptionRepository.undo";

export default class PgPantryConsumptionRepository implements PantryConsumptionRepository {
    constructor(private pool: Pool) {}

    async findHistory(
        personId: number,
        page: CookingHistoryPage,
        undoWindowMs: number,
    ): Promise<PaginatedResult<CookingHistoryRow>> {
        return findCookingHistory(this.pool, personId, page, undoWindowMs);
    }

    async findRequirements(source: RecordSource): Promise<CookRequirement[]> {
        return findCookRequirements(this.pool, source);
    }

    async cook(personId: number, input: CookInput): Promise<CookResult> {
        return cook(this.pool, personId, input);
    }

    async undo(
        personId: number,
        consumptionId: number,
        windowMs: number,
    ): Promise<UndoCookingResult> {
        return undoCooking(this.pool, personId, consumptionId, windowMs);
    }
}
