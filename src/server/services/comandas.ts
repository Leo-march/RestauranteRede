import 'server-only';
import { PoolConnection, ResultSetHeader } from 'mysql2/promise';
import { getPool } from '@/server/db/pool';
import { isConnectedGroup } from '@/lib/grade';
import { badRequest, conflict, forbidden, notFound } from '@/server/errors';
import type { SessionUser } from '@/server/auth/session';

export type MesaView = { mesa_id:number; comanda_id:number|null; status:'livre'|'ocupada'; responsavel:string|null; total:number };

export async function listarMesas() {
  const [rows] = await getPool().execute(`SELECT m.id mesa_id,c.id comanda_id,c.status,g.nome responsavel,
    COALESCE((SELECT SUM(i.quantidade*i.preco_unitario_centavos) FROM comanda_itens i WHERE i.comanda_id=c.id),0) total
    FROM mesas m LEFT JOIN comanda_mesas cm ON cm.mesa_id=m.id AND cm.ativa=1
    LEFT JOIN comandas c ON c.id=cm.comanda_id AND c.status='aberta'
    LEFT JOIN garcons g ON g.id=c.aberta_por_garcom_id ORDER BY m.id`);
  return (rows as any[]).map(r => ({mesa_id:Number(r.mesa_id),comanda_id:r.comanda_id ? Number(r.comanda_id):null,status:r.comanda_id?'ocupada':'livre',responsavel:r.responsavel??null,total:Number(r.total)}));
}

export async function listarCardapio() {
  const [rows] = await getPool().execute("SELECT id,nome,categoria,preco_centavos FROM menu_items WHERE ativo=1 ORDER BY FIELD(categoria,'Bebidas','Pratos','Petiscos','Drinks','Outros'),nome");
  return rows;
}

export async function abrirComanda(mesas:number[], user:SessionUser) {
  if (!Array.isArray(mesas) || mesas.length===0 || !isConnectedGroup(mesas)) throw badRequest('O conjunto de mesas deve ser adjacente e conectado');
  if (mesas.some(m=>!Number.isInteger(m)||m<1||m>20)) throw badRequest('Mesa inválida');
  const ids=[...new Set(mesas)].sort((a,b)=>a-b);
  const conn=await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const [result]=await conn.execute('INSERT INTO comandas(status,aberta_por_garcom_id,aberta_em) VALUES(\'aberta\',?,UTC_TIMESTAMP())',[user.id]);
    const comandaId=(result as ResultSetHeader).insertId;
    for(const mesaId of ids) await conn.execute('INSERT INTO comanda_mesas(comanda_id,mesa_id,ativa) VALUES(?,?,1)',[comandaId,mesaId]);
    await conn.commit();
    return await obterComanda(comandaId);
  } catch(e:any) {
    await conn.rollback();
    if(e?.code==='ER_DUP_ENTRY'||e?.code==='ER_LOCK_DEADLOCK'||e?.errno===1062) throw conflict('uma das mesas acabou de ser ocupada','TABLE_OCCUPIED');
    throw e;
  } finally { conn.release(); }
}

export async function obterComanda(id:number) {
  if(!Number.isInteger(id)||id<1) throw badRequest('Comanda inválida');
  const pool=getPool();
  const [comandas]=await pool.execute(`SELECT c.*,g.nome responsavel FROM comandas c JOIN garcons g ON g.id=c.aberta_por_garcom_id WHERE c.id=? LIMIT 1`,[id]);
  const c=(comandas as any[])[0]; if(!c) throw notFound('Comanda não encontrada');
  const [mesas]=await pool.execute('SELECT mesa_id FROM comanda_mesas WHERE comanda_id=? ORDER BY mesa_id',[id]);
  const [itens]=await pool.execute('SELECT id,menu_item_id,nome_snapshot,preco_unitario_centavos,quantidade,observacao,criado_em FROM comanda_itens WHERE comanda_id=? ORDER BY criado_em,id',[id]);
  const [pagamentos]=await pool.execute('SELECT forma,valor_centavos,pago_em FROM pagamentos WHERE comanda_id=?',[id]);
  const itemRows=itens as any[];
  const total=itemRows.reduce((s,r)=>s+Number(r.quantidade)*Number(r.preco_unitario_centavos),0);
  return {id:Number(c.id),status:c.status,aberta_por_garcom_id:Number(c.aberta_por_garcom_id),responsavel:c.responsavel,aberta_em:c.aberta_em,fechada_em:c.fechada_em,mesas:(mesas as any[]).map(r=>Number(r.mesa_id)),itens:itemRows.map(r=>({...r,id:Number(r.id),menu_item_id:r.menu_item_id?Number(r.menu_item_id):null,preco_unitario_centavos:Number(r.preco_unitario_centavos),quantidade:Number(r.quantidade)})),total,pagamento:(pagamentos as any[])[0]??null};
}

export async function adicionarItem(comandaId:number, menuItemId:number, quantidade:number, observacao:string, user:SessionUser) {
  if(!Number.isInteger(comandaId)||comandaId<1||!Number.isInteger(menuItemId)||menuItemId<1||!Number.isInteger(quantidade)||quantidade<1||quantidade>999) throw badRequest('Dados do item inválidos');
  if(observacao.length>300) throw badRequest('Observação deve ter no máximo 300 caracteres');
  await verificarPermissao(comandaId,user);
  const pool=getPool();
  const [rows]=await pool.execute('SELECT id,nome,preco_centavos FROM menu_items WHERE id=? AND ativo=1 LIMIT 1',[menuItemId]);
  const item=(rows as any[])[0]; if(!item) throw notFound('Item do cardápio não encontrado');
  await pool.execute('INSERT INTO comanda_itens(comanda_id,menu_item_id,nome_snapshot,preco_unitario_centavos,quantidade,observacao,criado_em) VALUES(?,?,?,?,?,?,UTC_TIMESTAMP())',[comandaId,menuItemId,item.nome,item.preco_centavos,quantidade,observacao]);
  return obterComanda(comandaId);
}

export async function alterarItem(comandaId:number,itemId:number,quantidade:number|null,remover:boolean,user:SessionUser) {
  await verificarPermissao(comandaId,user);
  const pool=getPool();
  if(remover) { const [r]=await pool.execute('DELETE FROM comanda_itens WHERE id=? AND comanda_id=?',[itemId,comandaId]); if((r as ResultSetHeader).affectedRows===0) throw notFound('Item não encontrado'); }
  else { if(!Number.isInteger(quantidade)||!quantidade||quantidade<1||quantidade>999) throw badRequest('Quantidade inválida'); const [r]=await pool.execute('UPDATE comanda_itens SET quantidade=? WHERE id=? AND comanda_id=?',[quantidade,itemId,comandaId]); if((r as ResultSetHeader).affectedRows===0) throw notFound('Item não encontrado'); }
  return obterComanda(comandaId);
}

async function verificarPermissao(comandaId:number,user:SessionUser) {
  const [rows]=await getPool().execute('SELECT status,aberta_por_garcom_id FROM comandas WHERE id=? LIMIT 1',[comandaId]);
  const c=(rows as any[])[0]; if(!c) throw notFound('Comanda não encontrada');
  if(c.status==='fechada') throw conflict('Comanda fechada; alterações não são permitidas','COMANDA_CLOSED');
  if(user.papel!=='gerente'&&Number(c.aberta_por_garcom_id)!==user.id) throw forbidden('Somente o responsável ou gerente pode alterar esta comanda');
}

export async function pagarComanda(comandaId:number,forma:'dinheiro'|'cartao'|'pix',valor:number,user:SessionUser) {
  if(!Number.isInteger(comandaId)||comandaId<1) throw badRequest('Comanda inválida');
  if(!['dinheiro','cartao','pix'].includes(forma)||!Number.isInteger(valor)||valor<0) throw badRequest('Pagamento inválido');
  const conn=await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const [rows]=await conn.execute('SELECT status,aberta_por_garcom_id FROM comandas WHERE id=? LIMIT 1',[comandaId]);
    const c=(rows as any[])[0]; if(!c) throw notFound('Comanda não encontrada');
    if(c.status==='fechada') throw conflict('Comanda já foi fechada','COMANDA_CLOSED');
    if(user.papel!=='gerente'&&Number(c.aberta_por_garcom_id)!==user.id) throw forbidden('Somente o responsável ou gerente pode registrar pagamento');
    const [itens]=await conn.execute('SELECT quantidade,preco_unitario_centavos FROM comanda_itens WHERE comanda_id=?',[comandaId]);
    const total=(itens as any[]).reduce((s,r)=>s+Number(r.quantidade)*Number(r.preco_unitario_centavos),0);
    if(valor!==total) throw badRequest('Valor do pagamento deve ser exatamente o total da comanda');
    const [update]=await conn.execute("UPDATE comandas SET status='fechada',fechada_em=UTC_TIMESTAMP() WHERE id=? AND status='aberta'",[comandaId]);
    if((update as ResultSetHeader).affectedRows===0) throw conflict('Comanda já foi fechada','COMANDA_CLOSED');
    await conn.execute('INSERT INTO pagamentos(comanda_id,forma,valor_centavos,registrado_por_garcom_id,pago_em) VALUES(?,?,?,?,UTC_TIMESTAMP())',[comandaId,forma,valor,user.id]);
    await conn.execute('UPDATE comanda_mesas SET ativa=NULL WHERE comanda_id=?',[comandaId]);
    await conn.commit();
    return await obterComanda(comandaId);
  } catch(e) { await conn.rollback(); throw e; } finally { conn.release(); }
}

export async function listarHistorico() {
  const [rows]=await getPool().execute(`SELECT c.id,c.aberta_em,c.fechada_em,g.nome responsavel,p.forma,p.valor_centavos,
    GROUP_CONCAT(DISTINCT cm.mesa_id ORDER BY cm.mesa_id SEPARATOR ',') mesas,
    COALESCE((SELECT SUM(i.quantidade*i.preco_unitario_centavos) FROM comanda_itens i WHERE i.comanda_id=c.id),0) total
    FROM comandas c JOIN garcons g ON g.id=c.aberta_por_garcom_id LEFT JOIN pagamentos p ON p.comanda_id=c.id
    LEFT JOIN comanda_mesas cm ON cm.comanda_id=c.id WHERE c.status='fechada' GROUP BY c.id,c.aberta_em,c.fechada_em,g.nome,p.forma,p.valor_centavos ORDER BY c.fechada_em DESC`);
  const result=[];
  for(const r of rows as any[]) {
    const [itens]=await getPool().execute('SELECT nome_snapshot,preco_unitario_centavos,quantidade,observacao FROM comanda_itens WHERE comanda_id=?',[r.id]);
    result.push({...r,id:Number(r.id),mesas:String(r.mesas).split(',').map(Number),total:Number(r.total),valor_centavos:Number(r.valor_centavos),itens});
  }
  return result;
}
