import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Input from "../../component/input";
import { messageError } from "../../utils/erroMessage";

import { ChevronLeft } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erroLogin, setErroLogin] = useState("");
  const [entrando, setEntrando] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  async function sendLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErroLogin("");
    setEntrando(true);

    try {
      await login(email, senha);
      setEmail("");
      setSenha("");
      navigate("/home");
    } catch (error) {
      setErroLogin(messageError(error));
    } finally {
      setEntrando(false);
    }
  }

  return (
    <section className="flex items-center justify-center min-h-screen bg-slate-950 text-white">
      <div className="flex flex-col gap-10">
        <div className="min-w-md flex flex-col items-center justify-center p-8 bg-slate-800 border border-slate-700 rounded-md">
          <h2 className="text-3xl mb-4">Login</h2>
          <div className="w-full">
            <div className="flex items-end gap-2 mb-4">
              <p className="text-xl">Faça seu login!</p>
            </div>
            <form className="space-y-4 w-full" onSubmit={sendLogin}>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                label="Email"
                placeholder="digite seu e-mail"
              />
              <Input
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                label="Senha"
                placeholder="digite sua senha"
              />
              {erroLogin && (
                <div className="text-red-400" role="alert">
                  {erroLogin}
                </div>
              )}
              <div className="flex gap-4 w-full mt-8">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="bg-slate-700 w-full px-6 py-3 rounded-md hover:bg-slate-600 transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={entrando}
                  className="bg-pink-700 w-full px-6 py-3 rounded-md hover:bg-pink-600 transition cursor-pointer disabled:opacity-60"
                >
                  {entrando ? "Entrando..." : "Entrar"}
                </button>
              </div>
            </form>
            <p className="mt-6">Ou <Link className="text-pink-500 underline" to="/register">Registre-se</Link></p>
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
  );
}
