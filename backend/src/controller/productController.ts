import type { Request, Response, NextFunction } from "express";
import { createProductSchema } from "../schemas/productSchema.js";
import { createProduct, listProducts, getProductById, updateProduct, deactivateProduct } from "../services/productService.js";
import { AppError } from "../errors/AppError.js";
import { productIdSchema, updateProductSchema } from "../schemas/productSchema.js";

export async function registerProduct(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.userId;

    if (!userId) {
      throw new AppError("Usuário não autenticado.", 401);
    }

    const validation = createProductSchema.safeParse(req.body);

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

    const product = await createProduct(userId, validation.data);

    res.status(201).json({
      product,
    });
  } catch (error) {
    next(error);
  }
}

export async function getProducts(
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

        const products = await listProducts(userId);

        res.status(200).json({
            products,
        });
    } catch (error) {
        next(error);
    }
} 

export async function getProduct(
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

        const validation = productIdSchema.safeParse(
            req.params.id
        );

        if (!validation.success) {
            throw new AppError(
                "ID do produto inválido.",
                400
            );
        }

        const product = await getProductById(
            userId,
            validation.data
        );

        if (!product) {
            throw new AppError(
                "Produto não encontrado.",
                404
            );
        }

        res.status(200).json({
            product,
        });
    } catch (error) {
        next(error);
    }
}

export async function editProduct(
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

        const bodyValidation = updateProductSchema.safeParse(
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

        const product = await updateProduct(
            userId,
            idValidation.data,
            bodyValidation.data
        );

        res.status(200).json({
            product,
        });
    } catch (error) {
        next(error);
    }
}

export async function inactivateProduct(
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

        const validation = productIdSchema.safeParse(
            req.params.id
        );

        if (!validation.success) {
            throw new AppError(
                "ID do produto inválido.",
                400
            );
        }

        const product = await deactivateProduct(
            userId,
            validation.data
        );

        res.status(200).json({
            message: "Produto inativado com sucesso.",
            product,
        });
    } catch (error) {
        next(error);
    }
}
