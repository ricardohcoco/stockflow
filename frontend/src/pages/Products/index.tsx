import styles from "./Products.module.css";
import useAuth from "../../hooks/useAuth";
import { getProducts, deactivateProduct } from "../../services/productService";
import { ApiError } from "../../services/api";
import type { Product } from "../../types/products";
import { useEffect, useRef, useState } from "react";
import ProductForm from "../../components/ProductForm";
import EditProductForm from "../../components/EditProductForm";
import MovementHistory from "../../components/MovementHistory";
import MovementForm from "../../components/MovementForm";

export default function Products() {
  const { token } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deactivatingId, setDeactivatingId] = useState<string | null>(null);
  const [deactivateError, setDeactivateError] = useState("");
  const [selectedHistoryProduct, setSelectedHistoryProduct] =
    useState<Product | null>(null);
  const [selectedMovementProduct, setSelectedMovementProduct] =
    useState<Product | null>(null);

  const editRef = useRef<HTMLDivElement>(null);
  const movementRef = useRef<HTMLDivElement>(null);
  const historyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editingProduct) {
      editRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [editingProduct]);

  useEffect(() => {
    if (selectedMovementProduct) {
      movementRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [selectedMovementProduct]);

  useEffect(() => {
    if (selectedHistoryProduct) {
      historyRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [selectedHistoryProduct]);

  function handleProductCreated() {
    setRefreshKey((current) => current + 1);
  }

  useEffect(() => {
    if (!token) return;

    const authToken = token;
    let cancelled = false;

    async function loadProducts() {
      try {
        const response = await getProducts(authToken);

        if (!cancelled) {
          setProducts(response.products);
          setError("");
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error instanceof ApiError
              ? error.message
              : "Não foi possível carregar os produtos.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, [token, refreshKey]);

  function handleEdit(product: Product) {
    if (!product.active) return;
    setEditingProduct(product);
  }

  function handleCancelEdit() {
    setEditingProduct(null);
  }

  function handleProductUpdated() {
    setEditingProduct(null);
    setRefreshKey((current) => current + 1);
  }

  async function handleDeactivate(product: Product) {
    if (!token || !product.active || deactivatingId !== null) {
      return;
    }

    const confirmed = window.confirm(
      `Deseja realmente inativar o produto "${product.name}"?`,
    );

    if (!confirmed) return;

    setDeactivateError("");
    setDeactivatingId(product.id);

    try {
      await deactivateProduct(token, product.id);

      setEditingProduct((current) =>
        current?.id === product.id ? null : current,
      );

      setRefreshKey((current) => current + 1);
    } catch (error) {
      setDeactivateError(
        error instanceof ApiError
          ? error.message
          : "Não foi possível inativar o produto.",
      );
    } finally {
      setDeactivatingId(null);
    }
  }

  function handleShowHistory(product: Product) {
    setSelectedHistoryProduct(product);
  }

  function handleCloseHistory() {
    setSelectedHistoryProduct(null);
  }

  function handleShowMovement(product: Product) {
    if (!product.active) return;
    setSelectedMovementProduct(product);
  }

  function handleCancelMovement() {
    setSelectedMovementProduct(null);
  }

  function handleMovementCreated() {
    setSelectedMovementProduct(null);
    setRefreshKey((previous) => previous + 1);
  }

  if (!token) {
    return <p>É necessário estar autenticado para consultar os produtos.</p>;
  }

  if (loading) {
    return <p>Carregando produtos...</p>;
  }

  return (
    <section className={styles.container}>
      <div className={styles.heading}>
        <div>
          <h1>Produtos</h1>
          <p>Consulte os produtos cadastrados no estoque.</p>
        </div>

        <span className={styles.container}>{products.length} produto(s)</span>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {deactivateError && (
        <p className={styles.error} role="alert">
          {deactivateError}
        </p>
      )}

      <ProductForm onCreated={handleProductCreated} />

      {editingProduct && (
        <div ref={editRef} className={styles.scrollTarget}>
          <EditProductForm
            key={editingProduct.id}
            product={editingProduct}
            onUpdated={handleProductUpdated}
            onCancel={handleCancelEdit}
          />
        </div>
      )}

      {products.length === 0 ? (
        <p className={styles.empty}>Nenhum produto cadastrado.</p>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Nome</th>
                <th>SKU</th>
                <th>Quantidade</th>
                <th>Estoque mínimo</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>{product.sku}</td>
                  <td>{product.quantity}</td>
                  <td>{product.min_quantity}</td>
                  <td>
                    <span
                      className={
                        product.active ? styles.active : styles.inactive
                      }
                    >
                      {product.active ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <button
                        type="button"
                        className={styles.editButton}
                        onClick={() => handleEdit(product)}
                        disabled={!product.active}
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        className={styles.deactivateButton}
                        onClick={() => void handleDeactivate(product)}
                        disabled={!product.active || deactivatingId !== null}
                      >
                        {deactivatingId === product.id
                          ? "Inativando..."
                          : "Inativar"}
                      </button>

                      <button
                        type="button"
                        className={styles.historyButton}
                        onClick={() => handleShowHistory(product)}
                      >
                        Histórico
                      </button>

                      <button
                        type="button"
                        className={styles.movementButton}
                        onClick={() => handleShowMovement(product)}
                        disabled={!product.active || deactivatingId !== null}
                      >
                        Movimentar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedMovementProduct && (
        <div
          ref={movementRef}
          className={`${styles.movementSection} ${styles.scrollTarget}`}
        >
          <MovementForm
            key={selectedMovementProduct.id}
            product={selectedMovementProduct}
            onCreated={handleMovementCreated}
            onCancel={handleCancelMovement}
          />
        </div>
      )}

      {selectedHistoryProduct && (
        <div
          ref={historyRef}
          className={`${styles.historySection} ${styles.scrollTarget}`}
        >
          <div className={styles.historyActions}>
            <button
              type="button"
              className={styles.closeHistoryButton}
              onClick={handleCloseHistory}
            >
              Fechar Histórico
            </button>
          </div>

          <MovementHistory
            key={selectedHistoryProduct.id}
            productId={selectedHistoryProduct.id}
            productName={selectedHistoryProduct.name}
            refreshKey={refreshKey}
          />
        </div>
      )}
    </section>
  );
}
