import { useState, type FormEvent } from "react";
import useAuth from "../../hooks/useAuth";
import { createProduct } from "../../services/productService";
import { ApiError } from "../../services/api";
import type { ProductFormData } from "../../types/products";
import styles from "./ProductForm.module.css";

type ProductFormProps = {
    onCreated: () => void;
};

export default function ProductForm({ onCreated }: ProductFormProps) {
    const { token } = useAuth();

    const [name, setName] = useState("");
    const [sku, setSku] = useState("");
    const [minQuantity, setMinQuantity] = useState("0");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (loading) return;

        setError("");
        setSuccess("");

        if (!token) {
            setError("É necessário estar autenticado.");
            return;
        }

        const minimum = Number(minQuantity);

        if (
            minQuantity.trim() === "" ||
            !Number.isInteger(minimum) ||
            minimum < 0
        ) {
            setError(
                "O estoque mínimo deve ser um número inteiro maior ou igual a zero."
            );
            return;
        }

        const data: ProductFormData = {
            name: name.trim(),
            sku: sku.trim(),
            min_quantity: minimum,
        };

        if (!data.name || !data.sku) {
            setError("Preencha o nome e o SKU.");
            return;
        }

        setLoading(true);

        try {
            await createProduct(token, data);

            setName("");
            setSku("");
            setMinQuantity("0");

            setSuccess("Produto cadastrado com sucesso!");

            onCreated();
        } catch (error) {
            setError(
                error instanceof ApiError
                ? error.message
                : "Não foi possível cadastrar o produto."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <form
            className={styles.form}
            onSubmit={handleSubmit}
        >
            <h2>Cadastrar produto</h2>

            <div className={styles.field}>
                <label htmlFor="product-name">Nome</label>

                <input
                    id="product-name"
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                    disabled={loading}
                />
            </div>

            <div className={styles.field}>
                <label htmlFor="product-sku">SKU</label>

                <input 
                    id="product-sku"
                    type="text"
                    value={sku}
                    onChange={(event) => setSku(event.target.value)}
                    required
                    disabled={loading}
                />
            </div>

            <div className={styles.field}>
                <label htmlFor="product-min-quantity">
                    Estoque mínimo
                </label>

                <input
                    id="product-min-quantity"
                    type="number"
                    min="0"
                    step="1"
                    value={minQuantity}
                    onChange={(event) =>
                        setMinQuantity(event.target.value)
                    }
                    required
                    disabled={loading}
                />
            </div>

            {error && (
                <p className={styles.error} role="alert">
                    {error}
                </p>
            )}

            {success && (
                <p className={styles.success} role="status">
                    {success}
                </p>
            )}

            <button 
                type="submit"
                className={styles.button}
                disabled={loading}
            >
                {loading ? "Cadastrando..." : "Cadastrar produto"}
            </button>
        </form>
    );
}
