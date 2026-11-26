import { apiRequest } from "./api";
import type { CreateMovementData, CreateMovementResponse, MovementsResponse } from "../types/movement";

export function getMovements(
    token: string,
    productId: string
): Promise<MovementsResponse> {
    return apiRequest<MovementsResponse>(
        `/products/${productId}/movements`,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );
}

export function createMovement(
    token: string,
    productId: string,
    data: CreateMovementData
): Promise<CreateMovementResponse> {
    return apiRequest<CreateMovementResponse>(
        `/products/${productId}/movements`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(data),
        }
    );
}