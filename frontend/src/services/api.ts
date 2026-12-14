import { ApiError, isErroApi } from "../types/erro-api";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

type Options = Omit<RequestInit, "headers"> & {
  headers?: Record<string, string>;
};

export async function api(path: string, options: Options = {}): Promise<Response> {
  try {
    return await fetch(`${API_URL}${path}`, {
      credentials: "include",
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(
      "Não foi possível conectar ao servidor. Verifique sua conexão ou tente novamente.",
      "network",
    );
  }
}

export async function lerErro(response: Response): Promise<ApiError> {
  try {
    const corpo: unknown = await response.json();
    const mensagem = isErroApi(corpo)
      ? corpo.erro
      : `Erro HTTP ${response.status}`;

    return new ApiError(mensagem, "http", response.status);
  } catch {
    return new ApiError(`Erro HTTP ${response.status}`, "http", response.status);
  }
}
