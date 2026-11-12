import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import request from "supertest";
import { app } from "../app.js";
import { pool } from "../config/database.js";

const databaseUrl = process.env.DATABASE_URL;

if (
    process.env.NODE_ENV !== "test" ||
    !databaseUrl ||
    new URL(databaseUrl).pathname !== "/stockflow_test"
) {
    throw new Error(
        "Os testes exigem NODE_ENV=test e banco stockflow_test."
    )
}

const email = `teste-${randomUUID()}@stockflow.local`;
const password = "SenhaTeste123!";

test("Fluxo de autenticação do StockFlow", async (t) => {
    try {
        await t.test("POST /users - cadastro válido", async () => {
            const response = await request(app)
            .post("/users")
            .send({
                name: "Usuário Teste",
                email,
                password,
            });

            assert.equal(response.status, 201);
            assert.equal(response.body.user.email, email);
            assert.ok(response.body.user.id);

            assert.equal(
                Object.hasOwn(response.body.user, "password_hash"),
                false
            );
        });

        await t.test("POST /users - e-mail duplicado", async () => {
            const response = await request(app)
            .post("/users")
            .send({
                name: "Outro Usuário",
                email,
                password,
            });

            assert.equal(response.status, 409);
        });

        await t.test("POST /users - dados inválidos", async () => {
            const response = await request(app)
            .post("/users")
            .send({
                name: "",
                email: "invalido",
                password: "123",
            });

            assert.equal(response.status, 400);
        });

        let token = "";

        await t.test("POST /login - login válido", async () => {
            const response = await request(app)
            .post("/login")
            .send({ email, password });

            assert.equal(response.status, 200);
            assert.equal(typeof response.body.token, "string");

            token = response.body.token;
        });

        await t.test("POST /login - senha incorreta", async () => {
            const response = await request(app)
            .post("/login")
            .send({
                email,
                password: "SenhaErrada123",
            });

            assert.equal(response.status, 401);
        });

        await t.test("POST /login - usuário inexistente", async () => {
            const response = await request(app)
            .post("/login")
            .send({
                email: `inexistente-${randomUUID()}@stockflow.local`,
                password,
            });

            assert.equal(response.status, 401);
        });

        await t.test("POST /login - dados inválidos", async () => {
            const response = await request(app)
            .post("/login")
            .send({
                email: "invalido",
                password: "",
            });

            assert.equal(response.status, 400);
        });

        await t.test("GET /users/me - token válido", async () => {
            const response = await request(app)
            .get("/users/me")
            .set("Authorization", `Bearer ${token}`);

            assert.equal(response.status, 200);
            assert.equal(response.body.user.email, email);
            assert.equal(
                Object.hasOwn(response.body.user, "password_hash"),
                false
            );
        });

        await t.test("GET /users/me - sem token", async () => {
            const response = await request(app)
            .get("/users/me");

            assert.equal(response.status, 401);
        });

        await t.test("GET /users/me - token inválido", async () => {
            const response = await request(app)
            .get("/users/me")
            .set("Authorization", "Bearer token-invalido");

            assert.equal(response.status, 401);
        });

        await t.test("JSON malformado", async () => {
            const response = await request(app)
            .post("/login")
            .set("Content-Type", "application/json")
            .send('{"email":');

            assert.equal(response.status, 400);
        });

        await t.test("Rota inexistente", async () => {
            const response = await request(app)
            .get("/rota-inexistente");

            assert.equal(response.status, 404);
        });

    } finally {
        try {
        await pool.query(
            "DELETE FROM users WHERE email = $1",
            [email]
        );
    } finally {
        await pool.end();
    }}
});