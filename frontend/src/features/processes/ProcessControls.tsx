import { useState } from 'react';
import type { ComputerStore } from '../../simulators/ComputerStore';
import type {
  ComputerAction,
  ComputerState,
  VirtualProcess,
} from '../../domain/processes/types';
import { processStep } from '../../domain/processes/manager';
import { Button } from '../../components/ui';
export function ProcessControls({
  store,
  state,
  process,
  report,
}: {
  store: ComputerStore;
  state: ComputerState;
  process: VirtualProcess;
  report: (result: ReturnType<ComputerStore['dispatch']>) => void;
}) {
  const [event, setEvent] = useState('disco-pronto');
  const [tid, setTid] = useState('auto');
  const [child, setChild] = useState('');
  const [code, setCode] = useState('0');
  const children = state.processes.items.filter((p) => p.ppid === process.pid);
  const target =
    children.find((c) => String(c.pid) === child)?.pid ?? children[0]?.pid ?? 0;
  const actions: { label: string; action: ComputerAction }[] = [
    { label: 'Iniciar', action: { type: 'process.start', pid: process.pid } },
    {
      label: 'Bloquear por evento',
      action: {
        type: 'process.block',
        pid: process.pid,
        event,
        ...(tid === 'auto' ? {} : { tid: Number(tid) }),
      },
    },
    {
      label: 'Despertar evento',
      action: { type: 'process.wake', pid: process.pid, event },
    },
    {
      label: 'Suspender',
      action: { type: 'process.suspend', pid: process.pid },
    },
    { label: 'Retomar', action: { type: 'process.resume', pid: process.pid } },
    {
      label: 'Encerrar',
      action: {
        type: 'process.terminate',
        pid: process.pid,
        code: Number(code),
      },
    },
    {
      label: 'Esperar / coletar filho',
      action: { type: 'process.wait', pid: process.pid, child: target },
    },
  ];
  if (process.state === 'terminado')
    return (
      <p>
        Sem ações de execução: selecione o pai na árvore ou tabela para coletar
        este status.
      </p>
    );
  return (
    <section aria-label="Ações do processo">
      <h3>Ações sobre PID {process.pid}</h3>
      <div className="process-fields">
        {process.pid !== 1 && (
          <>
            <label>
              Evento externo
              <input
                value={event}
                onChange={(e) => setEvent(e.target.value)}
                maxLength={80}
              />
            </label>
            <label>
              Thread para bloquear
              <select
                aria-label="Thread para bloquear"
                value={tid}
                onChange={(e) => setTid(e.target.value)}
              >
                <option value="auto">Executando ou primeira pronta</option>
                {process.threads.map((t) => (
                  <option key={t.tid} value={t.tid}>
                    TID {t.tid} · {t.state}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Status de saída
              <input
                type="number"
                min="0"
                max="255"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </label>
          </>
        )}
        <label>
          Filho para wait
          <select
            aria-label="Filho para wait"
            value={String(target)}
            onChange={(e) => setChild(e.target.value)}
          >
            {!children.length && <option value="0">Sem filhos</option>}
            {children.map((c) => (
              <option key={c.pid} value={c.pid}>
                PID {c.pid} · {c.state}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="actions">
        {actions
          .filter(
            ({ action }) => process.pid !== 1 || action.type === 'process.wait',
          )
          .map(({ label, action }) => {
            const available = processStep(state.processes, action);
            const invalid =
              ((action.type === 'process.block' ||
                action.type === 'process.wake') &&
                !event.trim()) ||
              (action.type === 'process.terminate' &&
                (!Number.isInteger(Number(code)) ||
                  Number(code) < 0 ||
                  Number(code) > 255));
            return (
              <span className="process-action" key={label}>
                <Button
                  disabled={!available.ok || invalid}
                  onClick={() => report(store.dispatch(action))}
                >
                  {label}
                </Button>
                {!available.ok && <small>{available.error.message}</small>}
              </span>
            );
          })}
      </div>
    </section>
  );
}
