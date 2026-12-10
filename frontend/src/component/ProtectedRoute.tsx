import { Navigate, Outlet } from "react-router-dom"
import { useAuth } from "../hooks/useAuth"

type Props = {
    role?: "admin" | "user"
}

export default function ProtectedRoute({ role }: Props) {
    const { user, loading } = useAuth()

    // enquanto o /auth/me não respondeu, não decide nada
    if (loading) {
        return <p className="text-center text-slate-400 p-10">Carregando...</p>
    }

    // sem login: vai para o login
    if (!user) {
        return <Navigate to="/login" replace />
    }

    // logado, mas sem o papel exigido: volta para a home
    if (role && user.role !== role) {
        return <Navigate to="/home" replace />
    }

    return <Outlet />
}