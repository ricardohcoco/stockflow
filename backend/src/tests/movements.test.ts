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
    const email = `movement-${randomUUID()}@example.com`;
    const password = "TesteSeguro123!";

    const registration = await request(app)
        .post("/users")
        .send({
            name: "Usuário Movimentações",
            email,
            password,
        });

    assert.equal(registration.status, 201);

    const login = await request(app)
        .post("/login")
        .send({ email, password });

    assert.equal(login.status, 200);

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

async function createTestProduct(
    token: string
): Promise<string> {
    const response = await request(app)
        .post("/products")
        .set("Authorization", `Bearer ${token}`)
        .send({
            name: "Produto de Teste",
            sku: `SKU-${randomUUID()}`,
            min_quantity: 5,
        });

    assert.equal(response.status, 201);

    return String(response.body.product.id);
}

async function getStock(productId: string) {
    const result = await pool.query<{quantity: number;}>(
        "SELECT quantity FROM products WHERE id = $1",
        [productId]
    );

    return result.rows[0]?.quantity;
}

async function getMovementCount(productId: string) {
    const result = await pool.query<{total: number;}>(
        `SELECT COUNT(*)::int AS total
         FROM stock_movements
         WHERE product_id = $1`,
        [productId]
    );

    return result.rows[0]?.total;
}

test("Movimentações - integração e integridade", async (t) => {
    const userIds: string[] = [];

    try {
        const userA = await createTestUser();
        userIds.push(userA.userId);

        const userB = await createTestUser();
        userIds.push(userB.userId);

        const productId = await createTestProduct(userA.token);

            await t.test("registra entrada de 10", async () => {
                const response = await request(app)
                .post(`/products/${productId}/movements`)
                .set("Authorization", `Bearer ${userA.token}`)
                .send({ type: "IN", quantity: 10 });
            
                assert.equal(response.status, 201);
                assert.equal(response.body.product.quantity, 10);
                assert.equal(response.body.movement.type, "IN");
                assert.equal(await getStock(productId), 10);
            });

            await t.test("registra saída de 4", async () => {
                const response = await request(app)
                .post(`/products/${productId}/movements`)
                .set("Authorization", `Bearer ${userA.token}`)
                .send({ type: "OUT", quantity: 4 });

                assert.equal(response.status, 201);
                assert.equal(response.body.product.quantity, 6);
                assert.equal(await getStock(productId), 6);
            });

            await t.test("impede estoque insuficiente", async () => {
                const before = await getMovementCount(productId);

                const response = await request(app)
                .post(`/products/${productId}/movements`)
                .set("Authorization", `Bearer ${userA.token}`)
                .send({ type: "OUT", quantity: 20 });

                assert.equal(response.status, 409);
                assert.equal(await getStock(productId), 6);
                assert.equal(
                    await getMovementCount(productId),
                    before
                );
            });

            await t.test("consulta histórico ordenado", async () => {
                const response = await request(app)
                .get(`/products/${productId}/movements`)
                .set("Authorization", `Bearer ${userA.token}`);

                assert.equal(response.status,200);
                assert.equal(response.body.movements.length, 2);
                assert.equal(response.body.movements[0].type, "OUT");
                assert.equal(response.body.movements[1].type, "IN");
            });

            await t.test("bloqueia outro usuário", async () => {
                const history = await request(app)
                .get(`/products/${productId}/movements`)
                .set("Authorization", `Bearer ${userB.token}`);
                
                const movement = await request(app)
                .post(`/products/${productId}/movements`)
                .set("Authorization", `Bearer ${userB.token}`)
                .send({ type: "OUT", quantity: 1 });

                assert.equal(history.status, 404);
                assert.equal(movement.status, 404);
                assert.equal(await getStock(productId), 6);
            });

            await t.test("impede movimentação em produto inativo", async () => {
                const inactiveId = await createTestProduct(userA.token);

                const deactivation = await request(app)
                .patch(`/products/${inactiveId}/deactivate`)
                .set("Authorization", `Bearer ${userA.token}`);

                assert.equal(deactivation.status, 200);

                const movement = await request(app)
                .post(`/products/${inactiveId}/movements`)
                .set("Authorization", `Bearer ${userA.token}`)
                .send({ type: "IN", quantity: 5 });

                assert.equal(movement.status, 404);
                assert.equal(await getStock(inactiveId), 0);
            });

            await t.test("faz rollback se INSERT falhar", async () => {
                const rollbackId = await createTestProduct(userA.token);

                //identificador criado apenas pra esse testes
                const suffix = randomUUID().replaceAll("-", "");
                const functionName = `test_fail_${suffix}`;
                const triggerName = `test_trigger_${suffix}`;

                //confere se o id gerado pelo banco é numérico
                assert.match(rollbackId, /^[1-9]\d*$/);

                const beforeStock = await getStock(rollbackId);
                const beforeCount = await getMovementCount(rollbackId);

                let functionCreated = false;
                let triggerCreated = false;

                try {
                    await pool.query(`
                        CREATE FUNCTION ${functionName}()
                        RETURNS trigger
                        LANGUAGE plpgsql
                        AS $$
                        BEGIN
                            RAISE EXCEPTION 'Falha forçada para teste';
                        END;
                        $$
                    `);
                    functionCreated = true;

                    await pool.query(`
                        CREATE TRIGGER ${triggerName}
                        BEFORE INSERT ON stock_movements
                        FOR EACH ROW 
                        WHEN (NEW.product_id = ${rollbackId}::bigint)
                        EXECUTE FUNCTION ${functionName}()
                        `);
                        triggerCreated = true;

                    const response = await request(app)
                    .post(`/products/${rollbackId}/movements`)
                    .set("Authorization", `Bearer ${userA.token}`)
                    .send({ type: "IN", quantity: 10 });

                    assert.equal(response.status, 500);

                    assert.equal(
                        await getStock(rollbackId),
                        beforeStock
                    );

                    assert.equal(
                        await getMovementCount(rollbackId),
                        beforeCount
                    );
                } finally {
                    if (triggerCreated) {
                        await pool.query(
                            `DROP TRIGGER ${triggerName}
                             ON stock_movements`
                        );
                    }

                    if (functionCreated) {
                        await pool.query(
                            `DROP FUNCTION ${functionName}()`
                        );
                    }
                }
            });

            await t.test("controla duas saídas concorrentes", async () => {
                const concurrentId = await createTestProduct(userA.token);

                const entry = await request(app)
                .post(`/products/${concurrentId}/movements`)
                .set("Authorization", `Bearer ${userA.token}`)
                .send({ type: "IN", quantity: 10 });

                assert.equal(entry.status, 201);

                const sendOutput = () => 
                    request(app)
                     .post(`/products/${concurrentId}/movements`)
                     .set("Authorization", `Bearer ${userA.token}`)
                     .send({ type: "OUT", quantity: 8 });

                const [first, second] = await Promise.all([
                    sendOutput(),
                    sendOutput(),
                ]);

                const statuses = [
                    first.status,
                    second.status
                ].sort();

                assert.deepEqual(statuses, [201, 409]);
                assert.equal(await getStock(concurrentId), 2);

                const count = await getMovementCount(concurrentId);
                assert.equal(count, 2); //1 entrada + 1 saída
            });
    } finally {
        for (const userId of userIds) {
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