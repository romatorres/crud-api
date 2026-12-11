import { api, lerErro } from "../services/api";

export type Users = {
  id: number;
  nome: string;
  telefone: string;
  email: string;
  senha: string;
};

export async function createUser(user: Omit<Users, "id">): Promise<Users> {
  const response = await api("/auth/register", {
    method: "POST",
    body: JSON.stringify(user),
  });

  if (!response.ok) {
    throw new Error(await lerErro(response));
  }

  return response.json();
}
