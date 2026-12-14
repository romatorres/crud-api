export type ErroApi = {
  erro: string;
};

export type ApiErrorKind = "network" | "http";

export class ApiError extends Error {
  readonly status?: number;
  readonly kind: ApiErrorKind;

  constructor(
    message: string,
    kind: ApiErrorKind,
    status?: number,
  ) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
  }
}

export function isErroApi(value: unknown): value is ErroApi {
  return (
    typeof value === "object" &&
    value !== null &&
    "erro" in value &&
    typeof value.erro === "string"
  );
}
