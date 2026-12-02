import 'server-only';
import bcrypt from 'bcryptjs';
import { getPool } from '@/server/db/pool';
import { unauthorized, tooMany, badRequest } from '@/server/errors';

const attempts = new Map<string, { count: number; resetAt: number }>();

export function checkIpLimit(ip: string) {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt <= now) { attempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 }); return; }
  if (entry.count >= 20) throw tooMany();
  entry.count++;
}

export async function login(nome: string, pin: string) {
  if (!/^.{1,80}$/.test(nome) || !/^\d{6}$/.test(pin)) throw unauthorized('nome ou PIN inválidos');
  const pool = getPool();
  const fake = '$2b$10$8wGv2gZqZVJqD8cZqZVJqO5fA5hM8VqZqZqZqZqZqZqZqZqZqZq';
  const [rows] = await pool.execute('SELECT id,nome,pin_hash,papel,ativo,tentativas_falhas,bloqueado_ate FROM garcons WHERE nome=? LIMIT 1', [nome]);
  const user = (rows as Array<{id:number;nome:string;pin_hash:string;papel:'garcom'|'gerente';ativo:number;tentativas_falhas:number;bloqueado_ate:Date|null}>)[0];
  if (!user) { await bcrypt.compare(pin, fake); throw unauthorized('nome ou PIN inválidos'); }
  const now = new Date();
  if (user.ativo !== 1 || (user.bloqueado_ate && new Date(user.bloqueado_ate).getTime() > now.getTime())) throw unauthorized('nome ou PIN inválidos');
  const valid = await bcrypt.compare(pin, user.pin_hash);
  if (!valid) {
    const failures = user.tentativas_falhas + 1;
    if (failures >= 5) await pool.execute('UPDATE garcons SET tentativas_falhas=?, bloqueado_ate=UTC_TIMESTAMP()+INTERVAL 5 MINUTE WHERE id=?', [failures, user.id]);
    else await pool.execute('UPDATE garcons SET tentativas_falhas=? WHERE id=?', [failures, user.id]);
    throw unauthorized('nome ou PIN inválidos');
  }
  await pool.execute('UPDATE garcons SET tentativas_falhas=0,bloqueado_ate=NULL WHERE id=?', [user.id]);
  return { id: user.id, nome: user.nome, papel: user.papel };
}
