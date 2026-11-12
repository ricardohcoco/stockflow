import type { Request, Response, NextFunction } from "express";
import { registerSchema } from "../schemas/authSchema.js";
import { createUser, getUserById } from "../services/userService.js";
import { AppError } from "../errors/AppError.js";


export async function registerUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
        res.status(400).json({
            message: "Dados inválidos.",
            errors: validation.error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message,
            })),
        });
        return;
    }

    try {
        const user = await createUser(validation.data);

        res.status(201).json({
            message: "Usuário cadastrado com sucesso.",
            user,
        });
    } catch (error) {
      next(error);
    }
}

export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const userId = req.userId;

        if (!userId) {
            throw new AppError(
                "Usuário não autenticado.",
                401
            );
        }

        const user = await getUserById(userId);

        if (!user) {
            throw new AppError(
                "Usuário não encontrado ou sessão inválida.",
                401
            )
        }

        res.status(200).json({
            user,
        });
    } catch (error) {
        next(error);
    }
}
    