import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react"
import api from "../services/api"

export type Users = {
    id: number
    nome: string
    telefone: string
    email: string
    role: "admin" | "user"
}

type AuthContextType = {
    user: Users | null
    loading: boolean
    login: (email: string, senha: string) => Promise<boolean>
    logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<Users | null>(null);
    const [loading, setLoading] = useState(true);

    // ao abrir o app: pergunta à API quem está logado
    useEffect(() => {
        async function loadingSession() {
            try {
                const response = await api("/auth/me")
                setUser(response.ok ? await response.json() : null)
            } catch {
                setUser(null)
            } finally {
                setLoading(false)
            }
        } loadingSession()
    }, [])

    async function login(email: string, senha: string): Promise<boolean> {
        const response = await api("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, senha }),
        })
        if (!response.ok) return false
        setUser(await response.json())
        return true
    }

    async function logout() {
        await api("/auth/logout", {
            method: "POST"
        })
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const contexto = useContext(AuthContext)
    if (!contexto) {
        throw new Error("useAuth deve ser usado dentro de um AuthProvider")
    }
    return contexto
}