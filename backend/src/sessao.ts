import crypto from "node:crypto";
import db from "./db.js";

export const NOME_COOKIE = "sid";
export const DURACAO_MS = 24 * 60 * 60 * 1000; // 24 horas

export const opcoesCookie = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export type Usuario = {
  id: number;
  nome: string;
  telefone: string;
  email: string;
  role: "admin" | "user";
};

export function criarSessao(userId: number): string {
  const id = crypto.randomBytes(32).toString("hex");
  db.prepare(
    "INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)",
  ).run(id, userId, Date.now() + DURACAO_MS);
  return id;
}

export function buscarUsuarioDaSessao(sid: unknown): Usuario | undefined {
  if (typeof sid !== "string") return undefined;

  return db
    .prepare(
      `SELECT u.id, u.nome, u.telefone, u.email, u.role
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.id = ? AND s.expires_at > ?`,
    )
    .get(sid, Date.now()) as Usuario | undefined;
}

export function apagarSessao(sid: unknown) {
  if (typeof sid !== "string") return;
  db.prepare("DELETE FROM sessions WHERE id = ?").run(sid);
}
