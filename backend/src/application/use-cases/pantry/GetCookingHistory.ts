import { COOKING_UNDO_WINDOW_MS } from "constants/cooking";
import type { PaginatedResult } from "domain/repositories/pagination.types";
import type {
    CookingHistoryRow,
    PantryConsumptionRepository,
} from "domain/repositories/PantryConsumptionRepository";

import { idSchema } from "application/validation/common.schemas";
import { cookingHistorySchema } from "application/validation/pantry.schemas";
import { validate } from "application/validation/validate";

export default class GetCookingHistory {
    constructor(
        private pantryConsumptionRepository: Pick<
            PantryConsumptionRepository,
            "findHistory"
        >,
    ) {}

    async execute(
        personId: string | number,
        query: unknown,
    ): Promise<PaginatedResult<CookingHistoryRow>> {
        const validPersonId = validate(idSchema, personId);
        const page = validate(cookingHistorySchema, query);

        return this.pantryConsumptionRepository.findHistory(
            validPersonId,
            page,
            COOKING_UNDO_WINDOW_MS,
        );
    }
}
