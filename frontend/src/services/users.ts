import type { Users } from "../types/users";
import { api, lerErro } from "./api";

export type DadosEditaveis = Pick<Users, "nome" | "telefone" | "email">;

/* BUSCAR OS USUARIOS */
export async function getUsers(): Promise<Users[]> {
  const response = await api("/users");

  if (!response.ok) {
    throw await lerErro(response);
  }

  return response.json();
}

/* EDITAR COM O PUT */
export async function editUser(
  id: number,
  dados: DadosEditaveis,
): Promise<Users> {
  const response = await api(`/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(dados),
  });

  if (!response.ok) {
    throw await lerErro(response);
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
    throw await lerErro(response);
  }

  return response.json();
}

export async function deleteUser(id: number): Promise<void> {
  const response = await api(`/users/${id}`, { method: "DELETE" });

  // sucesso é 204, sem corpo: não chamamos response.json()
  if (!response.ok) {
    throw await lerErro(response);
  }
}
