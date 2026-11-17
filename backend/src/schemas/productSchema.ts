import { z } from "zod";

export const createProductSchema = z.object({
    name: z.string()
    .trim()
    .min(2, "Nome deve ter no mínimo 2 caracteres"),

    sku: z.string()
    .trim()
    .min(1, "SKU é obrigatório")
    .toUpperCase(),

    min_quantity: z.number()
    .int("Estoque mínimo deve ser inteiro")
    .min(0, "Estoque mínimo não pode ser negativo"),
}).strict();

export type CreateProductInput = z.infer<typeof createProductSchema>;

export const productIdSchema = z.string()
    .regex(
        /^[1-9]\d{0,18}$/,
        "ID do produto inválido."
    )
    .refine(
        (value) =>
            value.length < 19 ||
            value <= "9223372036854775807",
            "ID do produto inválido."
    );

export const updateProductSchema = createProductSchema;

export type UpdateProductInput = z.infer<typeof updateProductSchema>