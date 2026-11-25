export type Product = {
    id: string;
    user_id: string;
    name: string;
    sku: string;
    quantity: number;
    min_quantity: number;
    active: boolean;
    created_at: string;
};

export type ProductFormData = {
    name: string;
    sku: string;
    min_quantity: number;
}

export type ProductsResponse = {
    products: Product[];
};