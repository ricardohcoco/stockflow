import { apiRequest } from "./api";
import type {
  RegisterData,
  RegisterResponse,
  LoginCredentials,
  LoginResponse,
  UserResponse,
} from "../types/auth";


export function register(
    data: RegisterData
): Promise<RegisterResponse> {
    return apiRequest<RegisterResponse>("/users", {
        method: "POST",
        body: JSON.stringify(data),
    });
}

export function login(
    credentials: LoginCredentials
): Promise<LoginResponse> {
    return apiRequest<LoginResponse>("/login", {
        method: "POST",
        body: JSON.stringify(credentials),
    });
}

export function getCurrentUser(
    token: string
): Promise<UserResponse> {
    return apiRequest<UserResponse>("/users/me", {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
}