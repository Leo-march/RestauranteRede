export const runtime='nodejs'; export const dynamic='force-dynamic';
import { NextRequest,NextResponse } from 'next/server';
import { login,checkIpLimit } from '@/server/auth/login';
import { createSession } from '@/server/auth/session';
import { jsonBody,errorResponse } from '@/server/http';
export async function POST(request:NextRequest){ try { const ip=request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||request.headers.get('x-real-ip')||'local'; checkIpLimit(ip); const body=await jsonBody(request); if(!body||typeof body.nome!=='string'||typeof body.pin!=='string') return errorResponse({status:401,code:'UNAUTHORIZED',message:'nome ou PIN inválidos'} as any); const user=await login(body.nome,body.pin); await createSession(user); return NextResponse.json({usuario:user}); } catch(e){ return errorResponse(e); } }
