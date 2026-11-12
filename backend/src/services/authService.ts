import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "../config/database.js";
import type { LoginInput } from "../schemas/authSchema.js";
import { AppError } from "../errors/AppError.js";


type UserRow = {
    id: string;
    name: string;
    email: string;
    password_hash: string;
};

export class InvalidCredentialsError extends AppError {
    constructor() {
        super("E-mail ou senha inválidos.", 401);
        this.name = "InvalidCredentialsError";
    }
}

export async function loginUser(data: LoginInput) {
    const result = await pool.query<UserRow>(
        `SELECT id, name, email, password_hash
         FROM users
         WHERE email = $1`,
         [data.email]
    );

    const user = result.rows[0];

    if (!user) {
        throw new InvalidCredentialsError();
    }

    const passwordMatches = await bcrypt.compare(
        data.password,
        user.password_hash
    );

    if (!passwordMatches) {
        throw new InvalidCredentialsError();
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
        throw new Error("JWT_SECRET não configurado.");
    }

    const token = jwt.sign(
        { sub: String(user.id) },
        secret,
        {
            algorithm: "HS256",
            expiresIn: "1h",
        }
    );

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
        },
    };
}