import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import UsersPage from "./pages/users/UsersPage";
import HomePage from "./pages/HomePage";
import ProductsPage from "./pages/products/ProductsPage";

export default function App() {
  return (
    <BrowserRouter>
      <section className="bg-slate-950 text-white">
        <nav className="flex justify-between items-center container mx-auto pt-8 px-10">
          <div>
            <h1 className="text-2xl text-pink-500 font-bold">CADASTRA SYS</h1>
          </div>
          <div className=" flex gap-6">
            <Link to="/home">Home</Link>
            <Link to="/products">Produtos</Link>
            <Link to="/users">Usuarios</Link>
          </div>
        </nav>
      </section>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/users" element={<UsersPage />} />
      </Routes>
    </BrowserRouter>
  );
}
