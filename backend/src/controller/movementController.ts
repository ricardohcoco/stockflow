import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError.js";
import { productIdSchema } from "../schemas/productSchema.js";
import { createMovementSchema } from "../schemas/movementSchema.js";
import { registerStockMovement, listProductMovements } from "../services/movementService.js";

export async function createStockMovement(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.userId;

        if (!userId) {
            throw new AppError(
                "Usuário não autenticado.",
                401
            );
        }

        const idValidation = productIdSchema.safeParse(
            req.params.id
        );

        if (!idValidation.success) {
            throw new AppError(
                "ID do produto inválido.",
                400
            );
        }

        const bodyValidation = createMovementSchema.safeParse(
            req.body
        );

        if (!bodyValidation.success) {
            res.status(400).json({
                message: "Dados inválidos.",
                errors: bodyValidation.error.issues.map(
                    (issue) => ({
                        field: issue.path.join("."),
                        message: issue.message,
                    })
                ),
            });
            return;
        }

        const result = await registerStockMovement(
            userId,
            idValidation.data,
            bodyValidation.data
        );

        res.status(201).json({
            message: "Movimentação registrada com sucesso.",
            ...result,
        });
    } catch (error) {
        next (error);
    }
}

export async function getProductMovements(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.userId;

        if (!userId) {
            throw new AppError(
                "Usuário não autenticado.",
                401
            );
        }

        const idValidation = productIdSchema.safeParse(
            req.params.id
        );

        if (!idValidation.success) {
            throw new AppError(
                "ID do produto inválido.",
                400
            );
        }

        const movements = await listProductMovements(
            userId,
            idValidation.data
        );

        res.status(200).json({
            movements,
        });
    } catch (error) {
        next(error);
    }
}