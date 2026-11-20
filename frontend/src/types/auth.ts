export type User = {
    id: string;
    name: string;
    email: string;
    created_at: string;
};

export type RegisterData = {
    name: string;
    email: string;
    password: string;
};

export type LoginCredentials = {
    email: string;
    password: string;
};

export type LoginResponse = {
    token: string;
    user: User;
};

export type UserResponse = {
    user: User;
};

export type RegisterResponse = {
    message: string;
    user: User;
}