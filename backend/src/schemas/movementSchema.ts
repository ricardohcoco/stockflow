import { z } from "zod";

export const createMovementSchema = z.object({
    type: z.enum(["IN", "OUT"]),

    quantity: z.number()
    .int("A quantidade deve ser um número inteiro.")
    .positive("A quantidade deve ser maior que zero.")
    .max(
        2147483647,
        "Quantidade acima do limite permitido."
    ),
}).strict();

export type CreateMovementInput = z.infer<typeof createMovementSchema>;