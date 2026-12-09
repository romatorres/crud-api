import { Router } from "express";
import db from "../db.js";
import { lerId, emailDuplicado } from "../utils.js";

const router = Router();

// LISTAR
router.get("/", (_req, res) => {
  const users = db
    .prepare("SELECT id, nome, telefone, email, role FROM users ORDER BY id")
    .all();
  res.json(users);
});

// BUSCAR um
router.get("/:id", (req, res) => {
  const id = lerId(req.params.id);
  if (id === null) {
    res.status(400).json({ erro: "Id inválido" });
    return;
  }

  const user = db
    .prepare("SELECT id, nome, telefone, email, role FROM users WHERE id = ?")
    .get(id);
  if (!user) {
    res.status(404).json({ erro: "Usuário não encontrado" });
    return;
  }

  res.json(user);
});

// ATUALIZAR
router.put("/:id", (req, res) => {
  const id = lerId(req.params.id);
  if (id === null) {
    res.status(400).json({ erro: "Id inválido" });
    return;
  }

  const { nome, telefone, email } = req.body;
  if (!nome || !telefone || !email) {
    res.status(400).json({ erro: "Informe nome, telefone e email" });
    return;
  }

  try {
    const resultado = db
      .prepare(
        "UPDATE users SET nome = ?, telefone = ?, email = ? WHERE id = ?",
      )
      .run(nome, telefone, email, id);

    if (resultado.changes === 0) {
      res.status(404).json({ erro: "Usuário não encontrado" });
      return;
    }

    res.json({ id, nome, telefone, email });
  } catch (e) {
    if (emailDuplicado(e)) {
      res.status(409).json({ erro: "Esse e-mail já está cadastrado" });
      return;
    }
    console.error(e);
    res.status(500).json({ erro: "Erro interno do servidor" });
  }
});

// ATUALIZAR PARCIAL (só os campos enviados)
router.patch("/:id", (req, res) => {
  const id = lerId(req.params.id);
  if (id === null) {
    res.status(400).json({ erro: "Id inválido" });
    return;
  }

  const { nome, telefone, email } = req.body;
  const campos: string[] = [];
  const valores: string[] = [];

  if (nome !== undefined) {
    if (typeof nome !== "string" || !nome.trim()) {
      res.status(400).json({ erro: "nome inválido" });
      return;
    }
    campos.push("nome = ?");
    valores.push(nome);
  }

  if (telefone !== undefined) {
    if (typeof telefone !== "string" || !telefone.trim()) {
      res.status(400).json({ erro: "telefone inválido" });
      return;
    }
    campos.push("telefone = ?");
    valores.push(telefone);
  }

  if (email !== undefined) {
    if (typeof email !== "string" || !email.trim()) {
      res.status(400).json({ erro: "email inválido" });
      return;
    }
    campos.push("email = ?");
    valores.push(email);
  }

  if (campos.length === 0) {
    res.status(400).json({ erro: "Envie ao menos um campo para atualizar" });
    return;
  }

  try {
    const resultado = db
      .prepare(`UPDATE users SET ${campos.join(", ")} WHERE id = ?`)
      .run(...valores, id);

    if (resultado.changes === 0) {
      res.status(404).json({ erro: "Usuário não encontrado" });
      return;
    }

    const atualizado = db
      .prepare("SELECT id, nome, telefone, email, role FROM users WHERE id = ?")
      .get(id);
    res.json(atualizado);
  } catch (e) {
    if (emailDuplicado(e)) {
      res.status(409).json({ erro: "Esse e-mail já está cadastrado" });
      return;
    }
    console.error(e);
    res.status(500).json({ erro: "Erro interno do servidor" });
  }
});

// ALTERAR PAPEL (o router inteiro já exige admin)
router.patch("/:id/role", (req, res) => {
  const id = lerId(req.params.id);
  if (id === null) {
    res.status(400).json({ erro: "Id inválido" });
    return;
  }

  if (id === res.locals.user.id) {
    res.status(400).json({ erro: "Você não pode alterar o seu próprio papel" });
    return;
  }

  const role = req.body?.role;
  if (role !== "admin" && role !== "user") {
    res.status(400).json({ erro: "role deve ser 'admin' ou 'user'" });
    return;
  }

  const resultado = db
    .prepare("UPDATE users SET role = ? WHERE id = ?")
    .run(role, id);

  if (resultado.changes === 0) {
    res.status(404).json({ erro: "Usuário não encontrado" });
    return;
  }

  const atualizado = db
    .prepare("SELECT id, nome, telefone, email, role FROM users WHERE id = ?")
    .get(id);
  res.json(atualizado);
});

// APAGAR
router.delete("/:id", (req, res) => {
  const id = lerId(req.params.id);
  if (id === null) {
    res.status(400).json({ erro: "Id inválido" });
    return;
  }

  if (id === res.locals.user.id) {
    res.status(400).json({ erro: "Você não pode apagar a própria conta" });
    return;
  }

  const resultado = db.prepare("DELETE FROM users WHERE id = ?").run(id);

  if (resultado.changes === 0) {
    res.status(404).json({ erro: "Usuário não encontrado" });
    return;
  }

  res.status(204).send();
});

export default router;
