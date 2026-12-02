'use client';

import { useMemo, useState } from 'react';
import { mesasRows, isConnectedGroup } from '@/lib/grade';
import { formatCentavos } from '@/lib/currency';

export default function MesaGrid({ mesas, onOpen }: { mesas: any[]; onOpen: (ids: number[]) => void }) {
  const [selected, setSelected] = useState<number[]>([]);
  const valid = useMemo(() => isConnectedGroup(selected), [selected]);
  function toggle(id: number) {
    const mesa = mesas.find((item) => item.mesa_id === id);
    if (mesa?.status === 'ocupada') return;
    setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }
  return (
    <>
      <div className="grid-wrap">
        <div className="table-grid">
          {mesasRows().flat().map((id) => {
            const mesa = mesas.find((item) => item.mesa_id === id);
            const occupied = mesa?.status === 'ocupada';
            return (
              <button key={id} className={`mesa ${occupied ? 'ocupada' : ''} ${selected.includes(id) ? 'selecionada' : ''}`} onClick={() => toggle(id)}>
                {occupied ? <><strong>Mesa {id}</strong><span>{mesa.responsavel}</span><b>{formatCentavos(mesa.total)}</b></> : <><strong>Mesa {id}</strong><small>Livre</small></>}
              </button>
            );
          })}
        </div>
      </div>
      <div className="openbar">
        <span>{selected.length ? `Mesas: ${selected.join(', ')}` : 'Selecione mesas livres'}</span>
        {selected.length > 0 && !valid && <b className="warning">Seleção desconectada</b>}
        <button disabled={!selected.length || !valid} onClick={() => onOpen(selected)}>Abrir comanda</button>
      </div>
    </>
  );
}
