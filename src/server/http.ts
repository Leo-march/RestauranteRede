import { NextResponse } from 'next/server';
import { AppError } from '@/server/errors';

export function errorResponse(error: unknown) {
  if (error instanceof AppError) return NextResponse.json({ erro: error.message, codigo: error.code }, { status: error.status });
  console.error(error);
  return NextResponse.json({ erro: 'Erro interno do servidor', codigo: 'INTERNAL_ERROR' }, { status: 500 });
}

export async function jsonBody(request: Request) {
  try { return await request.json() as Record<string, unknown>; } catch { return null; }
}
