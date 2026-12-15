import type { Product } from "../types/product";
import { api, lerErro } from "../services/api";

/* BUSCAR PRODUTOS */
export async function getProducts(): Promise<Product[]> {
  const response = await api("/products/");

  if (!response.ok) {
    throw await lerErro(response);
  }

  return response.json();
}
