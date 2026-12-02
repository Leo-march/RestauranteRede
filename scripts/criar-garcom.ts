import 'dotenv/config';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import readline from 'node:readline';

function arg(name: string) { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : undefined; }
function readSecret(prompt: string): Promise<string> {
  return new Promise((resolve) => { const rl = readline.createInterface({ input: process.stdin, output: process.stdout }); process.stdout.write(prompt); rl.question('', (v) => { rl.close(); console.log(); resolve(v); }); });
}
async function main() {
  const nome = arg('--nome'); const papel = arg('--papel') ?? 'garcom';
  if (!nome || !/^(garcom|gerente)$/.test(papel)) throw new Error('Uso: npm run garcom:criar -- --nome "Ana" --papel garcom');
  const pin = await readSecret('PIN de 6 dígitos: ');
  if (!/^\d{6}$/.test(pin)) throw new Error('PIN inválido');
  const hash = await bcrypt.hash(pin, 10);
  const pool = await mysql.createPool({ host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, charset: 'utf8mb4' });
  await pool.execute('INSERT INTO garcons(nome,pin_hash,papel,ativo) VALUES(?,?,?,1)', [nome, hash, papel]);
  await pool.end(); console.log(`Garçom criado: ${nome}`);
}
main().catch((e) => { console.error(e.message); process.exit(1); });
