import type { Response } from "express";

export function lerId(valor: string | string[] | undefined): number | null {
  if (typeof valor !== "string") {
    return null;
  }

  const id = Number(valor);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function emailDuplicado(error: unknown): boolean {
  return (
    error instanceof Error && error.message.includes("UNIQUE constraint failed")
  );
}

export function responderErroInterno(error: unknown, res: Response): void {
  console.error(error);
  res.status(500).json({ erro: "Erro interno do servidor" });
}
