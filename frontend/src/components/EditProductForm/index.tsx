import { useState, type FormEvent } from "react";
import useAuth from "../../hooks/useAuth";
import { updateProduct } from "../../services/productService";
import { ApiError } from "../../services/api";
import type { Product, ProductFormData } from "../../types/products";
import styles from "./EditProductForm.module.css";

type EditProductFormProps = {
    product: Product;
    onUpdated: () => void;
    onCancel: () => void;
};

export default function EditProductForm({
    product,
    onUpdated,
    onCancel,
}: EditProductFormProps) {
    const { token } = useAuth();

    const [name, setName] = useState(product.name);
    const [sku, setSku] = useState(product.sku);
    const [minQuantity, setMinQuantity] = useState(String(product.min_quantity));
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (loading) return;

        setError("");

        if (!token) {
            setError("É necessário estar autenticado.");
            return;
        }

        if (!product.active) {
            setError("Produtos inativos não podem ser editados.");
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
            min_quantity: minimum
        };

        if (!data.name || !data.sku) {
            setError("Preencha o nome e o SKU.");
            return;
        }

        setLoading(true);

        try {
            await updateProduct(token, product.id, data);

            onUpdated();
        } catch (error) {
            setError(
                error instanceof ApiError
                ? error.message
                : "Não foi possível atualizar o produto."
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
            <h2>Editar Produto</h2>

            <div className={styles.field}>
                <label htmlFor="edit-product-name">
                    Nome
                </label>

                <input
                    id="edit-product-name"
                    type="text"
                    value={name}
                    onChange={(event) =>
                        setName(event.target.value)
                    }
                    required
                    disabled={loading}
                />
            </div>

            <div className={styles.field}>
                <label htmlFor="edit-product-sku">
                    SKU
                </label>

                <input
                    id="edit-product-sku"
                    type="text"
                    value={sku}
                    onChange={(event) => 
                        setSku(event.target.value)
                    }
                    required
                    disabled={loading}
                />
            </div>

            <div className={styles.field}>
                <label htmlFor="edit-product-min">
                    Estoque mínimo
                </label>

                <input
                    id="edit-product-min"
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

            <div className={styles.actions}>
                <button
                    type="submit"
                    className={styles.saveButton}
                    disabled={loading}
                >
                    {loading
                        ? "Salvando..."
                        : "Salvar alterações"}
                </button>

                <button 
                    type="button"
                    className={styles.cancelButton}
                    onClick={onCancel}
                    disabled={loading}
                >
                    Cancelar
                </button>
            </div>
        </form>
    )
}