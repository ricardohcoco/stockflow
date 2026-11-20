import { useState } from "react";
import { getHealth } from "../../services/healthService";
import { ApiError } from "../../services/api";
import styles from "./Dashboard.module.css";
import useAuth from "../../hooks/useAuth";


export default function Dashboard() {
  const { user, isAuthenticated, isInitializing, logout, } = useAuth();
  const [message, setMessage] = useState("A conexão ainda não foi verificada.");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function handleCheckConnection() {
    setLoading(true);
    setError(false);
    setMessage("Verificando conexão...");

    try {
      const response = await getHealth();

      setMessage(response.message);
    } catch (error) {
      setError(true);

      if (error instanceof ApiError) {
        setMessage(error.message);
      } else {
        setMessage("Ocorreu um erro inesperado.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className={styles.container}>
      <h1>Dashboard</h1>

      <p>Aqui você acompanhará um resumo dos seus produtos e do estoque.</p>

      <div className={styles.sessionCard}>
        <h2>Sessão do usuário</h2>

        {isInitializing ? (
          <p>Verificando sessão...</p>
        ) : isAuthenticated ? (
          <>
          <p>
            Usuário autenticado: <strong>{user?.name}</strong>
          </p>
          
          <p>E-mail: {user?.email}</p>

          <button
            type="button"
            className={styles.button}
            onClick={logout}
          >
            Sair
          </button>
          </>
        ) : (
          <p>Nenhum usuário autenticado.</p>
        )}
      </div>

      <div className={styles.connectionCard}>
        <h2>Conexão com a API</h2>

        <p className={error ? styles.error : styles.message} role="status">
          {message}
        </p>

        <button
          type="button"
          onClick={handleCheckConnection}
          disabled={loading}
          className={styles.button}
        >
          {loading ? "Verificando..." : "Verificar conexão"}
        </button>
      </div>
    </section>
  );
}
