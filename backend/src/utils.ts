export function lerId(valor: unknown): number | null {
  if (typeof valor !== "string") return null;

  const id = Number(valor);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function emailDuplicado(e: unknown): boolean {
  return e instanceof Error && e.message.includes("UNIQUE constraint failed");
}

export function chaveEstrangeiraInvalida(e: unknown): boolean {
  return (
    e instanceof Error && e.message.includes("FOREIGN KEY constraint failed")
  );
}
