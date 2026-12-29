import { useState, useSyncExternalStore } from 'react';
import type { ComputerStore } from '../../simulators/ComputerStore';
import { policyNames, type Policy } from '../../domain/scheduling/types';
import { slicesOf } from '../../domain/scheduling/engine';
import { ScheduleGantt } from '../../visualizations/ScheduleGantt';
import { Button, DataTable, Alert } from '../../components/ui';
import { PolicyFields, settingsFor } from './PolicyFields';
export function ProcessSchedulerPanel({
  store,
  report,
}: {
  store: ComputerStore;
  report: (result: ReturnType<ComputerStore['dispatch']>) => void;
}) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const [policy, setPolicy] = useState<Policy>('rr'),
    [quantum, setQuantum] = useState(2),
    [defaultBurst, setDefaultBurst] = useState(5),
    [overrides, setOverrides] = useState<Record<number, number>>({});
  const active = state.processes.items.filter(
    (p) => p.pid !== 1 && p.state !== 'terminado',
  );
  return (
    <details className="panel">
      <summary>Política de CPU do Process Manager</summary>
      <p>
        Política ativa:{' '}
        <strong>
          {state.scheduling
            ? policyNames[state.scheduling.settings.policy]
            : 'FIFO provisório, sem orçamento finito'}
        </strong>
        . Configurar não muda pronto/bloqueado/suspenso, nem zera CPU acumulada.
        A CPU é concedida por processo, uma thread por tick.
      </p>
      <Alert>
        Os bursts abaixo são CPU adicional declarada a partir da nova
        configuração. Ao esgotar o orçamento, o processo termina no modelo,
        incluindo suas threads; wait e coleta continuam funcionando. Novos
        processos recebem o padrão, mas só podem executar após iniciar. Aplicar
        novamente reinicia os orçamentos e a janela de observação, preservando
        processos e eventos anteriores.
      </Alert>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          report(
            store.dispatch({
              type: 'scheduler.configure',
              settings: settingsFor(policy, quantum),
              defaultBurstTicks: defaultBurst,
              bursts: active.map((p) => ({
                pid: p.pid,
                burstTicks: overrides[p.pid] ?? defaultBurst,
              })),
            }),
          );
        }}
      >
        <h3>Parâmetros para nova configuração</h3>
        <PolicyFields
          label="integrado"
          policy={policy}
          quantum={quantum}
          onPolicy={setPolicy}
          onQuantum={setQuantum}
        />
        <label>
          Burst adicional padrão
          <input
            required
            type="number"
            min={1}
            max={10000}
            value={Number.isNaN(defaultBurst) ? '' : defaultBurst}
            onChange={(e) => setDefaultBurst(e.target.valueAsNumber)}
          />
        </label>
        <div
          className="table-scroll"
          role="region"
          aria-label="Editar orçamentos de processos"
          tabIndex={0}
        >
          <table>
            <caption>Orçamento novo por processo vivo</caption>
            <thead>
              <tr>
                <th scope="col">PID</th>
                <th scope="col">Estado preservado</th>
                <th scope="col">CPU adicional (ticks)</th>
              </tr>
            </thead>
            <tbody>
              {active.map((p) => (
                <tr key={p.pid}>
                  <td>
                    {p.pid} · {p.name}
                  </td>
                  <td>{p.state}</td>
                  <td>
                    <input
                      required
                      aria-label={`Orçamento adicional do PID ${p.pid}`}
                      type="number"
                      min={1}
                      max={10000}
                      value={
                        Number.isNaN(overrides[p.pid] ?? defaultBurst)
                          ? ''
                          : (overrides[p.pid] ?? defaultBurst)
                      }
                      onChange={(e) =>
                        setOverrides({
                          ...overrides,
                          [p.pid]: e.target.valueAsNumber,
                        })
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Button variant="primary" type="submit">
          Aplicar política e novos orçamentos
        </Button>
      </form>
      {state.scheduling && (
        <>
          <p>
            Observação desde tick {state.scheduling.epochStart}; até 200
            intervalos recentes. Bloqueados e suspensos conservam CPU restante;
            não se aplica espera = turnaround − burst com I/O.
          </p>
          <DataTable
            caption="Orçamentos atuais do scheduler"
            headings={['PID', 'CPU adicional declarada', 'Restante']}
            rows={state.scheduling.budgets
              .filter((b) =>
                state.processes.items.some(
                  (p) => p.pid === b.pid && p.state !== 'terminado',
                ),
              )
              .map((b) => [b.pid, b.burstTicks, b.remaining])}
          />
          <div role="status">
            <Alert>
              {state.scheduling.trace.at(-1)?.reason ??
                'Configuração aplicada. Avance um tick para observar a escolha.'}
            </Alert>
          </div>
          <ScheduleGantt
            slices={slicesOf(state.scheduling.trace)}
            label="Process Manager"
          />
        </>
      )}
      <p>
        <a href="#/scheduling">
          Abrir playground independente e comparar cargas sem I/O
        </a>
      </p>
    </details>
  );
}
