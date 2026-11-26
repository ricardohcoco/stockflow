export type MovementType = "IN" | "OUT";

export type CreateMovementData = {
    type: MovementType;
    quantity: number;
};

export type StockMovement = {
    id: string;
    product_id: string;
    type: MovementType;
    quantity: number;
    created_at: string;
};

export type MovementProduct = {
    id: string;
    quantity: number;
};

export type CreateMovementResponse = {
    message: string;
    movement: StockMovement;
    product: MovementProduct;
};

export type MovementsResponse = {
    movements: StockMovement[];
}