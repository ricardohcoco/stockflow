import express from "express";
import cors from "cors";
import { pool } from "./config/database.js";
import { registerUser } from "./controller/userController.js";
import { login } from "./controller/authController.js";
import { authMiddleware } from "./middlewares/authMiddleware.js";
import { getMe } from "./controller/userController.js";
import { AppError } from "./errors/AppError.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { loginLimiter } from "./middlewares/loginLimiter.js";
import { registerProduct, getProduct, getProducts, editProduct, inactivateProduct } from "./controller/productController.js";
import { createStockMovement, getProductMovements } from "./controller/movementController.js";

const FRONTEND_URL = process.env.FRONTEND_URL;

if (!FRONTEND_URL) {
    throw new Error("FRONTEND_URL não configurada.")
}

export const app = express();

app.use(
    cors({
        origin: FRONTEND_URL,
    })
);

app.use(express.json());

app.get("/health", (_req, res) => {
    res.status(200).json({
        status: "ok",
        message: "StockFlow API funcionando!",
    });
});

app.get("/health/db", async (_req, res) => {
    try {
        await pool.query("SELECT 1");

        res.status(200).json({
            status: "ok",
            message: "Banco de dados conectado!",
        });
    } catch {
        res.status(503).json({
            status: "error",
            message: "Banco de dados indisponível.",
        });
    }
});

app.post("/users", registerUser);

app.post("/login", loginLimiter, login);

app.get("/users/me", authMiddleware, getMe);

app.post("/products", authMiddleware, registerProduct);

app.get("/products", authMiddleware, getProducts);

app.get("/products/:id", authMiddleware, getProduct);

app.put("/products/:id", authMiddleware, editProduct);

app.patch("/products/:id/deactivate", authMiddleware, inactivateProduct);

app.post("/products/:id/movements", authMiddleware, createStockMovement);

app.get("/products/:id/movements", authMiddleware, getProductMovements);

app.use((_req, _res, next) => {
    next(new AppError("Rota não encontrada.", 404));
});

app.use(errorHandler);