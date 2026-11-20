import { useState, type FormEvent } from "react";
import { ApiError } from "../../services/api";
import styles from "./Login.module.css";
import { Link, useNavigate } from "react-router";
import useAuth from "../../hooks/useAuth";

export default function Login() {
  const navigate = useNavigate();
  const { signIn, isInitializing } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading || isInitializing) return;

    setLoading(true);
    setError("");

    try {
      await signIn({
        email: email.trim(),
        password,
      });

      setPassword("");
      navigate("/", { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        setError(error.message);
      } else {
        setError("Não foi possível concluir o login.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className={styles.container}>
      <h1>Entrar no StockFlow</h1>

      <p className={styles.description}>
        Informe suas credenciais para acessar sua conta.
      </p>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label htmlFor="login-email">E-mail</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={loading || isInitializing}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="login-password">Senha</label>

          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={loading || isInitializing}
          />
        </div>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <button
          className={styles.button}
          type="submit"
          disabled={loading || isInitializing}
        >
          {loading
            ? "Entrando..."
            : isInitializing
              ? "Verificando sessão..."
              : "Entrar"}
        </button>
      </form>

      <p className={styles.footer}>
        Ainda não possui uma conta? <Link to="/register">Criar conta</Link>
      </p>
    </section>
  );
}
