import type { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import db from "../db.js";
import { emailDuplicado, responderErroInterno } from "../utils/http.js";

const SALT_ROUNDS = 12;

export const createUser: RequestHandler = async (req, res) => {
  const { nome, telefone, email, senha } = req.body ?? {};

  if (
    ![nome, telefone, email].every(
      (campo) => typeof campo === "string" && campo.trim().length > 0,
    ) ||
    typeof senha !== "string" ||
    senha.length === 0
  ) {
    res.status(400).json({
      erro: "Informe nome, telefone, email e senha",
    });
    return;
  }

  try {
    const passwordHash = await bcrypt.hash(senha, SALT_ROUNDS);
    const resultado = db
      .prepare(
        "INSERT INTO users (nome, telefone, email, password_hash) VALUES (?, ?, ?, ?)",
      )
      .run(nome, telefone, email, passwordHash);

    res.status(201).json({
      id: Number(resultado.lastInsertRowid),
      nome,
      telefone,
      email,
    });
  } catch (error) {
    if (emailDuplicado(error)) {
      res.status(409).json({ erro: "Esse e-mail já está cadastrado" });
      return;
    }

    responderErroInterno(error, res);
  }
};
