export type Users = {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  senha: string;
  role: "admin" | "user";
};
