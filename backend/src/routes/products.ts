import { Router } from "express";
import db from "../db.js";
import { lerId, chaveEstrangeiraInvalida } from "../utils.js";
import { requireRole } from "../middleware/requireRole.js";

const router = Router();

// LISTAR
router.get("/", (_req, res) => {
  const products = db.prepare("SELECT * FROM products ORDER BY id").all();
  res.json(products);
});

// BUSCAR um
router.get("/:id", (req, res) => {
  const id = lerId(req.params.id);
  if (id === null) {
    res.status(400).json({ erro: "Id inválido" });
    return;
  }

  const product = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
  if (!product) {
    res.status(404).json({ erro: "Produto não encontrado" });
    return;
  }

  res.json(product);
});

// CRIAR
router.post("/", requireRole("admin"), (req, res) => {
  const { title, description, price, stock = 0 } = req.body;
  const user_id = res.locals.user.id; // vem da sessão, não do corpo

  if (!title || typeof price !== "number" || price < 0) {
    res
      .status(400)
      .json({ erro: "Informe title e price (número maior ou igual a 0)" });
    return;
  }
  if (!Number.isInteger(stock) || stock < 0) {
    res
      .status(400)
      .json({ erro: "stock deve ser um inteiro maior ou igual a 0" });
    return;
  }

  try {
    const resultado = db
      .prepare(
        "INSERT INTO products (title, description, price, stock, user_id) VALUES (?, ?, ?, ?, ?)",
      )
      .run(title, description ?? null, price, stock, user_id);

    const criado = db
      .prepare("SELECT * FROM products WHERE id = ?")
      .get(Number(resultado.lastInsertRowid));

    res.status(201).json(criado);
  } catch (e) {
    if (chaveEstrangeiraInvalida(e)) {
      res
        .status(400)
        .json({ erro: "user_id não corresponde a nenhum usuário" });
      return;
    }
    console.error(e);
    res.status(500).json({ erro: "Erro interno do servidor" });
  }
});

// ATUALIZAR (title, description, price e stock; o dono não muda)
router.put("/:id", requireRole("admin"), (req, res) => {
  const id = lerId(req.params.id);
  if (id === null) {
    res.status(400).json({ erro: "Id inválido" });
    return;
  }

  const { title, description, price, stock } = req.body;

  if (!title || typeof price !== "number" || price < 0) {
    res
      .status(400)
      .json({ erro: "Informe title e price (número maior ou igual a 0)" });
    return;
  }
  if (!Number.isInteger(stock) || stock < 0) {
    res
      .status(400)
      .json({ erro: "stock deve ser um inteiro maior ou igual a 0" });
    return;
  }

  try {
    const resultado = db
      .prepare(
        "UPDATE products SET title = ?, description = ?, price = ?, stock = ? WHERE id = ?",
      )
      .run(title, description ?? null, price, stock, id);

    if (resultado.changes === 0) {
      res.status(404).json({ erro: "Produto não encontrado" });
      return;
    }

    const atualizado = db
      .prepare("SELECT * FROM products WHERE id = ?")
      .get(id);
    res.json(atualizado);
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: "Erro interno do servidor" });
  }
});

// ATUALIZAR PARCIAL (só os campos enviados)
router.patch("/:id", requireRole("admin"), (req, res) => {
  const id = lerId(req.params.id);
  if (id === null) {
    res.status(400).json({ erro: "Id inválido" });
    return;
  }

  const { title, description, price, stock } = req.body;
  const campos: string[] = [];
  const valores: (string | number | null)[] = [];

  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim()) {
      res.status(400).json({ erro: "title inválido" });
      return;
    }
    campos.push("title = ?");
    valores.push(title);
  }

  if (description !== undefined) {
    if (description !== null && typeof description !== "string") {
      res.status(400).json({ erro: "description deve ser texto ou null" });
      return;
    }
    campos.push("description = ?");
    valores.push(description);
  }

  if (price !== undefined) {
    if (typeof price !== "number" || price < 0) {
      res
        .status(400)
        .json({ erro: "price deve ser um número maior ou igual a 0" });
      return;
    }
    campos.push("price = ?");
    valores.push(price);
  }

  if (stock !== undefined) {
    if (!Number.isInteger(stock) || stock < 0) {
      res
        .status(400)
        .json({ erro: "stock deve ser um inteiro maior ou igual a 0" });
      return;
    }
    campos.push("stock = ?");
    valores.push(stock);
  }

  if (campos.length === 0) {
    res.status(400).json({ erro: "Envie ao menos um campo para atualizar" });
    return;
  }

  try {
    const resultado = db
      .prepare(`UPDATE products SET ${campos.join(", ")} WHERE id = ?`)
      .run(...valores, id);

    if (resultado.changes === 0) {
      res.status(404).json({ erro: "Produto não encontrado" });
      return;
    }

    const atualizado = db
      .prepare("SELECT * FROM products WHERE id = ?")
      .get(id);
    res.json(atualizado);
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: "Erro interno do servidor" });
  }
});

// APAGAR
router.delete("/:id", requireRole("admin"), (req, res) => {
  const id = lerId(req.params.id);
  if (id === null) {
    res.status(400).json({ erro: "Id inválido" });
    return;
  }

  const resultado = db.prepare("DELETE FROM products WHERE id = ?").run(id);

  if (resultado.changes === 0) {
    res.status(404).json({ erro: "Produto não encontrado" });
    return;
  }

  res.status(204).send();
});

export default router;
