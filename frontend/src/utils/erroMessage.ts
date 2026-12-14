import { ApiError } from "../types/erro-api";

export function messageError(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message || "Erro inesperado. Tente novamente.";
  }

  return "Erro inesperado. Tente novamente.";
}
