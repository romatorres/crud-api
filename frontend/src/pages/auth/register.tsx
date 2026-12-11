import { createUser } from "../../services/register"
import { useNavigate } from "react-router-dom"
import UseForm from "../users/UsersForm"
import { ChevronLeft } from "lucide-react";


export default function Register() {
    const navigate = useNavigate();

    return (
        <section className="flex items-center justify-center min-h-screen bg-slate-950 text-white">
            <div className="flex flex-col gap-10">
                <div className="min-w-md flex flex-col items-center justify-center p-8 bg-slate-800 border border-slate-700 rounded-md">
                    <h2 className="text-2xl mb-4">Cadastro</h2>
                    <div className="w-full">
                        <UseForm onCancel={() => { navigate(-1) }} onUserCreated={() => { createUser }} />
                    </div>
                </div>
                <div
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-1 cursor-pointer text-slate-400 hover:text-slate-200 transition"
                >
                    <span>
                        <ChevronLeft size={18} />
                    </span>
                    <p className="text-md">Voltar</p>
                </div>
            </div>
        </section>
    )
}

