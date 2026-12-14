import { useEffect, useState, type ReactNode } from "react";
import { api, lerErro } from "../services/api";
import { AuthContext, type Usuario } from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function carregarSessao() {
      try {
        const resposta = await api("/auth/me");
        setUser(resposta.ok ? await resposta.json() : null);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    carregarSessao();
  }, []);

  async function login(email: string, senha: string): Promise<void> {
    const resposta = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, senha }),
    });
    if (!resposta.ok) {
      throw await lerErro(resposta);
    }

    setUser(await resposta.json());
  }

  async function logout() {
    try {
      await api("/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
