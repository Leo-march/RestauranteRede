export const runtime='nodejs'; export const dynamic='force-dynamic';
import { NextResponse } from 'next/server'; import { requireSession } from '@/server/auth/session'; import { listarHistorico } from '@/server/services/comandas'; import { errorResponse } from '@/server/http';
export async function GET(){try{await requireSession();return NextResponse.json({comandas:await listarHistorico()});}catch(e){return errorResponse(e);} }
