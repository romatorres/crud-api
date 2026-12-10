import { useAuth } from "../hooks/useAuth";

export default function HomePage() {
  const { user } = useAuth();
  return (
    <section className="min-h-screen bg-slate-950 text-white">
      <div className="container mx-auto py-6 px-10">
        <h1>
          Bem-vindo: <span className="text-lg font-bold">{user?.nome}</span>
        </h1>
      </div>
    </section>
  );
}
