CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE products (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id),
    name VARCHAR(150) NOT NULL,
    sku VARCHAR(50) NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    min_quantity INTEGER NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT products_name_not_blank
        CHECK (LENGTH(TRIM(name)) > 0),

    CONSTRAINT products_sku_not_blank
        CHECK (LENGTH(TRIM(sku)) > 0),

    CONSTRAINT products_quantity_non_negative
        CHECK (quantity >= 0),

    CONSTRAINT products_min_quantity_non_negative
        CHECK (min_quantity >= 0),

    CONSTRAINT products_user_sku_unique
        UNIQUE (user_id, sku)
);

CREATE TABLE stock_movements (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id BIGINT NOT NULL REFERENCES products(id),
    type VARCHAR(10) NOT NULL,
    quantity INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT movements_type_valid
        CHECK (type IN ('IN', 'OUT')),

    CONSTRAINT movements_quantity_positive
        CHECK (quantity > 0)
);

CREATE INDEX idx_products_user_id
    ON products(user_id);

CREATE INDEX idx_movements_product_created
    ON stock_movements(product_id, created_at DESC);
