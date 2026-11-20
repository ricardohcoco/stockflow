import { createContext } from "react";
import type { User, LoginCredentials } from "../types/auth";

export type AuthContextData = {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isInitializing: boolean;
    signIn: (creadentials: LoginCredentials) => Promise<void>;
    logout: () => void;
};

export const AuthContext =
    createContext<AuthContextData | undefined>(
        undefined
    );