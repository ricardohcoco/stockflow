import { Pool } from "pg";

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL não configurada");
}

export const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 3000,
});

pool.on("error", (error) => {
    console.error("Erro em conexão ociosa do PostgreSQL:", {
        code: (error as NodeJS.ErrnoException).code,
    });
});