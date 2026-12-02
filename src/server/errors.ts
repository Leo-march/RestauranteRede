export class AppError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}
export function badRequest(message: string, code = 'VALIDATION_ERROR') { return new AppError(400, code, message); }
export function unauthorized(message = 'Autenticação necessária') { return new AppError(401, 'UNAUTHORIZED', message); }
export function forbidden(message = 'Sem permissão') { return new AppError(403, 'FORBIDDEN', message); }
export function notFound(message = 'Não encontrado') { return new AppError(404, 'NOT_FOUND', message); }
export function conflict(message: string, code = 'CONFLICT') { return new AppError(409, code, message); }
export function tooMany(message = 'Muitas tentativas') { return new AppError(429, 'RATE_LIMIT', message); }
