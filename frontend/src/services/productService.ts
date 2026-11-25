import { apiRequest } from "./api";
import type { ProductFormData, ProductsResponse } from "../types/products";

export function getProducts(
    token: string
): Promise<ProductsResponse> {
    return apiRequest<ProductsResponse>("/products", {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export function createProduct(
    token: string,
    data: ProductFormData
): Promise<unknown> {
    return apiRequest<unknown>("/products", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
    });
}

export function updateProduct(
    token: string,
    productId: string,
    data: ProductFormData
): Promise<unknown> {
    return apiRequest<unknown>(
        `/products/${productId}`,
        {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(data),
        }
    );
}

export function deactivateProduct(
    token: string,
    productId: string
): Promise<unknown> {
    return apiRequest<unknown>(
        `/products/${productId}/deactivate`,
        {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );
}