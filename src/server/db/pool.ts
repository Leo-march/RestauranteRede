import 'server-only';
import mysql, { Pool } from 'mysql2/promise';

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Variável obrigatória ausente: ${name}`);
  return value;
}

declare global { var __comandasPool: Pool | undefined; }

export function validateEnv(): void {
  for (const name of ['DB_HOST','DB_USER','DB_PASSWORD','DB_NAME','JWT_SECRET']) required(name);
  if ((process.env.JWT_SECRET ?? '').length < 32) throw new Error('JWT_SECRET deve ter pelo menos 32 caracteres');
}

export function getPool(): Pool {
  validateEnv();
  if (!globalThis.__comandasPool) {
    globalThis.__comandasPool = mysql.createPool({
      host: required('DB_HOST'), user: required('DB_USER'), password: required('DB_PASSWORD'),
      database: required('DB_NAME'), port: Number(process.env.DB_PORT ?? 3306),
      waitForConnections: true, connectionLimit: 10, queueLimit: 0,
      charset: 'utf8mb4', timezone: 'Z', decimalNumbers: true,
    });
  }
  return globalThis.__comandasPool;
}
