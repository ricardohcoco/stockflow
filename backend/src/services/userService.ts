import bcrypt from "bcrypt";
import { pool } from "../config/database.js";
import type { RegisterInput } from "../schemas/authSchema.js";
import { AppError } from "../errors/AppError.js";


export class EmailAlreadyExistsError extends AppError {
    constructor() {
        super("E-mail já cadastrado.", 409);
        this.name = "EmailAlreadyExistsError";
    }
}

export async function createUser(data: RegisterInput) {
    const existingUser = await pool.query(
        "SELECT id FROM users WHERE email = $1",
        [data.email]
    );

    if (existingUser.rowCount !== 0) {
        throw new EmailAlreadyExistsError();
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    try {
        const result = await pool.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES ($1, $2, $3)
             RETURNING id, name, email, created_at`,
             [data.name, data.email, passwordHash]
        );

        return result.rows[0];
    } catch (error: unknown) {
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "23505" &&
            "constraint" in error &&
            error.constraint === "users_email_key"
        ) {
            throw new EmailAlreadyExistsError();
        }

        throw error;
    }
}

type PublicUser = {
    id: string;
    name: string;
    email: string;
    created_at: Date;
};

export async function getUserById(userId: string): Promise<PublicUser | null> {
    const result = await pool.query<PublicUser>(
        `SELECT id, name, email, created_at
         FROM users
         WHERE id = $1`,
         [userId]
    );

    return result.rows[0] ?? null;
}