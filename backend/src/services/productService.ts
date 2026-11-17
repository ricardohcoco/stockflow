import { pool } from "../config/database.js";
import { AppError } from "../errors/AppError.js";
import type { CreateProductInput, UpdateProductInput } from "../schemas/productSchema.js";

type ProductRow = {
    id: string;
    user_id: string;
    name: string;
    sku: string;
    quantity: number;
    min_quantity: number;
    active: boolean;
    created_at: Date;
};

export async function createProduct(userId: string, data: CreateProductInput): Promise<ProductRow>{
    const result = await pool.query<ProductRow>(
        `INSERT INTO products (
        user_id,
        name,
        sku,
        min_quantity
        )
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (user_id, sku) DO NOTHING
        RETURNING
        id,
        user_id,
        name,
        sku,
        quantity,
        min_quantity,
        active,
        created_at`,
        [
            userId,
            data.name,
            data.sku,
            data.min_quantity,
        ]
    );

    const product = result.rows[0];

    if (!product) {
        throw new AppError(
            "Já existe um produto com este SKU.",
            409
        );
    }

    return product;
}

export async function listProducts(
    userId: string
): Promise<ProductRow[]> {
    const result = await pool.query<ProductRow>(
        `SELECT
            id,
            user_id,
            name,
            sku,
            quantity,
            min_quantity,
            active,
            created_at
        FROM products
        WHERE user_id = $1
        ORDER BY created_at DESC, id DESC`,
        [userId]
    );

    return result.rows;
}

export async function getProductById(
    userId: string,
    productId: string
): Promise<ProductRow | null> {
    const result = await pool.query<ProductRow>(
        `SELECT
            id,
            user_id,
            name,
            sku,
            quantity,
            min_quantity,
            active,
            created_at
        FROM products
        WHERE id = $1
            AND user_id = $2`,
        [productId, userId]
    );

    return result.rows[0] ?? null;
}

export async function updateProduct(
    userId: string, 
    productId: string, 
    data: UpdateProductInput
): Promise<ProductRow> {
    try {
        const result = await pool.query<ProductRow>(
            `UPDATE products
             SET
              name = $1,
              sku = $2,
              min_quantity = $3
            WHERE id = $4
              AND user_id = $5
              AND active = TRUE 
            RETURNING
              id,
              user_id,
              name,
              sku,
              quantity,
              min_quantity,
              active,
              created_at`,
          [
            data.name,
            data.sku,
            data.min_quantity,
            productId,
            userId,
          ]
        );

        const product = result.rows[0];

        if (!product) {
            throw new AppError(
                "Produto não encontrado ou inativo.",
                404
            );
        }

        return product;
    } catch (error: unknown) {
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "23505" &&
            "constraint" in error &&
            error.constraint === "products_user_sku_unique"
        ) {
            throw new AppError(
                "Já existe um produto com este SKU.",
                409
            );
        }

        throw error;
    }
}

export async function deactivateProduct(
    userId: string,
    productId: string,
): Promise<ProductRow> {
    const result = await pool.query<ProductRow>(
        `UPDATE products
         SET active = FALSE
         WHERE id = $1
            AND user_id = $2
        RETURNING
            id,
            user_id,
            name,
            sku,
            quantity,
            min_quantity,
            active,
            created_at`,
        [productId, userId]
    );

    const product = result.rows[0];

    if (!product) {
        throw new AppError(
            "Produto não encontrado.",
            404
        );
    }

    return product;
}