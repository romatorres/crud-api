import type { Request, Response, NextFunction } from "express";
import { NOME_COOKIE, buscarUsuarioDaSessao } from "../sessao";

export function requireLogin(req: Request, res: Response, next: NextFunction) {
  const user = buscarUsuarioDaSessao(req.cookies?.[NOME_COOKIE]);

  if (!user) {
    res.status(401).json({ erro: "Não autenticado" });
    return;
  }

  res.locals.user = user; // fica disponível para as rotas seguintes
  next(); // libera a requisição para a próxima etapa
}
