import { useAuth } from "../hooks/useAuth";
import { ChevronRight } from "lucide-react";

export default function HomePage() {
  const { user, loading } = useAuth();
  return (
    <section className="min-h-screen bg-slate-950 text-white">
      <div className="container mx-auto py-6 px-10">
        <div className="mt-10">
          {!loading && user
            ? (
              <h1 className="text-xl">Bem-vindo: <span className="text-xl font-bold text-pink-500">{user?.nome}</span></h1>
            ) : (
              <h1 className="text-xl">Faça o login para acessar o catálogo!</h1>
            )}
        </div>

        {user && <div className="flex flex-col gap-8 mt-10">
          <h3 className="text-3xl font-medium">Acesse o nosso catálogo de produtos</h3>
          <button
            type="button"
            className="group cursor-pointer w-40 inline-flex items-center gap-1 font-medium justify-center bg-pink-600 hover:bg-pink-500 px-6 py-4 rounded-md transition-all">
            <span className="leading-none">Acessar</span>
            <ChevronRight
              size={16}
              strokeWidth={2.25}
              className="translate-y-[0.5px] transition-transform duration-200 group-hover:translate-x-1"
            />
          </button>
        </div>}
      </div>
    </section>
  );
}
