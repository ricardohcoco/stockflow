import { useEffect, useState, type ReactNode } from "react";
import { AuthContext } from "./AuthContext";
import { login, getCurrentUser } from "../services/authService";
import type { User, LoginCredentials } from "../types/auth";

const TOKEN_KEY = "stockflow_token";

type AuthProvidersProps = {
    children: ReactNode;
};

export default function AuthProvider({
    children,
}: AuthProvidersProps) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isInitializing, setIsInitializing] = useState(true);

    useEffect(() => {
        let cancelled = false;

        async function restoreSession() {
            const savedToken = sessionStorage.getItem(
                TOKEN_KEY
            );

            if (!savedToken) {
                setIsInitializing(false);
                return;
            }

            try {
                const response = await getCurrentUser(
                    savedToken
                );

                if (!cancelled) {
                    setUser(response.user);
                    setToken(savedToken);
                }
            } catch {
                if (!cancelled) {
                    sessionStorage.removeItem(TOKEN_KEY);
                    setUser(null);
                    setToken(null);
                }
            } finally {
                if (!cancelled) {
                    setIsInitializing(false);
                }
            }
        }

        void restoreSession();

        return () => {
            cancelled = true;
        };
    }, []);

    async function signIn(
        credentials: LoginCredentials
    ): Promise<void> {
        const response = await login(credentials);

        sessionStorage.setItem(
            TOKEN_KEY,
            response.token
        );

        setToken(response.token);
        setUser(response.user);
    }

    function logout(): void {
        sessionStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
    }

    const isAuthenticated = user !== null && token !== null;

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated,
                isInitializing,
                signIn,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

