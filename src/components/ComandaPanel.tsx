'use client';

import Nav from './Nav';
import { usePolling } from './Polling';
import { formatCentavos } from '@/lib/currency';
import { useState } from 'react';

export default function ComandaPanel({ id }: { id: number }) {
  const { data, error, refresh } = usePolling<any>(`/api/comandas/${id}`);
  const menu = usePolling<any>('/api/cardapio');
  const [observacoes, setObservacoes] = useState<Record<number, string>>({});
  const [quantidades, setQuantidades] = useState<Record<number, number>>({});
  const [forma, setForma] = useState<'dinheiro' | 'cartao' | 'pix'>('dinheiro');

  async function action(url: string, method: string, body?: unknown) {
    const response = await fetch(url, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
    const json = await response.json();
    if (response.status === 409 || response.status === 403) {
      alert(json.erro);
      refresh();
    } else if (!response.ok) {
      alert(json.erro);
    } else {
      refresh();
      if (json.status === 'fechada') location.href = '/historico';
    }
  }

  async function adicionar(menuItemId: number) {
    await action(`/api/comandas/${id}/itens`, 'POST', { menu_item_id: menuItemId, quantidade: quantidades[menuItemId] || 1, observacao: observacoes[menuItemId] || '' });
  }
  async function alterarItem(itemId: number, quantidade: number) {
    await action(`/api/comandas/${id}/itens/${itemId}`, 'PATCH', { quantidade });
  }
  async function removerItem(itemId: number) {
    await action(`/api/comandas/${id}/itens/${itemId}`, 'DELETE');
  }
  async function pagar() {
    await action(`/api/comandas/${id}/pagamento`, 'POST', { forma, valor_centavos: data.total });
  }

  return (
    <>
      <Nav />
      <main className="page">
        <h1>Comanda #{id}</h1>
        {error && <p className="error">{error}</p>}
        <div className="comanda-layout">
          {data && (
            <>
              <section className="card items">
                <p><b>Mesas:</b> {data.mesas.join(', ')}</p>
                <p><b>Responsável:</b> {data.responsavel}</p>
                <p><b>Status:</b> {data.status}</p>
                <table>
                  <thead><tr><th>Item</th><th>Qtde.</th><th>Subtotal</th><th>Obs.</th><th></th></tr></thead>
                  <tbody>{data.itens.map((item: any) => (
                    <tr key={item.id}>
                      <td>{item.nome_snapshot}</td>
                      <td><input aria-label="Quantidade do item" type="number" min="1" max="999" value={item.quantidade} onChange={(event) => alterarItem(item.id, Number(event.target.value))} /></td>
                      <td>{formatCentavos(item.quantidade * item.preco_unitario_centavos)}</td>
                      <td>{item.observacao}</td>
                      <td><button onClick={() => removerItem(item.id)}>Remover</button></td>
                    </tr>
                  ))}</tbody>
                </table>
                <p className="total">Total: {formatCentavos(data.total)}</p>
              </section>

              <aside className="card">
                <h2>Adicionar</h2>
                <div className="menu-categories">
                  {['Bebidas', 'Pratos', 'Petiscos', 'Drinks', 'Outros'].map((categoria) => (
                    <section className="menu-category" key={categoria}>
                      <h3>{categoria}</h3>
                      {menu.data?.itens.filter((item: any) => item.categoria === categoria).map((item: any) => (
                        <div className="menu-item" key={item.id}>
                          <span>{item.nome}<br /><small>{formatCentavos(item.preco_centavos)}</small></span>
                          <input aria-label="Quantidade" type="number" min="1" max="999" value={quantidades[item.id] || 1} onChange={(event) => setQuantidades({ ...quantidades, [item.id]: Number(event.target.value) })} />
                          <button onClick={() => adicionar(item.id)}>+</button>
                          <input aria-label="Observação" placeholder="Observação" value={observacoes[item.id] || ''} maxLength={300} onChange={(event) => setObservacoes({ ...observacoes, [item.id]: event.target.value })} />
                        </div>
                      ))}
                    </section>
                  ))}
                </div>
                {data.status === 'aberta' && (
                  <div className="payment">
                    <h2>Pagamento</h2>
                    <select value={forma} onChange={(event) => setForma(event.target.value as 'dinheiro' | 'cartao' | 'pix')}>
                      <option value="dinheiro">Dinheiro</option><option value="cartao">Cartão</option><option value="pix">Pix</option>
                    </select>
                    <input type="number" value={data.total} readOnly />
                    <button onClick={pagar}>Confirmar pagamento</button>
                  </div>
                )}
              </aside>
            </>
          )}
        </div>
      </main>
    </>
  );
}
