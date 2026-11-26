import { useState, type FormEvent } from "react";
import useAuth from "../../hooks/useAuth";
import { createMovement } from "../../services/movementService";
import { ApiError } from "../../services/api";
import type { Product } from "../../types/products";
import type { CreateMovementData, MovementType } from "../../types/movement";
import styles from "./MovementForm.module.css";

type MovementFormProps = {
  product: Product;
  onCreated: () => void;
  onCancel: () => void;
};

export default function MovementForm({
  product,
  onCreated,
  onCancel,
}: MovementFormProps) {
  const { token } = useAuth();

  const [type, setType] = useState<MovementType>("IN");
  const [quantity, setQuantity] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (!token) {
      setError("É necessário estar autenticado.");
      return;
    }

    if (!product.active) {
      setError("Produtos inativos não podem ser movimentados.");
      return;
    }

    const movementQuantity = Number(quantity);

    if (
      quantity.trim() === "" ||
      !Number.isSafeInteger(movementQuantity) ||
      movementQuantity <= 0
    ) {
      setError("A quantidade deve ser um número inteiro maior que zero.");
      return;
    }

    const data: CreateMovementData = {
      type,
      quantity: movementQuantity,
    };

    setLoading(true);

    try {
      await createMovement(token, product.id, data);

      onCreated();
    } catch (error) {
      setError(
        error instanceof ApiError
          ? error.message
          : "Não foi possível registrar a movimentação.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h2>Registrar movimentação</h2>

      <div className={styles.productInfo}>
        <p className={styles.productName}>{product.name}</p>

        <p className={styles.stockInfo}>
          Estoque atual: {product.quantity} unidade(s)
        </p>
      </div>

      <div className={styles.field}>
        <label htmlFor="movement-type">Tipo de movimentação</label>

        <select
          id="movement-type"
          value={type}
          onChange={(event) => setType(event.target.value as MovementType)}
          disabled={loading}
        >
          <option value="IN">Entrada</option>
          <option value="OUT">Saída</option>
        </select>
      </div>

      <div className={styles.field}>
        <label htmlFor="movement-quantity">Quantidade</label>

        <input
          id="movement-quantity"
          type="number"
          min="1"
          step="1"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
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
          className={styles.submitButton}
          disabled={loading}
        >
          {loading ? "Registrando..." : "Registrar movimentação"}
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
  );
}
