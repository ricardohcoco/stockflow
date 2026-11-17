import { pool } from "../config/database.js";
import { AppError } from "../errors/AppError.js";
import type { CreateMovementInput } from "../schemas/movementSchema.js";

type ProductStockRow = {
    id: string;
    quantity: number;
};

type MovementRow = {
    id: string;
    product_id: string;
    type: "IN" | "OUT";
    quantity: number;
    created_at: Date;
};

export async function registerStockMovement(
    userId: string,
    productId: string,
    data: CreateMovementInput
): Promise<{movement: MovementRow; product: ProductStockRow}> {
    const client = await pool.connect();

    let transactionStarted = false;

    try {
        await client.query("BEGIN");
        transactionStarted = true;

        const productResult = 
        await client.query<ProductStockRow>(
            `SELECT id, quantity
             FROM products 
             WHERE id = $1
                AND user_id = $2
                AND active = TRUE 
            FOR UPDATE`,
            [productId, userId]
        );

        const product = productResult.rows[0];

        if (!product) {
            throw new AppError(
            "Produto não encontrado ou inativo.",
            404
            );
        }

        const maxQuantity = 2147483647;

        if (data.type === "IN") {
        if (
            product.quantity >
            maxQuantity - data.quantity
        ) {
            throw new AppError(
                "Quantidade acima do limite de estoque.",
                409
            );
        }
        } else {
            if (data.quantity > product.quantity) {
                throw new AppError(
                    "Estoque insuficiente.",
                    409
                );
            }
        }

        const variation = 
            data.type === "IN"
            ? data.quantity
            : -data.quantity;

        const updatedResult =
        await client.query<ProductStockRow>(
            `UPDATE products
             SET quantity = quantity + $1
             WHERE id = $2
             AND user_id = $3
             AND active = TRUE
             RETURNING id, quantity`,
            [variation, productId, userId]
        );

        const updatedProduct = updatedResult.rows[0];

        if (!updatedProduct) {
            throw new Error(
                "Falha inesperada ao atualizar o produto."
            );
        }

        const movementResult =
            await client.query<MovementRow>(
                `INSERT INTO stock_movements (
                    product_id,
                    type,
                    quantity
                )
                 VALUES ($1, $2, $3)
                 RETURNING
                    id,
                    product_id,
                    type,
                    quantity,
                    created_at`,
                [productId, data.type, data.quantity]
            );
        
        const movement = movementResult.rows[0];

        if (!movement) {
            throw new Error(
                "Falha inesperada ao registrar movimentação."
            );
        }

        await client.query("COMMIT");
        transactionStarted = false;

        return {
            movement,
            product: updatedProduct,
        };

    } catch (error) {
        if (transactionStarted) {
            try {
                await client.query("ROLLBACK");
            } catch {
                console.error(
                    "Não foi possível reverter a transação."
                );
            }
        }

        throw error;
    } finally {
        client.release();
    }
}

export async function listProductMovements(
    userId: string,
    productId: string,
): Promise<MovementRow[]> {
    const productResult = await pool.query(
        `SELECT id
         FROM products
         WHERE id = $1
            AND user_id = $2`,
        [productId, userId]
    );

    if (productResult.rows.length === 0) {
        throw new AppError(
            "Produto não encontrado.",
            404
        );
    }

    const result = await pool.query<MovementRow>(
        `SELECT
          sm.id,
          sm.product_id,
          sm.type,
          sm.quantity,
          sm.created_at
         FROM stock_movements sm
         INNER JOIN products p
            ON p.id = sm.product_id
         WHERE sm.product_id = $1
            AND p.user_id = $2
         ORDER BY sm.created_at DESC, sm.id DESC`,
         [productId, userId]
    );

    return result.rows;
}