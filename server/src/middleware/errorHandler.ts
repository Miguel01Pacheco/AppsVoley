import { Request, Response, NextFunction } from 'express';

/**
 * Clase personalizada para errores de la API.
 * Permite especificar un código HTTP junto con el mensaje.
 */
export class ApiError extends Error {
  public statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'ApiError';
  }
}

/**
 * Middleware global de manejo de errores.
 * Captura todos los errores no controlados y devuelve una respuesta JSON apropiada.
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Loguear el error completo en consola
  console.error(`[Error] ${err.name}: ${err.message}`);
  if (err.stack) {
    console.error(err.stack);
  }

  // Determinar el código de estado HTTP
  let statusCode = 500;
  let message = 'Error interno del servidor';

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err.message.includes('UNIQUE constraint failed')) {
    statusCode = 409;
    message = 'El registro ya existe (conflicto de unicidad)';
  } else if (err.message.includes('FOREIGN KEY constraint failed')) {
    statusCode = 400;
    message = 'Referencia inválida: el registro relacionado no existe';
  } else if (err.message.includes('NOT NULL constraint failed')) {
    statusCode = 400;
    message = 'Faltan campos obligatorios';
  } else if (err.message.includes('CHECK constraint failed')) {
    statusCode = 400;
    message = 'Valor inválido para uno de los campos';
  }

  res.status(statusCode).json({
    error: {
      message,
      status: statusCode,
    },
  });
}
