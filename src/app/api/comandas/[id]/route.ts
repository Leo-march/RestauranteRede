export const runtime='nodejs'; export const dynamic='force-dynamic';
import { NextResponse } from 'next/server'; import { requireSession } from '@/server/auth/session'; import { obterComanda } from '@/server/services/comandas'; import { errorResponse } from '@/server/http';
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){try{await requireSession();const {id}=await params;return NextResponse.json(await obterComanda(Number(id)));}catch(e){return errorResponse(e);} }
