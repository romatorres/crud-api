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
import Register from "./pages/auth/register";
import { AuthProvider } from "./context/AuthProvider";
import { useAuth } from "./hooks/useAuth";
import ProtectedRoute from "./component/ProtectedRoute";


// 1. Criamos um Layout para as páginas que TÊM o menu superior
function MainLayout() {
  const { user, loading, logout } = useAuth();
  return (
    <>
      <section className="text-white bg-slate-900 w-full">
        <nav className="flex justify-between items-center container mx-auto py-6 px-10">
          <div>
            <h1 className="text-2xl text-pink-500 font-bold">CADASTRA SYS</h1>
          </div>
          <div className="flex gap-6 items-center">
            <Link to="/home">Home</Link>

            {user && <Link to="/products">Produtos</Link>}

            {user?.role === "admin" && <Link to="/users">Usuarios</Link>}

            {!loading &&
              (user ? (
                <button
                  onClick={() => logout()}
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

            <Route element={<ProtectedRoute />}>
              <Route path="/products" element={<ProductsPage />} />
            </Route>

            <Route element={<ProtectedRoute role="admin" />}>
              <Route path="/users" element={<UsersPage />} />
            </Route>

          </Route>

          {/* 3. Deixamos o /login fora do layout, abrindo em tela cheia */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
