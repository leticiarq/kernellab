import { useState } from 'react';
import type { ComputerStore } from '../../simulators/ComputerStore';
import type { VirtualProcess } from '../../domain/processes/types';
import { Button } from '../../components/ui';
export function ProcessCreate({
  store,
  items,
  report,
}: {
  store: ComputerStore;
  items: VirtualProcess[];
  report: (result: ReturnType<ComputerStore['dispatch']>) => void;
}) {
  const [name, setName] = useState('worker');
  const [owner, setOwner] = useState('aluno');
  const [parent, setParent] = useState('1');
  const [memory, setMemory] = useState('128');
  const [priority, setPriority] = useState('0');
  const [threads, setThreads] = useState('1');
  const parents = items.filter((p) => p.state !== 'terminado');
  const ppid = parents.some((p) => String(p.pid) === parent) ? parent : '1';
  return (
    <details className="panel">
      <summary>Criar processo virtual</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          report(
            store.dispatch({
              type: 'process.create',
              ppid: Number(ppid),
              name,
              owner,
              memoryKiB: Number(memory),
              priority: Number(priority),
              threads: Number(threads),
            }),
          );
        }}
      >
        <div className="process-fields">
          <label>
            Nome
            <input
              required
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Proprietário
            <input
              required
              maxLength={40}
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
            />
          </label>
          <label>
            Pai (PPID)
            <select
              aria-label="Pai (PPID)"
              value={ppid}
              onChange={(e) => setParent(e.target.value)}
            >
              {parents.map((p) => (
                <option key={p.pid} value={p.pid}>
                  PID {p.pid} · {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Demanda de memória (KiB)
            <input
              required
              type="number"
              min={0}
              max={1048576}
              value={memory}
              onChange={(e) => setMemory(e.target.value)}
            />
          </label>
          <label>
            Prioridade (metadado)
            <input
              required
              type="number"
              min={-20}
              max={19}
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            />
          </label>
          <label>
            Quantidade de threads
            <input
              required
              type="number"
              min={1}
              max={8}
              value={threads}
              onChange={(e) => setThreads(e.target.value)}
            />
          </label>
        </div>
        <Button variant="primary" type="submit">
          Criar no motor
        </Button>
      </form>
    </details>
  );
}
