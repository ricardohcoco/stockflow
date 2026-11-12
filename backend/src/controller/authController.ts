import type { Request, Response, NextFunction } from "express";
import { loginSchema } from "../schemas/authSchema.js";
import { loginUser} from "../services/authService.js";

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
    const validation = loginSchema.safeParse(req.body);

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
        const result = await loginUser(validation.data);

        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
}