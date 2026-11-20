import { useState, type FormEvent } from "react";
import { register } from "../../services/authService";
import { ApiError } from "../../services/api";
import styles from "./Register.module.css";
import { Link } from "react-router";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      setSuccess(response.message);

      setName("");
      setEmail("");
      setPassword("");
    } catch (error) {
      if (error instanceof ApiError) {
        setError(error.message);
      } else {
        setError("Não foi possível realizar o cadastro.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className={styles.container}>
      <h1>Criar conta</h1>

      <p className={styles.container}>
        Preencha seus dados para começar a utilizar o StockFlow.
      </p>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label htmlFor="register-name">Nome</label>

          <input
            id="register-name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            disabled={loading}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="register-email">E-mail</label>

          <input
            id="register-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={loading}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="register-password">Senha</label>

          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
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

        <button type="submit" className={styles.button} disabled={loading}>
          {loading ? "Cadastrando..." : "Criar conta"}
        </button>
      </form>

      <p className={styles.footer}>
        Já possui uma conta? <Link to="/login">Entrar</Link>
      </p>
    </section>
  );
}
