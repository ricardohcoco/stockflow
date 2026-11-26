import { useEffect, useState } from "react";
import useAuth from "../../hooks/useAuth";
import { getMovements } from "../../services/movementService";
import { ApiError } from "../../services/api";
import type { StockMovement } from "../../types/movement";
import styles from "./MovementHistory.module.css";

type MovementHistoryProps = {
  productId: string;
  productName: string;
  refreshKey: number;
};

export default function MovementHistory({
  productId,
  productName,
  refreshKey,
}: MovementHistoryProps) {
  const { token } = useAuth();

  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;

    const authToken = token;
    let cancelled = false;

    async function loadMovements() {
      try {
        const response = await getMovements(authToken, productId);

        if (!cancelled) {
          setMovements(response.movements);
          setError("");
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error instanceof ApiError
              ? error.message
              : "Não foi possível carregar o histórico.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadMovements();

    return () => {
      cancelled = true;
    };
  }, [token, productId, refreshKey]);

  if (!token) {
    return <p>É necessário estar autenticado para consultar o histórico.</p>;
  }

  if (loading) {
    return <p className={styles.loading}>Carregando histórico...</p>;
  }

  return (
    <section className={styles.container}>
      <div className={styles.heading}>
        <h2>Histórico de Movimentações</h2>

        <p className={styles.productName}>Produto: {productName}</p>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {!error && movements.length === 0 && (
        <p className={styles.empty}>Nenhuma movimentação registrada.</p>
      )}

      {!error && movements.length > 0 && (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Data</th>
                <th>Tipo</th>
                <th>Quantidade</th>
              </tr>
            </thead>

            <tbody>
              {movements.map((movement) => (
                <tr key={movement.id}>
                  <td>
                    {new Date(movement.created_at).toLocaleString("pt-BR")}
                  </td>

                  <td>
                    {" "}
                    <span
                      className={
                        movement.type === "IN" ? styles.entry : styles.exit
                      }
                    >
                      {movement.type === "IN" ? "Entrada" : "Saída"}
                    </span>
                  </td>

                  <td>
                    <span
                      className={
                        movement.type === "IN"
                          ? styles.positive
                          : styles.negative
                      }
                    >
                      {movement.type === "IN" ? "+" : "-"}
                      {movement.quantity}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
