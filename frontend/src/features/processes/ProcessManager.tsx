import { ProcessSchedulerPanel } from '../scheduling/ProcessSchedulerPanel';
import { policyNames } from '../../domain/scheduling/types';
import { useState, useSyncExternalStore } from 'react';
import type { ComputerStore } from '../../simulators/ComputerStore';
import { diagnostics } from '../../domain/processes/queries';
import { PROCESS_LIMITS } from '../../domain/processes/state';
import {
  processScenarios,
  type ProcessScenarioId,
} from '../../content/processScenarios';
import { Alert, Button, DataTable, EmptyState } from '../../components/ui';
import { ProcessTree } from './ProcessTree';
import { ProcessTable } from './ProcessTable';
import { ProcessProperties } from './ProcessProperties';
import { ProcessCreate } from './ProcessCreate';
import { ProcessTransitions } from './ProcessTransitions';
import { ComputerInspector } from './ComputerInspector';
export function ProcessManager({
  free,
  integrated,
}: {
  free: ComputerStore;
  integrated: ComputerStore;
}) {
  const [mode, setMode] = useState('free');
  const store = mode === 'free' ? free : integrated;
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const [selected, setSelected] = useState(1);
  const [scenario, setScenario] = useState<ProcessScenarioId>('wait');
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const [json, setJSON] = useState('');
  const process = state.processes.items.find((p) => p.pid === selected);
  const report = (result: ReturnType<ComputerStore['dispatch']>) => {
    setError(!result.ok);
    setMessage(
      result.ok
        ? (result.value.events.at(-1)?.message ?? 'Sessão reiniciada.')
        : result.error.message,
    );
  };
  const cpu = state.processes.items.find(
    (p) => p.pid === state.processes.running,
  );
  return (
    <>
      <p className="eyebrow">Process Manager / Motor virtual funcional</p>
      <h1>Observe processos em movimento.</h1>
      <p className="lede">
        Crie, bloqueie e acompanhe processos do modelo. Nenhum comando, processo
        ou recurso do hospedeiro é alterado.
      </p>
      <Alert>
        CPU única.{' '}
        {state.scheduling
          ? `Política ${policyNames[state.scheduling.settings.policy]}, com orçamento finito adicional por processo.`
          : 'Política provisória FIFO não preemptiva; prioridade é metadado até configurar uma política de prioridade.'}{' '}
        Uma thread executa por tick. Memória é demanda declarada, sem alocação
        no modelo.
      </Alert>
      <section className="panel" aria-label="Sessão e cenários">
        <h2>Sessão simulada</h2>
        <div className="process-fields">
          <label>
            Modo de sessão
            <select
              aria-label="Modo de sessão"
              value={mode}
              onChange={(e) => {
                setMode(e.target.value);
                setError(false);
                setSelected(1);
                setMessage(
                  'Modo alterado; cada modo mantém sua própria sessão.',
                );
              }}
            >
              <option value="free">Livre · independente</option>
              <option value="integrated">
                Integrada · compartilhada com inspetor
              </option>
            </select>
          </label>
          <label>
            Cenário
            <select
              aria-label="Cenário de processos"
              value={scenario}
              onChange={(e) => setScenario(e.target.value as ProcessScenarioId)}
            >
              {Object.entries(processScenarios).map(([id, scenario]) => (
                <option key={id} value={id}>
                  {scenario.title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p>{processScenarios[scenario].goal}</p>
        <p>
          Carregar um cenário substitui a sessão atual por um replay validado
          das ações. Reset inicia uma nova sessão vazia com init; IDs reiniciam
          somente nessa fronteira explícita.
        </p>
        <div className="actions">
          <Button
            onClick={() => {
              report(store.replay(processScenarios[scenario].actions));
              setSelected(1);
            }}
          >
            Carregar cenário
          </Button>
          <Button
            onClick={() => {
              report(store.reset());
              setSelected(1);
            }}
          >
            Reset da sessão
          </Button>
          <Button
            variant="primary"
            disabled={
              state.kernel.clock >= state.kernel.config.maxTicks ||
              state.journal.length >= PROCESS_LIMITS.actions
            }
            onClick={() => report(store.dispatch({ type: 'tick' }))}
          >
            Avançar tick de CPU
          </Button>
        </div>
        <p>
          Sessão <code>{state.kernel.config.id}</code> · relógio{' '}
          <output aria-label="Relógio do Process Manager">
            {state.kernel.clock}
          </output>
          . Até 100 registros, 1000 nascimentos e 8 threads por processo;
          eventos recentes limitados a {state.kernel.config.eventLimit}.
        </p>
        <div role="status">
          {message && <Alert kind={error ? 'error' : 'info'}>{message}</Alert>}
        </div>
      </section>
      <section className="panel" aria-label="CPU e filas">
        <h2>CPU e filas</h2>
        <p>
          CPU:{' '}
          <output aria-label="Processo na CPU">
            {cpu ? `PID ${cpu.pid} · ${cpu.name}` : 'ociosa'}
          </output>
          .
        </p>
        <p>
          Prontos (ordem de entrada):{' '}
          {state.processes.ready.length
            ? state.processes.ready.map((pid) => `PID ${pid}`).join(' → ')
            : 'fila vazia'}
          .
        </p>
        <p>
          Bloqueados:{' '}
          {state.processes.items
            .filter((p) => p.pid !== 1 && p.state === 'bloqueado')
            .map((p) => `PID ${p.pid}`)
            .join(', ') || 'nenhum'}
          . Suspensos:{' '}
          {state.processes.items
            .filter((p) => p.state === 'suspenso')
            .map((p) => `PID ${p.pid}`)
            .join(', ') || 'nenhum'}
          .
        </p>
        <Alert>
          {state.scheduling?.trace.at(-1)?.reason ??
            diagnostics(state.processes)}
        </Alert>
        <p>
          Filtrar uma tabela muda a visibilidade, não o consumo de CPU nem o
          isolamento. Propriedade é metadado; autorização real entre usuários
          ainda não é implementada.
        </p>
      </section>
      <ProcessSchedulerPanel store={store} report={report} />
      <ProcessCreate
        store={store}
        items={state.processes.items}
        report={report}
      />
      <div className="process-layout">
        <ProcessTree
          items={state.processes.items}
          selected={selected}
          onSelect={setSelected}
        />
        {process ? (
          <ProcessProperties
            process={process}
            state={state}
            store={store}
            report={report}
          />
        ) : (
          <EmptyState title="Registro coletado">
            O processo selecionado já teve status coletado. Selecione outro na
            árvore ou tabela.
          </EmptyState>
        )}
      </div>
      <ProcessTable items={state.processes.items} onSelect={setSelected} />
      <ProcessTransitions />
      {mode === 'integrated' && (
        <>
          <ComputerInspector store={integrated} />
          <a href="#/computer">
            Abrir o mesmo computador virtual em outra vista
          </a>
        </>
      )}
      <section className="panel" aria-label="Timeline de processos">
        <h2>Eventos do motor virtual</h2>
        <p>
          {state.nextEvent - 1 - state.events.length} eventos anteriores fora da
          janela; o journal limitado mantém replay determinístico.
        </p>
        <ol
          className="process-events"
          tabIndex={0}
          aria-label="Eventos recentes"
        >
          {state.events.map((event) => (
            <li key={event.id}>
              <code>{event.id}</code>
              <span>
                tick {event.clock} · {event.type}
              </span>
              <p>{event.message}</p>
            </li>
          ))}
        </ol>
        {!state.events.length && (
          <p>Nenhuma ação executada além da inicialização protegida do init.</p>
        )}
        <DataTable
          caption="Status já coletados (não são processos ativos)"
          headings={['PID', 'Pai que coletou', 'Status', 'CPU total']}
          rows={state.processes.collected.map((status) => [
            status.pid,
            status.ppid,
            status.code,
            status.cpuTicks,
          ])}
        />
      </section>
      <details className="panel">
        <summary>Exportar / importar computador virtual</summary>
        <p>
          Schema próprio v2 (FIFO provisório) ou v3 (scheduler configurado), sem
          alterar exports v1 do laboratório de relógio. A importação válida
          substitui a sessão por replay; erro preserva o estado anterior.
        </p>
        <label>
          JSON do computador
          <textarea
            value={json}
            onChange={(e) => setJSON(e.target.value)}
            maxLength={1048576}
          />
        </label>
        <div className="actions">
          <Button onClick={() => setJSON(store.export())}>
            Exportar computador
          </Button>
          <Button
            onClick={() => {
              report(store.import(json));
              setSelected(1);
            }}
          >
            Importar computador
          </Button>
        </div>
      </details>
      <p>
        <a href="#/learning/programas-e-processos">
          Aula: programas e processos
        </a>{' '}
        ·{' '}
        <a href="#/learning/investigar-lentidao">
          Atividade: investigar lentidão
        </a>
      </p>
    </>
  );
}
