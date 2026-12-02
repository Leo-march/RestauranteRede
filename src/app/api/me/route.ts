export const runtime='nodejs'; export const dynamic='force-dynamic';
import { NextResponse } from 'next/server'; import { requireSession } from '@/server/auth/session'; import { errorResponse } from '@/server/http';
export async function GET(){try{return NextResponse.json({usuario:await requireSession()});}catch(e){return errorResponse(e);} }
