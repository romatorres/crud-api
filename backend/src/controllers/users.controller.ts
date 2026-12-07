import type { RequestHandler } from "express";
import db from "../db.js";
import { emailDuplicado, lerId, responderErroInterno } from "../utils/http.js";

export const listUsers: RequestHandler = (_req, res) => {
  const users = db
    .prepare("SELECT id, nome, telefone, email FROM users ORDER BY id")
    .all();
  res.json(users);
};

export const getUser: RequestHandler = (req, res) => {
  const id = lerId(req.params.id);
  if (id === null) {
    res.status(400).json({ erro: "Id inválido" });
    return;
  }

  const user = db
    .prepare("SELECT id, nome, telefone, email FROM users WHERE id = ?")
    .get(id);
  if (!user) {
    res.status(404).json({ erro: "Usuário não encontrado" });
    return;
  }

  res.json(user);
};

export const updateUser: RequestHandler = (req, res) => {
  const id = lerId(req.params.id);
  if (id === null) {
    res.status(400).json({ erro: "Id inválido" });
    return;
  }

  const { nome, telefone, email } = req.body ?? {};
  if (
    ![nome, telefone, email].every(
      (campo) => typeof campo === "string" && campo.trim().length > 0,
    )
  ) {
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
  } catch (error) {
    if (emailDuplicado(error)) {
      res.status(409).json({ erro: "Esse e-mail já está cadastrado" });
      return;
    }

    responderErroInterno(error, res);
  }
};

export const deleteUser: RequestHandler = (req, res) => {
  const id = lerId(req.params.id);
  if (id === null) {
    res.status(400).json({ erro: "Id inválido" });
    return;
  }

  const resultado = db.prepare("DELETE FROM users WHERE id = ?").run(id);
  if (resultado.changes === 0) {
    res.status(404).json({ erro: "Usuário não encontrado" });
    return;
  }

  res.status(204).send();
};
