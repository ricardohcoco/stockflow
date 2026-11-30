import { useEffect, useState } from "react";
import useAuth from "../../hooks/useAuth";
import { getProducts } from "../../services/productService";
import { ApiError } from "../../services/api";
import type { Product } from "../../types/products";
import SummaryCard from "../../components/SummaryCard";
import LowStockList from "../../components/LowStockList";
import styles from "./Dashboard.module.css";


export default function Dashboard() {
  const { token } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
              : "Não foi possível carregar os indicadores.",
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
  }, [token]);

  const activeProducts = products.filter((product) => product.active);

  const inactiveProducts = products.filter((product) => !product.active);

  const lowStockProducts = activeProducts.filter(
    (product) =>
      product.min_quantity > 0 && product.quantity <= product.min_quantity,
  );

  const totalUnits = activeProducts.reduce(
    (total, product) => total + product.quantity,
    0,
  );

  if (!token) {
    return <p>É necessário estar autenticado.</p>;
  }

  if (loading) {
    return <p>Carregando indicadores...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <h1>Dashboard</h1>
        <p>Visão geral do estoque</p>
      </header>

      <section className={styles.summaryGrid} aria-label="Indicadores do estoque">
        <SummaryCard 
          title="Produtos ativos"
          value={activeProducts.length}
        />

        <SummaryCard
          title="Produtos inativos"
          value={inactiveProducts.length}
        />

        <SummaryCard
          title="Estoque baixo"
          value={lowStockProducts.length}
        />

        <SummaryCard
          title="Unidades em estoque"
          value={totalUnits}
        />

      </section>

      <LowStockList products={lowStockProducts} />
      
    </main>
  );
}
