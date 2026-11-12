import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import request from "supertest";
import { createLoginLimiter } from "../middlewares/loginLimiter.js";

test("Rate limiter bloqueia excesso de requisições", async () => {
    const app = express();

    const limiter = createLoginLimiter(2);

    app.post("/login", limiter, (_req, res) => {
        res.status(200).json({
            message: "Requisição permitida.",
        });
    });

    const first = await request(app).post("/login");
    const second = await request(app).post("/login");
    const third = await request(app).post("/login");

    assert.equal(first.status, 200);
    assert.equal(second.status, 200);
    assert.equal(third.status, 429);

    assert.equal(
        third.body.message,
        "Muitas tentativas. Tente novamente mais tarde."
    );
});