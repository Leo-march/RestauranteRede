export const runtime='nodejs'; export const dynamic='force-dynamic';
import { NextResponse } from 'next/server'; import { clearSession } from '@/server/auth/session'; import { errorResponse } from '@/server/http';
export async function POST(){try{await clearSession();return NextResponse.json({ok:true});}catch(e){return errorResponse(e);} }
