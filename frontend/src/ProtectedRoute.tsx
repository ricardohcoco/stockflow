import { Navigate, Outlet } from "react-router";
import useAuth from "./hooks/useAuth";

export default function ProtectedRoute() {
    const { isAuthenticated, isInitializing } = useAuth();

    if (isInitializing) {
        return <p>Verificando sessão...</p>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />
}