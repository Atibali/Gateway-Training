export type FieldError = {
  field: string;
  message: string;
};

export class AppError extends Error {
  readonly isOperational = true;

  constructor(
    message: string,
    readonly statusCode: number,
    readonly errors?: FieldError[]
  ) {
    super(message);
    this.name = "AppError";
  }
}
