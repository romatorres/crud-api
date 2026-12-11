import type { Users } from "../../types/users";
import type { ErroApi } from "../../types/erro-api";
import { api } from "../../services/api";

// lê a mensagem de erro da API (e não quebra se a resposta vier sem corpo)
async function lerErro(response: Response): Promise<string> {
  try {
    const erro: ErroApi = await response.json();
    return erro.erro ?? `Erro HTTP ${response.status}`;
  } catch {
    return `Erro HTTP ${response.status}`;
  }
}

/* BUSCAR OS USUARIOS */
export async function getUsers(): Promise<Users[]> {
  const response = await api("/users");

  if (!response.ok) {
    throw new Error(await lerErro(response));
  }

  return response.json();
}

/* EDITAR COM O PUT */
export async function editUser(
  id: number,
  user: Omit<Users, "id">,
): Promise<Users> {
  const response = await api(`/users/${id}`, {
    method: "PUT",
    body: JSON.stringify({ user }),
  });
  if (!response.ok) {
    throw new Error(await lerErro(response));
  }

  return response.json();
}

export async function changeRole(
  id: number,
  role: "admin" | "user",
): Promise<Users> {
  const response = await api(`/users/${id}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });

  if (!response.ok) {
    throw new Error(await lerErro(response));
  }

  return response.json();
}

export async function deleteUser(id: number): Promise<void> {
  const response = await api(`/users/${id}`, { method: "DELETE" });

  // sucesso é 204, sem corpo: não chamamos response.json()
  if (!response.ok) {
    throw new Error(await lerErro(response));
  }
}
