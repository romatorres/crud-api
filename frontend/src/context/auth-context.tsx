import { createContext } from "react";

export type Usuario = {
  id: number;
  nome: string;
  telefone: string;
  email: string;
  role: "admin" | "user";
};

export type AuthContextType = {
  user: Usuario | null;
  loading: boolean;
  login: (email: string, senha: string) => Promise<boolean>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextType | null>(null);
