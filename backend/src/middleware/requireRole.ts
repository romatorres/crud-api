import type { Request, Response, NextFunction } from "express";

export function requireRole(...roles: string[]) {
  return (_req: Request, res: Response, next: NextFunction) => {
    const user = res.locals.user;

    // sem usuário ou com papel não permitido: nega (na dúvida, bloqueia)
    if (!user || !roles.includes(user.role)) {
      res.status(403).json({ erro: "Você não tem permissão para esta ação" });
      return;
    }

    next();
  };
}
