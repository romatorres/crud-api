import { useState } from "react"
import { getProducts } from "../../services/products"
import type { Product } from "../../types/product";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])

  async function fetchProducts() {
    setProducts(await getProducts())
  }
  fetchProducts()

  return (
    <section className="min-h-screen bg-slate-950 text-white">
      <div className="container mx-auto py-6 px-10">
        <h1>Produtos</h1>

        <ul className="flex gap-4">
          {products.map((p) => (
            <div className="px-5 py-6 bg-slate-800 max-w-72 rounded-lg">
              <li key={p.id}>
                <p className="text-slate-200 text-2xl font-semibold">{p.title}</p>
                <p className="text-slate-400 mb-3">{p.description}</p>
                <p className="text-3xl mb-4"><span className="text-base">R$</span>{p.price}</p>
                <button className="bg-pink-500 px-7 py-2.5 rounded-md w-full">Comprar</button>
              </li>
            </div>
          )
          )}
        </ul>
      </div>

    </section >
  );
}
