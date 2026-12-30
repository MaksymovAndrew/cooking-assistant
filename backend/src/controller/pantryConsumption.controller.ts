import type { RequestHandler } from "express";

import { requestLocale } from "i18n/requestLocale";
import { translateMessage } from "i18n/translate";

import type CookRecord from "application/use-cases/pantry/CookRecord";
import type GetCookingHistory from "application/use-cases/pantry/GetCookingHistory";
import type UndoCooking from "application/use-cases/pantry/UndoCooking";

import { getUserId } from "./requestUser";

interface PantryConsumptionControllerDependencies {
    cookRecord: CookRecord;
    undoCooking: UndoCooking;
    getCookingHistory: GetCookingHistory;
}

export default class PantryConsumptionController {
    private cookRecordUseCase: CookRecord;
    private undoCookingUseCase: UndoCooking;
    private getCookingHistoryUseCase: GetCookingHistory;

    constructor({
        cookRecord,
        undoCooking,
        getCookingHistory,
    }: PantryConsumptionControllerDependencies) {
        this.cookRecordUseCase = cookRecord;
        this.undoCookingUseCase = undoCooking;
        this.getCookingHistoryUseCase = getCookingHistory;
    }

    getCookingHistory: RequestHandler = async (req, res) => {
        const userId = getUserId(req);
        const history = await this.getCookingHistoryUseCase.execute(
            userId,
            req.query,
        );

        res.status(200).json(history);
    };

    cookRecord: RequestHandler = async (req, res) => {
        const userId = getUserId(req);
        const summary = await this.cookRecordUseCase.execute(userId, req.body);

        res.status(201).json(summary);
    };

    undoCooking: RequestHandler<{ consumptionId: string }> = async (
        req,
        res,
    ) => {
        const userId = getUserId(req);

        await this.undoCookingUseCase.execute(userId, req.params.consumptionId);

        res.status(200).json({
            message: translateMessage("cookingUndone", requestLocale(req)),
        });
    };
}
