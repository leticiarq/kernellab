import { useState } from 'react';
import type { VirtualProcess } from '../../domain/processes/types';
import { stateLabels } from '../../domain/processes/state';
import { isZombie, isOrphan } from '../../domain/processes/queries';
import { DataTable } from '../../components/ui';
export function ProcessTable({
  items,
  onSelect,
}: {
  items: VirtualProcess[];
  onSelect: (pid: number) => void;
}) {
  const [query, setQuery] = useState('');
  const [state, setState] = useState('all');
  const visible = items.filter(
    (p) =>
      [p.name, p.owner, String(p.pid)]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (state === 'all' ||
        p.state === state ||
        (state === 'zombie' && isZombie(p)) ||
        (state === 'orphan' && isOrphan(p))),
  );
  return (
    <section className="panel" aria-label="Tabela de processos">
      <h2>Processos da sessão</h2>
      <div className="process-fields">
        <label>
          Filtrar por nome, PID ou proprietário
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Filtrar por estado
          <select
            aria-label="Filtrar por estado"
            value={state}
            onChange={(e) => setState(e.target.value)}
          >
            <option value="all">Todos</option>
            {stateLabels.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
            <option value="zombie">Zumbi (terminado não coletado)</option>
            <option value="orphan">Órfão vivo adotado</option>
          </select>
        </label>
      </div>
      <DataTable
        caption="Tabela sincronizada com o motor"
        headings={[
          'PID',
          'PPID',
          'Nome',
          'Proprietário',
          'Estado',
          'CPU ticks',
          'Prioridade',
          'Demanda KiB',
        ]}
        rows={visible.map((p) => [
          <button className="quiet" onClick={() => onSelect(p.pid)}>
            Selecionar PID {p.pid}
          </button>,
          p.ppid,
          p.name,
          p.owner,
          `${p.state}${isZombie(p) ? ' · zumbi' : ''}${isOrphan(p) ? ' · órfão adotado' : ''}`,
          p.cpuTicks,
          p.priority,
          p.memoryKiB,
        ])}
      />
      {visible.length === 0 && (
        <p role="status">
          Nenhum processo corresponde ao filtro. Filtrar não encerra nem isola
          processos.
        </p>
      )}
    </section>
  );
}
