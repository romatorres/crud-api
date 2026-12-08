import { Router } from "express";
import bcrypt from "bcryptjs";
import db from "../db.js";
import { emailDuplicado } from "../utils.js";
import {
  NOME_COOKIE,
  DURACAO_MS,
  opcoesCookie,
  criarSessao,
  buscarUsuarioDaSessao,
  apagarSessao,
} from "../sessao.js";

const router = Router();
const CUSTO_HASH = 10;
const HASH_FALSO = bcrypt.hashSync("senha-falsa", CUSTO_HASH);

// CADASTRO
router.post("/register", async (req, res) => {
  const { nome, telefone, email, senha } = req.body;

  if (!nome || !telefone || !email || !senha) {
    res.status(400).json({ erro: "Informe nome, telefone, email e senha" });
    return;
  }
  if (
    typeof nome !== "string" ||
    typeof telefone !== "string" ||
    typeof email !== "string" ||
    typeof senha !== "string"
  ) {
    res.status(400).json({ erro: "Todos os campos devem ser texto" });
    return;
  }
  if (senha.length < 8 || senha.length > 72) {
    res.status(400).json({ erro: "A senha deve ter entre 8 e 72 caracteres" });
    return;
  }

  const emailNormalizado = email.trim().toLowerCase();

  try {
    const senhaHash = await bcrypt.hash(senha, CUSTO_HASH);

    const resultado = db
      .prepare(
        "INSERT INTO users (nome, telefone, email, senha_hash) VALUES (?, ?, ?, ?)",
      )
      .run(nome, telefone, emailNormalizado, senhaHash);

    res.status(201).json({
      id: Number(resultado.lastInsertRowid),
      nome,
      telefone,
      email: emailNormalizado,
    });
  } catch (e) {
    if (emailDuplicado(e)) {
      res.status(409).json({ erro: "Esse e-mail já está cadastrado" });
      return;
    }
    console.error(e);
    res.status(500).json({ erro: "Erro interno do servidor" });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  const { email, senha } = req.body;

  if (
    typeof email !== "string" ||
    typeof senha !== "string" ||
    !email ||
    !senha
  ) {
    res.status(400).json({ erro: "Informe email e senha" });
    return;
  }

  try {
    const user = db
      .prepare(
        "SELECT id, nome, telefone, email, role, senha_hash FROM users WHERE email = ?",
      )
      .get(email.trim().toLowerCase()) as
      | {
          id: number;
          nome: string;
          telefone: string;
          email: string;
          role: string;
          senha_hash: string | null;
        }
      | undefined;

    // compara sempre, mesmo sem usuário, para o tempo de resposta não revelar se o e-mail existe
    const senhaCorreta = await bcrypt.compare(
      senha,
      user?.senha_hash ?? HASH_FALSO,
    );

    if (!user || !user.senha_hash || !senhaCorreta) {
      res.status(401).json({ erro: "E-mail ou senha inválidos" });
      return;
    }

    const sid = criarSessao(user.id);
    res.cookie(NOME_COOKIE, sid, { ...opcoesCookie, maxAge: DURACAO_MS });
    res.json({
      id: user.id,
      nome: user.nome,
      telefone: user.telefone,
      email: user.email,
      role: user.role,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ erro: "Erro interno do servidor" });
  }
});

// QUEM SOU EU
router.get("/me", (req, res) => {
  const user = buscarUsuarioDaSessao(req.cookies[NOME_COOKIE]);
  if (!user) {
    res.status(401).json({ erro: "Não autenticado" });
    return;
  }
  res.json(user);
});

// LOGOUT
router.post("/logout", (req, res) => {
  apagarSessao(req.cookies[NOME_COOKIE]);
  res.clearCookie(NOME_COOKIE, opcoesCookie);
  res.status(204).send();
});

export default router;
