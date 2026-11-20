const API_URL = import.meta.env.VITE_API_URL;

export class ApiError extends Error {
  public status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  if (!API_URL) {
    throw new ApiError("URL da API não configurada.", 0);
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL.replace(/\/$/, "")}${endpoint}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError("Não foi possível conectar ao servidor.", 0);
  }

  let data: unknown;

  try {
    data = await response.json();
  } catch {
    throw new ApiError(
      "Resposta inválida recebida do servidor.",
      response.status,
    );
  }

  if (!response.ok) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : "Erro ao realizar a requisição.";

    throw new ApiError(message, response.status);
  }

  return data as T;
}
