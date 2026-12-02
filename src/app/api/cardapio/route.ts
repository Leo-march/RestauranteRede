export const runtime='nodejs'; export const dynamic='force-dynamic';
import { NextResponse } from 'next/server'; import { requireSession } from '@/server/auth/session'; import { listarCardapio } from '@/server/services/comandas'; import { errorResponse } from '@/server/http';
export async function GET(){try{await requireSession();return NextResponse.json({itens:await listarCardapio()});}catch(e){return errorResponse(e);} }
