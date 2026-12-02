import 'server-only';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { getPool } from '@/server/db/pool';
import { unauthorized } from '@/server/errors';

export type SessionUser = { id: number; nome: string; papel: 'garcom' | 'gerente' };
const cookieName = 'comandas_session';

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 32) throw new Error('JWT_SECRET inválido');
  return new TextEncoder().encode(value);
}

export async function createSession(user: SessionUser) {
  const token = await new SignJWT({ id: user.id, papel: user.papel }).setProtectedHeader({ alg: 'HS256' }).setSubject(String(user.id)).setExpirationTime('12h').setIssuedAt().sign(secret());
  const store = await cookies();
  store.set(cookieName, token, { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 12 * 60 * 60 });
}

export async function clearSession() { (await cookies()).delete(cookieName); }

export async function requireSession(): Promise<SessionUser> {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) throw unauthorized();
  let payload;
  try { payload = await jwtVerify(token, secret()); } catch { throw unauthorized(); }
  const id = Number(payload.payload.id);
  if (!Number.isInteger(id)) throw unauthorized();
  const [rows] = await getPool().execute('SELECT id,nome,papel,ativo FROM garcons WHERE id=? LIMIT 1', [id]);
  const row = (rows as Array<{id:number;nome:string;papel:'garcom'|'gerente';ativo:number}>)[0];
  if (!row || row.ativo !== 1) throw unauthorized();
  return { id: row.id, nome: row.nome, papel: row.papel };
}
