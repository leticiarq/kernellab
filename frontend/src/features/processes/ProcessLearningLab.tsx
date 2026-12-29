import { useState, useSyncExternalStore } from 'react';
import { ComputerStore } from '../../simulators/ComputerStore';
import { processScenarios } from '../../content/processScenarios';
import { diagnostics } from '../../domain/processes/queries';
import { Button, Alert, DataTable } from '../../components/ui';
/** Isolated real motor, shared by the two process lessons; never mutates the integrated computer. */
export function ProcessLearningLab() {
  const [store] = useState(() => {
    const session = new ComputerStore({
      id: 'lesson-processes',
      maxTicks: 100,
      eventLimit: 40,
    });
    session.replay(processScenarios.cpu.actions);
    return session;
  });
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const worker = state.processes.items.find((p) => p.pid === 2)!;
  return (
    <section className="panel" aria-label="Experimento funcional de processos">
      <h4>Teste no motor: quem recebe CPU?</h4>
      <p>
        Dois processos prontos, uma CPU e FIFO sem preempção. Preveja o
        resultado antes de avançar. Esta sessão da aula é isolada; os números
        abaixo vêm do motor.
      </p>
      <p>
        Tick: <output aria-label="Tick da aula">{state.kernel.clock}</output>.
        CPU:{' '}
        <output aria-label="CPU da aula">
          {state.processes.running === null
            ? 'ociosa'
            : `PID ${state.processes.running}`}
        </output>
        .
      </p>
      <div className="actions">
        <Button
          disabled={state.kernel.clock >= 100}
          onClick={() => store.dispatch({ type: 'tick' })}
        >
          Tick no experimento
        </Button>
        <Button
          disabled={worker.state === 'suspenso'}
          onClick={() => store.dispatch({ type: 'process.suspend', pid: 2 })}
        >
          Suspender PID 2
        </Button>
        <Button
          disabled={worker.state !== 'suspenso'}
          onClick={() => store.dispatch({ type: 'process.resume', pid: 2 })}
        >
          Retomar PID 2
        </Button>
        <Button onClick={() => store.replay(processScenarios.cpu.actions)}>
          Reiniciar experimento
        </Button>
      </div>
      <DataTable
        caption="Resultados calculados do experimento"
        headings={['PID', 'Estado', 'Ticks de CPU']}
        rows={state.processes.items
          .filter((p) => p.pid !== 1)
          .map((p) => [p.pid, p.state, p.cpuTicks])}
      />
      <div role="status">
        <Alert>{diagnostics(state.processes)}</Alert>
      </div>
      <p>
        Suspender PID 2 o retira da disputa. Isso não é isolamento de segurança
        nem uma política justa. Ao retomar, FIFO preserva o processo que já está
        executando. Reset perde os resultados desta tentativa.
      </p>
    </section>
  );
}
