import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
        res.status(401).json({
            message: "Token não informado.",
        });
        return;
    }

    const [scheme, token, extra] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token || extra) {
        res.status(401).json({
            message: "Formato de token inválido.",
        });
        return;
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
        console.error("JWT_SECRET não configurado.");

        res.status(500).json({
            message: "Erro interno do servidor.",
        });
        return;
    }

    try {
        const decoded = jwt.verify(token, secret, {
            algorithms: ["HS256"],
        });

        if (
            typeof decoded === "string" ||
            typeof decoded.sub !== "string" || 
            !/^[1-9]\d*$/.test(decoded.sub)
        ) {
            res.status(401).json({
                message: "Token inválido.",
            });
            return;
        }

        req.userId = decoded.sub;

        next();
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            res.status(401).json({
                message: "Token expirado.",
            });
            return;
        }

        if (error instanceof jwt.JsonWebTokenError) {
            res.status(401).json({
                message: "Token inválido.",
            });
            return;
        }

        next(error);
    }
}