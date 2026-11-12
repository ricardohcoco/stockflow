import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError.js";
import { isDatabaseUnavailable } from "../utils/isDatabaseUnavailable.js";

export function errorHandler(error: unknown, _req: Request, res: Response, next: NextFunction): void {
    if (res.headersSent) {
        next(error);
        return;
    }

    if (error instanceof AppError) {
        res.status(error.statusCode).json({
            message: error.message,
        });
        return;
    }

    if (isDatabaseUnavailable(error)) {
        console.error("Banco de dados indisponível.");

        res.status(503).json({
            message: "Serviço temporariamente indisponível.",
        });
        return;
    }

    if (
        error instanceof SyntaxError &&
        "status" in error &&
        error.status === 400 &&
        "body" in error
    ) {
        res.status(400).json({
            message: "JSON inválido.",
        });
        return;
    }

    console.error("Erro interno inesperado:", {
        name: error instanceof Error ? error.name : "UnknownError",
    });

    res.status(500).json({
        message: "Erro interno do servidor.",
    });
}