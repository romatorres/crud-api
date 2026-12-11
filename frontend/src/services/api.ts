const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

type Options = Omit<RequestInit, "headers"> & {
  headers?: Record<string, string>;
};

export function api(path: string, options: Options = {}) {
  return fetch(`${API_URL}${path}`, {
    credentials: "include",
    ...options,
    headers: { "Content-Type": "application/json" },
    ...options.headers,
  });
}

export async function lerErro(response: Response): Promise<string> {
  try {
    const corpo = await response.json();
    return corpo.erro ?? `Erro HTTP ${response.status}`;
  } catch {
    return `Erro HTTP ${response.status}`;
  }
}
