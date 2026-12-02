import { NavLink, Route, Routes, useNavigate } from "react-router";
import styles from "./App.module.css";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Login from "./pages/Login";
import Register from "./pages/Register";
import useAuth from "./hooks/useAuth";
import ProtectedRoute from "./ProtectedRoute";

export default function App() {
  const { isAuthenticated, isInitializing, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true })
  }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <span className={styles.logo}>StockFlow</span>

          <nav className={styles.navigation} aria-label="Navegação principal">
            {!isInitializing && (
              <>
                {isAuthenticated ? (
                  <>
                    <NavLink
                      to="/"
                      end
                      className={({ isActive }) =>
                        isActive ? styles.activeLink : styles.link
                      }
                    >
                      Dashboard
                    </NavLink>

                    <NavLink
                      to="/products"
                      className={({ isActive }) =>
                        isActive ? styles.activeLink : styles.link
                      }
                    >
                      Produtos
                    </NavLink>

                    <button
                      type="button"
                      className={styles.logoutButton}
                      onClick={handleLogout}
                    >
                      Sair
                    </button>
                  </>
                ) : (
                  <>
                    <NavLink
                      to="/login"
                      className={({ isActive }) =>
                        isActive ? styles.activeLink : styles.link
                      }
                    >
                      Entrar
                    </NavLink>

                    <NavLink
                      to="/register"
                      className={({ isActive }) =>
                        isActive ? styles.activeLink : styles.link
                      }
                    >
                      Criar conta
                    </NavLink>
                  </>
                )}
              </>
            )}
          </nav>
        </div>
      </header>

      <main className={styles.main}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
          </Route>

          <Route
            path="*"
            element={
              <section>
                <h1>Página não encontrada</h1>
                <p>O endereço informado não existe.</p>
              </section>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
