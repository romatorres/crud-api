import {
  BrowserRouter,
  Link,
  Navigate,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";
import UsersPage from "./pages/users/UsersPage";
import HomePage from "./pages/HomePage";
import ProductsPage from "./pages/products/ProductsPage";
import Login from "./pages/auth/login";
import { AuthProvider } from "./context/AuthProvider";
import { useAuth } from "./hooks/useAuth";

// 1. Criamos um Layout para as páginas que TÊM o menu superior
function MainLayout() {
  const { user, loading, logout } = useAuth();
  return (
    <>
      <section className="bg-slate-950 text-white">
        <nav className="flex justify-between items-center container mx-auto pt-8 px-10">
          <div>
            <h1 className="text-2xl text-pink-500 font-bold">CADASTRA SYS</h1>
          </div>
          <div className="flex gap-6">
            <Link to="/home">Home</Link>
            <Link to="/products">Produtos</Link>
            <Link to="/users">Usuarios</Link>
            {!loading &&
              (user ? (
                <button
                  onClick={logout}
                  className="text-red-400 font-bold cursor-pointer hover:text-red-500 transition"
                >
                  Sair
                </button>
              ) : (
                <Link
                  to="/login"
                  className="text-pink-500 font-bold cursor-pointer"
                >
                  Entrar
                </Link>
              ))}
          </div>
        </nav>
      </section>

      {/* O Outlet renderiza o componente da rota filha (Home, Products, Users) */}
      <Outlet />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* 2. Agrupamos as rotas internas dentro do MainLayout */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/users" element={<UsersPage />} />
          </Route>

          {/* 3. Deixamos o /login fora do layout, abrindo em tela cheia */}
          <Route path="/login" element={<Login />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
