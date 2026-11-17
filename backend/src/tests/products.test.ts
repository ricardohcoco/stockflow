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
    );
}

async function createTestUser() {
    const email = `stock-${randomUUID()}@example.com`;
    const password = "TesteSeguro123!";

    const registration = await request(app)
        .post("/users")
        .send({
            name: "Usuário Teste",
            email,
            password,
        });

    assert.equal(registration.status, 201);

    const login = await request(app)
        .post("/login")
        .send({ email, password });

    assert.equal(login.status, 200);
    assert.equal(typeof login.body.token, "string");

    const token: string = login.body.token;

    const me = await request(app)
        .get("/users/me")
        .set("Authorization", `Bearer ${token}`);

    assert.equal(me.status, 200);

    return {
        token,
        userId: String(me.body.user.id),
    };
}

test("Produtos - CRUD e autorização", async (t) => {
    const createdUsersIds: string[] = [];

    try {
        const userA = await createTestUser();
        createdUsersIds.push(userA.userId);

        const userB = await createTestUser();
        createdUsersIds.push(userB.userId);

        let productId = "";

        await t.test("cadastra produto - 201", async () => {
            const response = await request(app)
                .post("/products")
                .set("Authorization", `Bearer ${userA.token}`)
                .send({
                    name: "Mouse Teste",
                    sku: "MOU-TESTE",
                    min_quantity: 5,
                });
            
                assert.equal(response.status, 201);
                assert.equal(response.body.product.quantity, 0);
                assert.equal(response.body.product.active, true);

                productId = String(response.body.product.id);
        });

        await t.test("impede SKU duplicado - 409", async () => {
            const response = await request(app)
                .post("/products")
                .set("Authorization", `Bearer ${userA.token}`)
                .send({
                    name: "Outro Mouse",
                    sku: "MOU-TESTE",
                    min_quantity: 3,
                });

            assert.equal(response.status, 409);
        });

        await t.test("lista apenas produtos próprios", async () => {
            const response = await request(app)
                .get("/products")
                .set("Authorization", `Bearer ${userB.token}`);

            assert.equal(response.status, 200);
            assert.deepEqual(response.body.products, []);
        });

        await t.test("consulta produto por ID", async () => {
            const response = await request(app)
                .get(`/products/${productId}`)
                .set("Authorization", `Bearer ${userA.token}`);

            assert.equal(response.status, 200);
            assert.equal(
                String(response.body.product.id),
                productId
            );
        });

        await t.test("impede consulta de outro usuário", async () => {
            const response = await request(app)
                .get(`/products/${productId}`)
                .set("Authorization", `Bearer ${userB.token}`);

            assert.equal(response.status, 404);
        });

        await t.test("edita produto - 200", async () => {
            const response = await request(app)
            .put(`/products/${productId}`)
            .set("Authorization", `Bearer ${userA.token}`)
            .send({
                name: "Mouse Atualizado",
                sku: "MOU-ATUALIZADO",
                min_quantity: 10,
            });

            assert.equal(response.status, 200);
            assert.equal(
                response.body.product.name,
                "Mouse Atualizado"
            );
            assert.equal(response.body.product.quantity, 0);
        });

        await t.test("rejeita edição de quantity", async () => {
            const response = await request(app)
            .put(`/products/${productId}`)
            .set("Authorization", `Bearer ${userA.token}`)
            .send({
                name: "Mouse Alterado",
                sku: "MOU-ATUALIZADO",
                min_quantity: 10,
                quantity: 999,
            });

            assert.equal(response.status, 400);
        });

        await t.test("impede edição de outro usuário", async () => {
            const response = await request(app)
            .put(`/products/${productId}`)
            .set("Authorization", `Bearer ${userB.token}`)
            .send({
                name: "Tentativa Indevida",
                sku: "INVASAO-001",
                min_quantity: 1,
            });

            assert.equal(response.status, 404);
        });

        await t.test("impede SKU duplicado na edição", async () => {
            const second = await request(app)
            .post("/products")
            .set("Authorization", `Bearer ${userA.token}`)
            .send({
                name: "Teclado Teste",
                sku: "TEC-TESTE",
                min_quantity: 2,
            });

            assert.equal(second.status, 201);

            const response = await request(app)
            .put(`/products/${productId}`)
            .set("Authorization", `Bearer ${userA.token}`)
            .send({
                name: "Mouse Atualizado",
                sku: "TEC-TESTE",
                min_quantity: 10,
            });

            assert.equal(response.status, 409);
        });

        await t.test("impede inativação por outro usuário", async () => {
            const response = await request(app)
            .patch(`/products/${productId}/deactivate`)
            .set("Authorization", `Bearer ${userB.token}`);

            assert.equal(response.status, 404);
        });

        await t.test("inativa produto - 200", async () => {
            const response = await request(app)
            .patch(`/products/${productId}/deactivate`)
            .set("Authorization", `Bearer ${userA.token}`);

            assert.equal(response.status, 200);
            assert.equal(response.body.product.active, false);
        });

        await t.test("impede edicação de produto inativo", async () => {
            const response = await request(app)
            .put(`/products/${productId}`)
            .set("Authorization", `Bearer ${userA.token}`)
            .send({
                name: "Mouse Novo",
                sku: "MOU-NOVO",
                min_quantity: 2,
            });

            assert.equal(response.status, 404);
        });

        await t.test("bloqueia requisição sem token", async () => {
            const response = await request(app)
            .get("/products");

            assert.equal(response.status, 401);
        });

        await t.test("rejeita ID inválido", async () => {
            const response = await request(app)
            .get("/products/abc")
            .set("Authorization", `Bearer ${userA.token}`);

            assert.equal(response.status, 400);
        });
    } finally {
        for (const userId of createdUsersIds) {
            await pool.query(
                `DELETE FROM stock_movements
                 WHERE product_id IN (
                    SELECT id FROM products WHERE user_id = $1
                )`,
                [userId]
            );

            await pool.query(
                "DELETE FROM products WHERE user_id = $1",
                [userId]
            );

            await pool.query(
                "DELETE FROM users WHERE id = $1",
                [userId]
            );
        }
    }
});