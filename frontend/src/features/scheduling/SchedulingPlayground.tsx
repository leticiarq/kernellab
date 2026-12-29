import { useState, useSyncExternalStore } from 'react';
import { SchedulingStore } from '../../simulators/SchedulingStore';
import { schedulingScenarios } from '../../content/schedulingScenarios';
import type { Policy, Task } from '../../domain/scheduling/types';
import { Button, Alert, EmptyState } from '../../components/ui';
import { TaskEditor } from './TaskEditor';
import { PolicyFields, settingsFor } from './PolicyFields';
import { SchedulePlayback } from './SchedulePlayback';
import { ScheduleResult } from './ScheduleResult';
export function SchedulingPlayground({ store }: { store: SchedulingStore }) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const [scenario, setScenario] = useState<keyof typeof schedulingScenarios>(
    () => {
      const match = Object.entries(schedulingScenarios).find(
        ([, s]) =>
          JSON.stringify(s.tasks) ===
          JSON.stringify(state.primary?.config.tasks),
      );
      return (
        (match?.[0] as keyof typeof schedulingScenarios) ??
        (state.primary ? 'free' : 'reference')
      );
    },
  );
  const [tasks, setTasks] = useState<Task[]>(() =>
    (state.primary?.config.tasks ?? schedulingScenarios.reference.tasks).map(
      (t) => ({ ...t }),
    ),
  );
  const [policy, setPolicy] = useState<Policy>(
      state.primary?.config.policy ?? 'fcfs',
    ),
    [quantum, setQuantum] = useState(state.primary?.config.quantum ?? 2),
    [comparison, setComparison] = useState(
      state.comparison !== null || state.primary === null,
    ),
    [other, setOther] = useState<Policy>(
      state.comparison?.config.policy ?? 'rr',
    ),
    [otherQuantum, setOtherQuantum] = useState(
      state.comparison?.config.quantum ?? 2,
    ),
    [maxTicks, setMaxTicks] = useState(state.primary?.config.maxTicks ?? 10000),
    [error, setError] = useState('');
  const clear = () => {
    store.clear();
    setError('');
  };
  return (
    <>
      <p className="eyebrow">Playground / Escalonamento de CPU</p>
      <h1>Uma carga, escolhas diferentes.</h1>
      <p className="lede">
        Preveja, avance e compare seis políticas educacionais em uma CPU. Os
        gráficos são derivados do motor determinístico, sem executar o Linux
        real.
      </p>
      <Alert>
        Tempos inteiros; custo de troca de contexto zero. Menor prioridade
        numérica é mais urgente. Desempate por chegada e ID ASCII estável.
        MLQ/MLFQ permanecem planejados.
      </Alert>
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          const result = store.load(
            { tasks, ...settingsFor(policy, quantum), maxTicks },
            comparison ? settingsFor(other, otherQuantum) : undefined,
          );
          setError(result.ok ? '' : result.error.message);
        }}
      >
        <h2>Configure a carga</h2>
        <p>
          Editar carga, cenário ou política limpa o trace anterior. Calcular
          aplica os parâmetros; a comparação usa cópias da mesma carga, sem
          alterá-la.
        </p>
        <label>
          Cenário guiado
          <select
            aria-label="Cenário de escalonamento"
            value={scenario}
            onChange={(e) => {
              const id = e.target.value as keyof typeof schedulingScenarios;
              setScenario(id);
              setTasks(schedulingScenarios[id].tasks.map((t) => ({ ...t })));
              clear();
            }}
          >
            {Object.entries(schedulingScenarios).map(([id, s]) => (
              <option key={id} value={id}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
        <p>{schedulingScenarios[scenario].goal}</p>
        <TaskEditor
          tasks={tasks}
          onChange={(value) => {
            setTasks(value);
            clear();
          }}
        />
        <PolicyFields
          label="A"
          policy={policy}
          quantum={quantum}
          onPolicy={(p) => {
            setPolicy(p);
            clear();
          }}
          onQuantum={(q) => {
            setQuantum(q);
            clear();
          }}
        />
        <label>
          Limite de ticks
          <input
            required
            type="number"
            min={1}
            max={10000}
            value={Number.isNaN(maxTicks) ? '' : maxTicks}
            onChange={(e) => {
              setMaxTicks(e.target.valueAsNumber);
              clear();
            }}
          />
        </label>
        <label className="schedule-check">
          <input
            type="checkbox"
            checked={comparison}
            onChange={(e) => {
              setComparison(e.target.checked);
              clear();
            }}
          />
          Comparar lado a lado na mesma carga
        </label>
        {comparison && (
          <PolicyFields
            label="B"
            policy={other}
            quantum={otherQuantum}
            onPolicy={(p) => {
              setOther(p);
              clear();
            }}
            onQuantum={(q) => {
              setOtherQuantum(q);
              clear();
            }}
          />
        )}
        <div className="actions">
          <Button variant="primary" type="submit">
            Calcular e reiniciar
          </Button>
        </div>
        <div role="alert">{error && <Alert kind="error">{error}</Alert>}</div>
      </form>
      <section aria-label="Reprodução do escalonamento">
        <h2>Execuções calculadas</h2>
        <SchedulePlayback store={store} />
        {state.primary ? (
          <div className={state.comparison ? 'schedule-comparison' : ''}>
            <ScheduleResult
              run={state.primary}
              cursor={state.cursor}
              label="Execução A"
            />
            {state.comparison && (
              <ScheduleResult
                run={state.comparison}
                cursor={state.cursor}
                label="Execução B"
              />
            )}
          </div>
        ) : (
          <EmptyState title="Calcule uma carga">
            Configure ao menos uma tarefa e escolha a política. Nenhum trace
            antigo é reutilizado.
          </EmptyState>
        )}
      </section>
      <details className="panel">
        <summary>Convenções e fórmulas</summary>
        <p>
          Em cada limite de tick: conclusão do intervalo anterior, chegadas
          ordenadas por chegada/ID, reinserção após quantum se não concluiu,
          escolha, execução [t, t+1). Fila registrada após a escolha, sem a
          tarefa executando. SJF conhece o burst declarado; SRTF compara o
          restante. Prioridade pode causar espera prolongada; não há
          envelhecimento.
        </p>
        <p>
          Turnaround = conclusão − chegada. Resposta = primeira execução −
          chegada. Espera = turnaround − burst somente neste modelo sem I/O.
          Utilização = ticks úteis / intervalo desde zero, incluindo ociosidade
          inicial. Throughput = concluídos / intervalo. Médias usam somente
          concluídos. Com I/O ou custo de contexto, seria necessário
          contabilizar bloqueio e custo separadamente; estas fórmulas de espera
          não podem ser reaplicadas diretamente.
        </p>
      </details>
      <p>
        <a href="#/learning/escalonamento-de-cpu">
          Estudar escalonamento e métricas
        </a>{' '}
        · <a href="#/processes">Configurar a política no Process Manager</a>
      </p>
    </>
  );
}
