BEGIN;

INSERT INTO users (name, email, password_hash)
VALUES (
    'Usuário de Teste',
    'teste@stockflow.local',
    'hash-ficticio-apenas-para-teste-sql'
);

INSERT INTO products (
    user_id,
    name,
    sku,
    min_quantity
)
SELECT
    id,
    'Mouse sem fio',
    'MOUSE-001',
    5
FROM users
WHERE email = 'teste@stockflow.local';

SELECT
    p.name,
    p.sku,
    p.quantity,
    u.name AS owner
FROM products p
JOIN users u ON u.id = p.user_id
WHERE u.email = 'teste@stockflow.local';

ROLLBACK;
